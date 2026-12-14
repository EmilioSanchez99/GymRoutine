import { readLibrary } from '../programs/program-repository';
import { withExercises, type Target, type LibraryRow, type LibraryWrite } from '../programs/program';
import type {TrainingRow, Mutation} from '../training/training-data';
import Dexie, { type Table } from 'dexie';
import type { Tables } from '../auth/database.types';
import { RegisterError, targetReached, validateSet, type Convention, type DropRecord, type Edit, type EndStatus, type SetDetail, type SetRecord } from './set-record';

export type Day = Tables<'routine_days'>;
type Prescription = Tables<'routine_exercises'>;
export type Exercise = Tables<'exercises'>;

export function hasExpandedCatalog(rows: Exercise[]) {
  return rows.filter(row => row.source_page != null).length === 23
    && rows.filter(row => row.catalog_details?.source_id).length >= 108;
}
export interface PlannedExercise extends Target { exercise: Exercise }
export interface RoutineDay extends Day { entries: PlannedExercise[] }
export interface RoutineBundle {
  routine: Tables<'routines'>;
  days: Day[];
  entries: Prescription[];
  catalog: Exercise[];
  week: Tables<'weekly_plan'>[];
}

export interface SessionSnapshot {
  id: string;
  userId: string;
  routineId: string;
  routineName: string;
  dayId: string;
  dayName: string;
  startedAt: string;
  localDate: string;
  timeZone: string;
  status: 'active' | EndStatus;
  finishedAt?: string;
  durationSeconds?: number;
  lastOperationId?: string;
}
export interface ExerciseSnapshot extends PlannedExercise {
  sessionId: string;
  plannedEntryId: string;
}
export interface StartOperation {
  id: string;
  userId: string;
  entityId: string;
  protocol: 1;
  baseVersion: 0;
  kind: 'start_session';
  status: 'pending';
  attempts: number;
  createdAt: string;
  payload: { session: SessionSnapshot; exercises: ExerciseSnapshot[] };
}

export interface EditOperation extends Omit<StartOperation, 'kind' | 'payload'> {
  kind: Edit['kind'];
  dependsOn: string;
  payload: { sessionId: string; set?: SetDetail; removedId?: string; session?: SessionSnapshot };
}

export class AccountDatabase extends Dexie {
  library!: Table<LibraryRow,string>;
  libraryQueue!: Table<LibraryWrite,number>;
  libraryConflicts!: Table<LibraryRow,string>;
  training!: Table<TrainingRow,string>;
  routines!: Table<Tables<'routines'>, string>;
  days!: Table<Day, string>;
  entries!: Table<Prescription, string>;
  catalog!: Table<Exercise, string>;
  week!: Table<Tables<'weekly_plan'>, string>;
  sessions!: Table<SessionSnapshot, string>;
  snapshots!: Table<ExerciseSnapshot, string>;
  outbox!: Table<StartOperation | EditOperation, string>;
  sets!: Table<SetRecord, string>;
  drops!: Table<DropRecord, string>;
  meta!: Table<{ key: string; planConflict?:import('./planning').PlanConflict; selectedSession?:string; trainingConflict?:TrainingRow; draft?:Record<string,unknown>; savedDraftStamp?:string; weightUnit?:string; trainingQueue?:Mutation[]; cursor?: number; confirmedAt?: string; timer?: import('./rest-clock').RestClock; photos?: Record<string,string>; queue?: import('./planning').PendingPlan[]; conflict?: StartOperation | EditOperation }, string>;

