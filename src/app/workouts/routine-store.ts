import { syncLibrary, writeLibrary } from '../programs/program-repository';
import {resolveWorkout} from './workout-resolution';
import { saveTraining, type TrainingData } from '../training/training-data';
import { adjustClock, type ClockAction } from './rest-clock';
import { editPlan, type PlanChange } from './planning';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { synchronize } from './workout-sync';
import { liveQuery } from 'dexie';
import { Auth } from '../auth/auth';
import { AccountDatabase, type Exercise } from './account-database';
import { RegisterError, type Edit } from './set-record';

type View = Awaited<ReturnType<AccountDatabase['view']>>;

@Injectable({ providedIn: 'root' })
export class RoutineStore {
  private readonly auth = inject(Auth);
  private readonly attempt = signal(0);
  private readonly owner = computed(() => this.auth.ownerId());
  private readonly result = signal<{ owner: string; view: View } | null>(null);
  private readonly failure = signal<{ owner: string; message: string; retry?: () => void } | null>(null);
  readonly canRetry = computed(() => !!this.error() && !!this.failure()?.retry);
  private readonly transportState = signal('Guardado en el dispositivo');
  readonly syncState = computed(() => {
    const state = this.transportState();
    return state === 'Sincronizado' && this.view()?.pending ? 'Pendiente de sincronizar' : state;
  });
  syncNow: () => void = () => undefined;
  readonly photos=signal<Record<string,string>>({});
  readonly catalog = signal<Exercise[]>([]);
  private db?: AccountDatabase;
  readonly view = computed(() => this.result()?.owner === this.owner() ? this.result()?.view : undefined);
  readonly error = computed(() => this.failure()?.owner === this.owner() ? this.failure()?.message : undefined);

  constructor() {
    effect(onCleanup => {
      const owner = this.owner();
      this.attempt();
      this.result.set(null);
      this.photos.set({});
      this.catalog.set([]);
      this.failure.set(null);
      if (!owner) return;
      const db = new AccountDatabase(owner);
      this.db = db;
      const controller = new AbortController();
      let photoSubscription: {unsubscribe():void} | undefined;
      let catalogSubscription: {unsubscribe():void} | undefined;
      let subscription: { unsubscribe(): void } | undefined;
      const valid = () => !controller.signal.aborted && this.owner() === owner;
      const failed = () => {
        if (valid()) this.failure.set({ owner, message: 'No se pudo preparar la rutina. Comprueba la conexión y el espacio disponible.', retry: () => this.attempt.update(value => value + 1) });
      };
      let timer: ReturnType<typeof setTimeout>;
      let busy = false;
      let wait = 1000;
      const schedule = (delay = 600) => {
        clearTimeout(timer);
        if (valid()) timer = setTimeout(run, delay);
      };
      const run = async () => {
        if (busy || !valid()) return;
        if (!navigator.onLine) { this.transportState.set('Sin conexión'); return; }
        busy = true;
        try {
          await navigator.locks.request('gymroutine-sync-'+owner,{ifAvailable:true},async lock => {
            if (!lock || !valid()) return;
            this.transportState.set('Sincronizando');
            const client = await this.auth.client();
            const {data} = await client.auth.getSession();
            if (data.session?.user.id !== owner) throw new Error('Sesión caducada');
            let ok: boolean;
            try {
              ok = await synchronize(db,client,controller.signal);
            } catch (error) {
              const expired = (cause: unknown) => typeof cause === 'object' && cause !== null && 'code' in cause && cause.code === 'PGRST303';
              if (!expired(error)) throw error;
              const refreshed = await client.auth.refreshSession();
              if (refreshed.data.session?.user.id !== owner) throw new Error('Sesión caducada');
              try { ok = await synchronize(db,client,controller.signal); }
              catch (retryError) {
                if (expired(retryError)) throw new Error('Sesión caducada');
                throw retryError;
              }
            }
            if (valid()) this.transportState.set(ok ? 'Sincronizado' : 'Conflicto pendiente');
          });
          wait = 1000;
        } catch (error) {
          if (valid()) this.transportState.set(error instanceof Error && error.message === 'Sesión caducada' ? 'Inicia sesión para sincronizar' : 'Error de sincronización');
          wait = Math.min(wait * 2, 60000);
        } finally {
          busy = false;
          schedule(wait > 1000 ? wait + Math.random()*500 : 15000);
        }
      };
      this.transportState.set('Guardado en el dispositivo');
      this.syncNow = () => schedule(0);
      const wake = () => schedule(0);
      onCleanup(() => {
        clearTimeout(timer);
        this.syncNow = () => undefined;
        controller.abort();
        photoSubscription?.unsubscribe();
        catalogSubscription?.unsubscribe();
        subscription?.unsubscribe();
        db.close();
        this.db = undefined;
      });
      void (async () => {
        await db.open();
        await db.cleanupCancelled();
        if (!valid()) { db.close(); return; }
        if (!await db.meta.get('ready-v1')) {
          const client = await this.auth.client();
          const abort = controller.signal;
          const [routine, days, entries, catalog, week] = await Promise.all([
            client.from('routines').select('*').eq('user_id', owner).eq('template_key','basicfit-v1').abortSignal(abort).single().throwOnError(),
            client.from('routine_days').select('*').eq('user_id', owner).abortSignal(abort).throwOnError(),
            client.from('routine_exercises').select('*').eq('user_id', owner).abortSignal(abort).throwOnError(),
            client.from('exercises').select('*').abortSignal(abort).throwOnError(),
            client.from('weekly_plan').select('*').eq('user_id', owner).abortSignal(abort).throwOnError(),
          ]);
          if (!valid()) return;
          await syncLibrary(db,client,abort);
          await db.install({ routine: routine.data, days: days.data, entries: entries.data, catalog: catalog.data, week: week.data });
        }
        if (valid()) subscription = liveQuery(() => db.view()).subscribe({
          next: view => { if (valid()) this.result.set({ owner, view }); },
          error: failed,
        });
        if (valid()) {
          catalogSubscription = liveQuery(() => db.catalog.toArray()).subscribe({
            next: rows => { if (valid()) this.catalog.set(rows); }, error: failed,
          });
          photoSubscription=liveQuery(()=>db.meta.get('photos-v1')).subscribe({next:row=>{
            if(valid())this.photos.set(row?.photos ?? {});
          },error:failed});
          for (const event of ['online','offline','focus']) window.addEventListener(event,wake,{signal:controller.signal});
          schedule();
        }

      })().catch(failed);
    });
  }

