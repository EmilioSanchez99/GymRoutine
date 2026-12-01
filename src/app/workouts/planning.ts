import type { AccountDatabase, RoutineBundle } from './account-database';
import type { Database } from '../auth/database.types';
import type { SupabaseClient } from '@supabase/supabase-js';

export type PlanChange = {kind:'weekday'|'sets';id:string;value:number} | {kind:'swap';id:string;other:string};
export interface PendingPlan { id:string; change:PlanChange; expected:number[] }

export async function editPlan(db: AccountDatabase, change: PlanChange) {
  await db.transaction('rw',[db.entries,db.week,db.meta],async () => {
    let expected:number[];
    if (change.kind === 'weekday') {
      const slot = await db.week.get(change.id);
      if (!slot || slot.user_id !== db.owner || !Number.isInteger(change.value) || change.value<1 || change.value>7) throw new Error('Día inválido');
      expected=[slot.weekday];
      const slots = await db.week.toArray();
      await db.week.update(slot.id,{weekday:change.value,position:1+Math.max(0,...slots.filter(s=>s.weekday===change.value).map(s=>s.position))});
    } else {
      const row = await db.entries.get(change.id);
      if (!row || row.user_id !== db.owner) throw new Error('Ejercicio inválido');
      if (change.kind === 'swap') {
        const other = await db.entries.get(change.other);
        if (!other || other.day_id!==row.day_id || other.user_id!==db.owner) throw new Error('Orden inválido');
        expected=[row.position,other.position];
        await db.entries.update(row.id,{position:other.position});
        await db.entries.update(other.id,{position:row.position});
      } else {
        if (!Number.isSafeInteger(change.value) || change.value<1 || change.value>32767) throw new Error('Series inválidas');
        expected=[row.min_sets,row.max_sets];
        await db.entries.update(row.id,{min_sets:change.value,max_sets:change.value});
      }
    }
    const queue = (await db.meta.get('plan-queue'))?.queue ?? [];
    await db.meta.put({key:'plan-queue',queue:[...queue,{id:crypto.randomUUID(),change,expected}]});
  });
}
export async function syncPlan(db: AccountDatabase, client:SupabaseClient<Database>, signal:AbortSignal) {
  if (!await db.meta.get('photos-v1')) {
    const {data} = await client.from('exercise_photos').select('*').abortSignal(signal).throwOnError();
    if (data.length!==23) throw new Error('Biblioteca incompleta');
    await db.meta.put({key:'photos-v1',photos:Object.fromEntries(data.map(p=>[p.exercise_id,'data:image/webp;base64,'+p.webp]))});
  }
  const queue = (await db.meta.get('plan-queue'))?.queue ?? [];
  for (const item of queue) {
    const {error}=await client.rpc('edit_plan',{operation:item.id,change:{...item.change,expected:item.expected}}).abortSignal(signal);
    if(error?.code==='40001'){
      const {data}=await client.rpc('plan_snapshot',{}).abortSignal(signal).throwOnError();
      const snapshot=data as unknown as Pick<RoutineBundle,'week'|'entries'>;
      const change=item.change;
      const slot=snapshot.week.find(s=>s.id===change.id && s.user_id===db.owner);
      const entry=snapshot.entries.find(e=>e.id===change.id && e.user_id===db.owner);
      const other=change.kind==='swap'?snapshot.entries.find(e=>e.id===change.other && e.user_id===db.owner):undefined;
      const actual=change.kind==='weekday'&&slot?[slot.weekday]:change.kind==='sets'&&entry?[entry.min_sets,entry.max_sets]:entry&&other?[entry.position,other.position]:null;
      if(!actual)throw new Error('La referencia del plan ya no está disponible.');
      await db.transaction('rw',db.meta,async()=>{
        if((await db.meta.get('plan-queue'))?.queue?.some(op=>op.id===item.id))
          await db.meta.put({key:'plan-conflict',planConflict:{item,actual}});
      });
    }
    if(error)throw error;
    await db.transaction('rw',db.meta,async () => {
      const remaining = (await db.meta.get('plan-queue'))?.queue ?? [];
      await db.meta.put({key:'plan-queue',queue:remaining.filter(x=>x.id!==item.id)});
    });
  }
  const {data} = await client.from('plan_edits').select('seq').eq('owner',db.owner).order('seq',{ascending:false}).limit(1).abortSignal(signal).throwOnError();
  if ((data[0]?.seq ?? 0) <= ((await db.meta.get('plan-cursor'))?.cursor ?? 0)) return;
  const result = await client.rpc('plan_snapshot',{}).abortSignal(signal).throwOnError();
  const snapshot = result.data as unknown as Pick<RoutineBundle,'week'|'entries'> & {cursor:number};
  if ([...snapshot.week,...snapshot.entries].some(row=>row.user_id!==db.owner)) throw new Error('Plan incompatible');
  await db.transaction('rw',[db.meta,db.entries,db.week],async () => {
    if ((await db.meta.get('plan-queue'))?.queue?.length) return;
    await db.entries.bulkPut(snapshot.entries);
    await db.week.bulkPut(snapshot.week);
    await db.meta.put({key:'plan-cursor',cursor:snapshot.cursor});
  });
}

export interface PlanConflict {item:PendingPlan;actual:number[]}
export async function resolvePlan(db:AccountDatabase,seen:PlanConflict,keep:boolean){
  await db.transaction('rw',db.meta,async()=>{
    const current=(await db.meta.get('plan-conflict'))?.planConflict;
    if(!current)return;
    if(current.item.id!==seen.item.id || current.actual.join()!==seen.actual.join())throw Error('El plan ha cambiado.');
    const queue=(await db.meta.get('plan-queue'))?.queue??[];
    const replacement={...current.item,id:crypto.randomUUID(),expected:current.actual};
    await db.meta.put({key:'plan-queue',queue:queue.flatMap(op=>op.id!==current.item.id?[op]:keep?[replacement]:[])});
    await db.meta.put({key:'plan-cursor',cursor:-1});
    await db.meta.delete('plan-conflict');
  });
}