  constructor(readonly owner: string) {
    super('gymroutine-' + owner, { autoOpen: false });
    this.version(1).stores({
      routines: 'id', days: 'id,position', entries: 'id,day_id', catalog: 'id',
      week: 'id,[weekday+position]', sessions: 'id,status',
      snapshots: 'id,sessionId', outbox: 'id,status,entityId', meta: 'key',
    });
    this.version(2).stores({
      sets: 'id,sessionId,snapshotId,exerciseId', drops: 'id,setId',
    });
    this.version(3).stores({training:'id,owner,updated'});
    this.version(4).stores({library:'id',libraryQueue:'++sequence,id,&operation',libraryConflicts:'id'}).upgrade(async tx=>{
      const routine=await tx.table('routines').toCollection().first();
      if(routine)await tx.table('library').put({id:this.owner,version:0,value:{kind:'active',selected:routine.id}});
    });
  }

  async install(bundle: RoutineBundle) {
    const { routine, days, entries, catalog, week } = bundle;
    const dayIds = new Set(days.map(day => day.id));
    const exerciseIds = new Set(catalog.map(exercise => exercise.id));
    if ([routine, ...days, ...entries, ...week].some(row => row.user_id !== this.owner)
      || !days.length || !week.length || days.some(day => day.routine_id !== routine.id || !entries.some(entry => entry.day_id === day.id))
      || entries.some(entry => !dayIds.has(entry.day_id) || !exerciseIds.has(entry.exercise_id))
      || week.some(slot => slot.day_id !== null && !dayIds.has(slot.day_id))) {
      throw new Error('La planificación recibida está incompleta.');
    }
    await this.transaction('rw', [this.meta, this.routines, this.days, this.entries, this.catalog, this.week], async () => {
      if (await this.meta.get('ready-v1')) return;
      await this.routines.add(routine);
      await this.days.bulkAdd(days);
      await this.entries.bulkAdd(entries);
      await this.catalog.bulkAdd(catalog);
      if (hasExpandedCatalog(catalog)) await this.meta.put({key: 'catalog-v2'});
      await this.week.bulkAdd(week);
      await this.meta.add({ key: 'ready-v1' });
    });
  }

  async view() {
    return this.transaction('r', this.tables, async () => {
      const lib=await readLibrary(this);
      const program=lib.programs.find(p=>p.id===lib.selected);
      const days=withExercises(program,lib.catalog);
      const week=[...(program?.week??[])];
      if(!week.some(s=>s.activity!=='gym')){
        const climbing=(await this.week.toArray()).filter(s=>s.activity==='climbing');
        week.push(...climbing);
      }
      week.sort((a,b)=>a.weekday-b.weekday || a.position-b.position);
      const activeSessions = await this.sessions.where('status').equals('active').sortBy('startedAt');
      const selected = (await this.meta.get('selected-session'))?.selectedSession;
      const active = activeSessions.find(s=>s.id===selected) ?? activeSessions[0];
      const exercises = active ? await this.snapshots.where('sessionId').equals(active.id).sortBy('position') : [];
      const sets = active ? await this.detailSets(active.id) : [];
      const history = (await this.sessions.where('status').anyOf('completed','incomplete').toArray())
        .sort((a,b) => b.startedAt.localeCompare(a.startedAt));
      const finished = new Map(history.filter(s => s.status !== 'cancelled').map(s => [s.id, s.startedAt]));
      const previous = active ? (await this.sets.where('exerciseId').anyOf(exercises.map(e => e.exercise_id)).toArray())
        .filter(s => s.completedAt && finished.has(s.sessionId))
        .sort((a,b) => finished.get(b.sessionId)!.localeCompare(finished.get(a.sessionId)!) || a.position - b.position) : [];
      const conflicts = [];
      for (const item of await this.meta.where('key').startsWith('training-conflict:').toArray()) {
        const remote=item.trainingConflict;
        if(!remote || remote.owner!==this.owner)continue;
        const local=await this.training.get(remote.id);
        if(local)conflicts.push({remote,local});
      }
      const workoutConflicts=[];
      for(const key of await this.meta.where('key').startsWith('blocked-').primaryKeys()){
        const session=await this.sessions.get(key.slice(8));
        if(session?.lastOperationId)workoutConflicts.push({session,head:session.lastOperationId});
      }
      return {programs:lib.programs, selectedProgram:lib.selected, availableExercises:lib.available, libraryRecords:lib.records, libraryConflicts:await this.libraryConflicts.toArray(), workoutConflicts, planConflict:(await this.meta.get("plan-conflict"))?.planConflict, activeSessions, conflicts, weightUnit:(await this.meta.get('training-unit'))?.weightUnit, training:(await this.training.toArray()).filter(r=>r.owner===this.owner&&!r.deleted), timer:(await this.meta.get('rest-clock'))?.timer, pending: await this.meta.where('key').startsWith('erase:').count() + await this.libraryQueue.count() + ((await this.meta.get('training-queue'))?.trainingQueue?.length??0)+await this.outbox.count() + ((await this.meta.get('plan-queue'))?.queue?.length ?? 0), confirmedAt: (await this.meta.get('sync'))?.confirmedAt, days, week, active, exercises, sets, history, previous };
    });
  }

