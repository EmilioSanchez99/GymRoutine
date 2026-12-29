import { syncLibrary } from '../programs/program-repository';
import { syncTraining } from '../training/training-data';
import { hasExpandedCatalog } from './account-database';
import { syncPlan } from './planning';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Json } from '../auth/database.types';
import type { AccountDatabase, StartOperation, EditOperation } from './account-database';

type Operation = StartOperation | EditOperation;
const sessionOf = (op: Operation) => op.kind === 'start_session' ? op.entityId : op.payload.sessionId;

type Erased = {protocol:2; kind:'finish_session'; userId:string; sessionId:string};
export async function receive(db: AccountDatabase, seq: number, op: Operation | Erased) {
  if (op.userId !== db.owner || (op.protocol !== 1 && !(op.protocol === 2 && op.kind === 'finish_session'))) throw new Error('Operación incompatible');
  await db.transaction('rw',[db.meta,db.sessions,db.snapshots,db.outbox,db.sets,db.drops],async () => {
    const cursor = (await db.meta.get('sync'))?.cursor ?? 0;
    if (seq <= cursor) return;
    if (seq !== cursor + 1) throw new Error('Página incompleta');
    const advance = () => db.meta.put({key:'sync',cursor:seq,confirmedAt:new Date().toISOString()});
    if (op.protocol === 2) {
      await db.eraseRows(op.sessionId,true);
      await advance();
      return;
    }
    const sid = sessionOf(op);
    if (await db.meta.get('erase:'+sid)) {
      await db.outbox.delete(op.id);
      await advance();
      return;
    }
    const local = await db.outbox.get(op.id);
    const session = await db.sessions.get(sid);
    const queued = await db.outbox.filter(item=>sessionOf(item)===sid).toArray();
    const blocked = await db.meta.get('blocked-'+sid);
    const independent = !blocked && op.kind!=='start_session' && op.kind!=='finish_session' && queued.length>0 &&
      queued.every(item=>item.kind!=='start_session' && item.kind!=='finish_session' && item.entityId!==op.entityId);
    const first = independent ? queued.find(item=>item.kind!=='start_session' && item.dependsOn===op.dependsOn) : undefined;
    if (local) {
      await db.outbox.delete(op.id);
      if (session && !session.lastOperationId) await db.sessions.update(sid,{lastOperationId:op.id});
    } else if ((queued.length || blocked) && !first) {
      await db.meta.put({key:'blocked-'+sid});
      await db.meta.put({key:'conflict-'+seq,conflict:op});
    } else if (op.kind === 'start_session') {
      await db.sessions.add({...op.payload.session,lastOperationId:op.id});
      await db.snapshots.bulkAdd(op.payload.exercises);
    } else {
      if (!session || (!first && session.lastOperationId !== op.dependsOn)) throw new Error('Falta la operación anterior');
      const {set,removedId} = op.payload;
      if (set || removedId) {
        await db.drops.where('setId').equals(op.entityId).delete();
        if (set) {
          await db.drops.bulkPut(set.drops);
          const {drops: _drops,...row} = set;
          void _drops;
          await db.sets.put(row);
        } else {
          const clock=(await db.meta.get('rest-clock'))?.timer;
          if(clock?.session===sid && clock.setId===op.entityId) await db.meta.delete('rest-clock');
          await db.sets.delete(op.entityId);
        }
      }
      if(first && first.kind!=='start_session'){
        // El servidor ya aceptó otra operación contra esta misma base, por lo que esta cadena local aún no tiene recibo.
        await db.outbox.put({...first,dependsOn:op.id});
      }else await db.sessions.put({...session,...op.payload.session,lastOperationId:op.id});
    }
    if (op.kind==='finish_session' && op.payload.session?.status==='cancelled') await db.eraseRows(sid,false);
    await advance();
  });
}

export async function synchronize(db: AccountDatabase, client: SupabaseClient<Database>, signal: AbortSignal) {
  const feed = () => client.from('workout_feed').select('seq,operation').eq('owner',db.owner);
  async function pull() {
    let cursor = (await db.meta.get('sync'))?.cursor ?? 0;
    const {data:head} = await client.from('workout_feed').select('seq').eq('owner',db.owner).order('seq',{ascending:false}).limit(1).abortSignal(signal).throwOnError();
    const high = head[0]?.seq ?? 0;
    while (cursor < high) {
      const {data} = await feed().gt('seq',cursor).lte('seq',high).order('seq').limit(40).abortSignal(signal).throwOnError();
      if (!data.length) throw new Error('Página incompleta');
      for (const row of data) {
        signal.throwIfAborted();
        await receive(db,row.seq,row.operation as unknown as Operation);
        cursor = row.seq;
      }
    }
  }
  if(await db.libraryQueue.count() && (await db.meta.get('plan-queue'))?.queue?.length){
    await syncPlan(db,client,signal);
  }
  const libraryConfirmed = await syncLibrary(db,client,signal);
  await pull();
  const pending = new Map((await db.outbox.toArray()).map(op => [op.id,op]));
  while (pending.size) {
    const before = pending.size;
    for (const op of pending.values()) {
      if (op.kind !== 'start_session' && pending.has(op.dependsOn)) continue;
      if (!libraryConfirmed && op.kind==='start_session' &&
        await db.libraryQueue.where('id').anyOf([op.payload.session.routineId,...op.payload.exercises.map(e=>e.exercise_id)]).count()) continue;
      if (!await db.outbox.get(op.id)) { pending.delete(op.id); continue; }
      if (await db.meta.get('blocked-'+sessionOf(op))) continue;
      const {error} = await client.rpc('push_workout',{op:op as unknown as Json}).abortSignal(signal);
      if (error?.code === '40001') { await pull(); continue; }
      if (error) throw error;
      pending.delete(op.id);
    }
    if (pending.size === before) break;
  }
  await pull();
  const deletions = await db.meta.where('key').startsWith('erase:').primaryKeys();
  for (const key of deletions) {
    const target = key.slice(6);
    if (await db.outbox.filter(op=>sessionOf(op)===target).count()) continue;
    const {data} = await client.rpc('erase_workout',{target}).abortSignal(signal).throwOnError();
    if (data !== true) throw Error('Borrado sin confirmar');
    await db.meta.delete(key);
  }
  if (deletions.length) await pull();
  let planConfirmed = true;
  try {
    await syncPlan(db, client, signal);
  } catch (error) {
    if (typeof error !== 'object' || !error || !('code' in error) || error.code !== '40001') throw error;
    planConfirmed = false;
  }
  const trainingConfirmed = await syncTraining(db, client, signal);
  if (!await db.meta.get('catalog-v2')) {
    const { data } = await client.from('exercises').select('*').abortSignal(signal).throwOnError();
    if (hasExpandedCatalog(data)) {
      await db.transaction('rw', db.catalog, db.meta, async () => {
        await db.catalog.bulkPut(data);
        await db.meta.put({key: 'catalog-v2'});
      });
    }
  }
  return libraryConfirmed && trainingConfirmed && planConfirmed && pending.size === 0;
}