  readonly moduleEnabled=computed(()=>this.view()?.training?.some(r=>r.data.kind==='module'&&r.data.enabled)??false);
  readonly visibleWeek = computed(() => {
    const week = this.view()?.week ?? [];
    return this.moduleEnabled() ? week : week.filter(slot => slot.activity !== 'climbing');
  });
  accountForTraining(){const db=this.db;return db&&db.owner===this.owner()?db:undefined;}
  async cacheUnit(owner:string,unit:string){
    const db=this.accountForTraining();if(db?.owner===owner)await db.meta.put({key:'training-unit',weightUnit:unit});
  }
  async writeTraining(data:TrainingData,id:string,version:number,deleted=false,draftKey?:string){
    const db=this.db;
    if(!db||db.owner!==this.owner())throw Error('Cuenta no disponible.');
    await saveTraining(db,data,id,version,deleted,draftKey);
    if(this.db===db)this.syncNow();
  }
  async toggleModule(enabled:boolean){
    const id=this.owner();if(!id)return;
    await this.writeTraining({kind:'module',enabled},id,this.view()?.training.find(r=>r.id===id)?.version??0);
  }
  async resolveWorkoutConflict(id:string,head:string,copy:boolean){
    const db=this.db;
    if(!db || db.owner!==this.owner())throw Error('Cuenta no disponible.');
    await navigator.locks.request('gymroutine-sync-'+db.owner,async()=>{
      if(this.db!==db || db.owner!==this.owner())throw Error('Cuenta no disponible.');
      await resolveWorkout(db,await this.auth.client(),id,head,copy);
    });
    this.syncNow();
  }
  async selectSession(id:string):Promise<boolean>{
    const db=this.db;
    if(!db || db.owner!==this.owner())return false;
    try{
      await db.transaction('rw',[db.sessions,db.meta],async()=>{
        const session=await db.sessions.get(id);
        if(session?.userId!==db.owner || session.status!=='active') throw Error('Sesión no disponible');
        await db.meta.put({key:'selected-session',selectedSession:id});
      });
      return this.db===db && db.owner===this.owner();
    }catch{
      if(this.db===db)this.failure.set({owner:db.owner,message:'No se pudo seleccionar la sesión.'});
      return false;
    }
  }
  retry() {
    const failure = this.failure();
    if (!failure?.retry || failure.owner !== this.owner()) return;
    this.failure.set(null);
    failure.retry();
  }