  private async detailSets(sessionId: string): Promise<SetDetail[]> {
    const rows = await this.sets.where('sessionId').equals(sessionId).sortBy('position');
    const drops = await this.drops.where('setId').anyOf(rows.map(r => r.id)).sortBy('position');
    return rows.map(row => ({ ...row, drops: drops.filter(drop => drop.setId === row.id) }));
  }

  async exerciseHistory(exerciseId:string) {
    return this.transaction('r',[this.sets,this.sessions],async()=>{
      const rows=await this.sets.where('exerciseId').equals(exerciseId).toArray();
      const sessions=await this.sessions.bulkGet(rows.map(r=>r.sessionId));
      return rows.flatMap((r,i)=>{
        const s=sessions[i];
        return s?.userId===this.owner && (s.status==='completed'||s.status==='incomplete') && r.completedAt ? [{id:r.id,sessionId:s.id,date:s.localDate,grams:r.grams,amount:r.amount}] : [];
      }).sort((a,b)=>b.date.localeCompare(a.date));
    });
  }

  async detail(id: string) {
    return this.transaction('r', [this.sessions,this.snapshots,this.sets,this.drops], async () => {
      const session = await this.sessions.get(id);
      if (!session || session.userId !== this.owner) throw new RegisterError('Sesión no disponible.');
      return { session, exercises: await this.snapshots.where('sessionId').equals(id).sortBy('position'), sets: await this.detailSets(id) };
    });
  }

  // El recibo remoto es lo único que permite retirar operaciones aún sin confirmar.
  async eraseRows(id: string, confirmed: boolean) {
    const keys = await this.sets.where('sessionId').equals(id).primaryKeys();
    await this.drops.where('setId').anyOf(keys).delete();
    await this.sets.bulkDelete(keys);
    await this.snapshots.where('sessionId').equals(id).delete();
    await this.sessions.delete(id);
    if ((await this.meta.get('rest-clock'))?.timer?.session === id) await this.meta.delete('rest-clock');
    if ((await this.meta.get('selected-session'))?.selectedSession === id) await this.meta.delete('selected-session');
    if (!confirmed) {
      await this.meta.put({key:'erase:'+id});
      return;
    }
    await this.meta.bulkDelete(['erase:'+id,'blocked-'+id]);
    await this.meta.where('key').startsWith('conflict-').filter(({conflict: op}) =>
      !!op && (op.kind==='start_session' ? op.entityId : op.payload.sessionId) === id).delete();
    await this.outbox.filter(op => (op.kind==='start_session' ? op.entityId : op.payload.sessionId) === id).delete();
  }

  async removeHistory(id: string) {
    await this.transaction('rw',this.tables,async()=>{
      const session = await this.sessions.get(id);
      if (session?.userId !== this.owner || !['completed','incomplete'].includes(session.status))
        throw new RegisterError('Solo puedes eliminar tus entrenamientos cerrados.');
      if (await this.meta.get('blocked-'+id)) throw new RegisterError('Resuelve el conflicto antes de eliminar.');
      await this.eraseRows(id,false);
    });
  }

  async cleanupCancelled() {
    await this.transaction('rw',this.tables,async()=>{
      for (const row of await this.sessions.where('status').equals('cancelled').toArray()) {
        if (row.userId === this.owner) await this.eraseRows(row.id,false);
      }
    });
  }

  async record(sessionId: string, edit: Edit) {
    await this.transaction('rw', [this.sessions,this.snapshots,this.sets,this.drops,this.outbox,this.meta], async () => {
      const session = await this.sessions.get(sessionId);
      if (!session || session.userId !== this.owner || session.status !== 'active')
        throw new RegisterError('Esta sesión ya no está activa.');
      const dependsOn = session.lastOperationId ?? (await this.outbox.where('entityId').equals(session.id)
        .filter(op => op.kind === 'start_session').first())?.id;
      if (!dependsOn) throw new RegisterError('Falta la operación de inicio de esta sesión.');
      const now = new Date().toISOString();
      const id = crypto.randomUUID();
      const payload: EditOperation['payload'] = { sessionId };
      let entityId = sessionId;
      if (edit.kind === 'finish_session') {
        if (edit.status === 'cancelled' && await this.meta.get('blocked-'+sessionId))
          throw new RegisterError('Resuelve el conflicto antes de cancelar.');
        if (edit.status === 'completed') {
          const entries = await this.snapshots.where('sessionId').equals(sessionId).toArray();
          const sets = await this.detailSets(sessionId);
          if (!entries.every(entry => targetReached(entry, sets)))
            throw new RegisterError('Quedan series objetivo. Puedes guardar la sesión como incompleta.');
        }
        if ((await this.meta.get('rest-clock'))?.timer?.session === sessionId) await this.meta.delete('rest-clock');
        session.status = edit.status;
        session.finishedAt = now;
        session.durationSeconds = Math.max(0, Math.floor((Date.parse(now) - Date.parse(session.startedAt)) / 1000));
        payload.session = { ...session };
      } else if (edit.kind === 'add_set') {
        const entry = await this.snapshots.get(edit.snapshotId);
        if (!entry || entry.sessionId !== sessionId) throw new RegisterError('Ejercicio no disponible.');
        const existing = await this.sets.where('snapshotId').equals(entry.id).toArray();
        const row: SetRecord = {
          id: crypto.randomUUID(), sessionId, snapshotId: entry.id, exerciseId: entry.exercise_id,
          position: Math.max(0,...existing.map(s => s.position)) + 1, grams: null, amount: null,
          convention: entry.exercise.weight_convention === 'variant' ? '' : entry.exercise.weight_convention as Convention,
          equipment: '', dumbbells: entry.per_side ? 1 : 2, category: 'normal', side: '',
          failure: false, rir: null, rpe: null, completedAt: null,
        };
        await this.sets.add(row);
        entityId = row.id;
        const drops: DropRecord[] = Array.from({length:entry.dropCount ?? 0},(_,index)=>({
          id:crypto.randomUUID(),setId:row.id,position:index+1,grams:null,amount:null,failure:false,completedAt:null
        }));
        await this.drops.bulkAdd(drops);
        payload.set = { ...row, drops };
      } else {
        const row = await this.sets.get(edit.setId);
        if (!row || row.sessionId !== sessionId) throw new RegisterError('La serie ya no está disponible.');
        entityId = row.id;
        if (edit.kind === 'remove_set') {
          await this.drops.where('setId').equals(row.id).delete();
          await this.sets.delete(row.id);
          payload.removedId = row.id;
        } else {
          const entry = await this.snapshots.get(row.snapshotId);
          if (!entry || entry.sessionId !== sessionId) throw new RegisterError('Ejercicio no disponible.');
          if (edit.kind === 'edit_set') Object.assign(row, edit.patch);
          if (row.partner) {
            const partner=await this.snapshots.get(row.partner);
            if (!partner || partner.sessionId!==sessionId || partner.id===row.snapshotId) throw new RegisterError('Selecciona otro ejercicio de esta sesión.');
          }
          const drops = await this.drops.where('setId').equals(row.id).sortBy('position');
          if (edit.kind === 'add_drop') {
            const drop = { id: crypto.randomUUID(), setId: row.id, position: (drops.at(-1)?.position ?? 0) + 1, grams: null, amount: null, failure: false, completedAt: null };
            await this.drops.add(drop);
            drops.push(drop);
          } else if (edit.kind === 'edit_drop' || edit.kind === 'remove_drop' || edit.kind === 'toggle_drop') {
            const index = drops.findIndex(drop => drop.id === edit.dropId);
            if (index < 0) throw new RegisterError('La descarga ya no está disponible.');
            if (edit.kind !== 'remove_drop') {
              if (edit.kind === 'edit_drop') Object.assign(drops[index], edit.patch);
              const confirm = edit.kind === 'toggle_drop' && edit.completed;
              if (confirm) validateSet({ ...row, drops: drops.slice(0, index + 1) }, entry, true);
              drops[index].completedAt = confirm ? now : null;
              await this.drops.put(drops[index]);
            } else {
              await this.drops.delete(edit.dropId);
              drops.splice(index,1);
            }
          }
          row.completedAt = edit.kind === 'toggle_set' && edit.completed ? now : null;
          payload.set = { ...row, drops };
          validateSet(payload.set, entry, !!row.completedAt);
          if (row.completedAt && drops.length) {
            for (const drop of drops) drop.completedAt ??= now;
            await this.drops.bulkPut(drops);
          }
          if (edit.kind==='toggle_set' && edit.completed) await this.meta.put({key:'rest-clock',timer:{
            session:sessionId,setId:row.id,initial:entry.min_rest,seconds:entry.min_rest,until:Date.now()+entry.min_rest*1000}});
          await this.sets.put(row);
        }
      }
      session.lastOperationId = id;
      await this.sessions.put(session);
      await this.outbox.add({ id, userId: this.owner, entityId, protocol: 1, baseVersion: 0,
        dependsOn, kind: edit.kind, status: 'pending', attempts: 0, createdAt: now, payload });
      if (session.status === 'cancelled') await this.eraseRows(sessionId, false);
    });
  }