  async exerciseHistory(id:string){
    const db=this.db;
    if(!db || db.owner!==this.owner())return [];
    const rows=await db.exerciseHistory(id);
    return this.db===db && db.owner===this.owner()?rows:[];
  }
  async removeHistory(id:string, owner:string) {
    const db=this.db;
    if(!db || db.owner!==owner || owner!==this.owner()) throw Error('Cuenta no disponible');
    await db.removeHistory(id);
    if(this.db===db) this.syncNow();
  }

  async detail(id: string) {
    const db = this.db;
    if (!db || db.owner !== this.owner()) return;
    const detail = await db.detail(id);
    return this.db === db && db.owner === this.owner() ? detail : undefined;
  }

  async clock(action:ClockAction,value=0) {
    const db=this.db;
    if(!db || db.owner!==this.owner()) return;
    try {
      await db.transaction('rw',db.meta,async()=>{
        const timer=(await db.meta.get('rest-clock'))?.timer;
        if(timer) await db.meta.put({key:'rest-clock',timer:adjustClock(timer,action,value)});
      });
    } catch { if(this.db===db) this.failure.set({owner:db.owner,message:'No se pudo guardar el temporizador.'}); }
  }

  async plan(change: PlanChange) {
    const db = this.db;
    if (!db || db.owner !== this.owner()) return;
    try {
      const row=this.view()?.libraryRecords.find(r=>r.id===this.view()?.selectedProgram);
      if(row?.value.kind==='program'&&!row.value.inherited && (change.kind!=='weekday' || row.value.program.week.some(s=>s.id===change.id))){
        const program=structuredClone(row.value.program);
        if(change.kind==='weekday'){
          const slot=program.week.find(s=>s.id===change.id);
          if(!slot)throw Error('Día no disponible.');
          slot.weekday=change.value;
        }else{
          const day=program.days.find(d=>d.entries.some(e=>e.id===change.id));
          const index=day?.entries.findIndex(e=>e.id===change.id)??-1;
          if(!day||index<0)throw Error('Ejercicio no disponible.');
          if(change.kind==='sets'){day.entries[index].min_sets=change.value;day.entries[index].max_sets=change.value;}
          if(change.kind==='swap'){
            const other=day.entries.findIndex(e=>e.id===change.other);
            if(other<0)throw Error('Orden inválido.');
            [day.entries[index],day.entries[other]]=[day.entries[other],day.entries[index]];
          }
        }
        await writeLibrary(db,[{...row,value:{...row.value,program}}]);
      }else await editPlan(db,change);
      if (this.db===db) { this.failure.set(null); this.syncNow(); }
    }
    catch { if (this.db===db) this.failure.set({owner:db.owner,message:'No se pudo guardar el cambio de planificación.'}); }
  }

  async record(sessionId: string, edit: Edit, committed?:(id:string)=>void) {
    const db = this.db;
    if (!db || db.owner !== this.owner()) return false;
    try {
      const entityId=await db.record(sessionId, edit);
      if (this.db === db) this.syncNow();
      if (this.db !== db || db.owner !== this.owner()) return false;
      this.failure.set(null);
      committed?.(entityId);
      return true;
    } catch (error) {
      if (this.db === db && db.owner === this.owner()) this.failure.set({ owner: db.owner,
        message: error instanceof RegisterError ? error.message : 'No se pudo guardar el cambio en este dispositivo. Reintenta antes de salir.',
        retry: error instanceof RegisterError || edit.kind==='remove_set' || edit.kind==='toggle_set' || edit.kind==='toggle_drop' ? undefined : () => void this.record(sessionId, edit) });
      return false;
    }
  }

  async start(dayId: string): Promise<boolean> {
    const db = this.db;
    if (!db || db.owner !== this.owner()) return false;
    try {
      await db.start(dayId);
      if (this.db !== db || this.owner() !== db.owner) return false;
      this.failure.set(null);
      return true;
    } catch {
      if (this.owner() === db.owner) this.failure.set({ owner: db.owner, message: 'No se pudo guardar la sesión en este dispositivo.', retry: () => void this.start(dayId) });
      return false;
    }
  }
}