  async start(dayId: string) {
    return this.transaction('rw', [this.sessions, this.snapshots, this.outbox, this.catalog, this.entries, this.days, this.routines, this.library, this.week], async () => {
      const active = await this.sessions.where('status').equals('active').first();
      if (active) return active.id;
      const lib=await readLibrary(this);
      const routine=lib.programs.find(p=>p.days.some(d=>d.id===dayId));
      const day=withExercises(routine,lib.catalog).find(d=>d.id===dayId);
      if(!routine || !day) throw Error('Entrenamiento no disponible.');
      const now = new Date();
      const localDate = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
      const session: SessionSnapshot = {
        id: crypto.randomUUID(), userId: this.owner, routineId: routine.id, routineName: routine.name,
        dayId, dayName: day.name, status: 'active', startedAt: now.toISOString(),
        localDate, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      };
      const exercises = day.entries.map(entry => ({
        ...entry, plannedEntryId: entry.id, id: crypto.randomUUID(), sessionId: session.id,
      }));
      if (!exercises.length) throw new Error('El día no tiene ejercicios.');
      await this.sessions.add(session);
      await this.snapshots.bulkAdd(exercises);
      await this.outbox.add({
        id: crypto.randomUUID(), userId: this.owner, entityId: session.id, protocol: 1,
        kind: 'start_session', baseVersion: 0, status: 'pending', attempts: 0, createdAt: session.startedAt,
        payload: { session, exercises },
      });
      return session.id;
    });
  }
}
