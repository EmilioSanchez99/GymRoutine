import Dexie, { type Table } from 'dexie';
import type { Tables } from '../auth/database.types';

export type Day = Tables<'routine_days'>;
type Prescription = Tables<'routine_exercises'>;
type Exercise = Tables<'exercises'>;
export interface PlannedExercise extends Prescription { exercise: Exercise }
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
  status: 'active';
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

export class AccountDatabase extends Dexie {
  routines!: Table<Tables<'routines'>, string>;
  days!: Table<Day, string>;
  entries!: Table<Prescription, string>;
  catalog!: Table<Exercise, string>;
  week!: Table<Tables<'weekly_plan'>, string>;
  sessions!: Table<SessionSnapshot, string>;
  snapshots!: Table<ExerciseSnapshot, string>;
  outbox!: Table<StartOperation, string>;
  meta!: Table<{ key: string }, string>;

  constructor(readonly owner: string) {
    super('gymroutine-' + owner, { autoOpen: false });
    this.version(1).stores({
      routines: 'id', days: 'id,position', entries: 'id,day_id', catalog: 'id',
      week: 'id,[weekday+position]', sessions: 'id,status',
      snapshots: 'id,sessionId', outbox: 'id,status,entityId', meta: 'key',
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
      await this.week.bulkAdd(week);
      await this.meta.add({ key: 'ready-v1' });
    });
  }

  private async exerciseList(dayId: string): Promise<PlannedExercise[]> {
    const entries = await this.entries.where('day_id').equals(dayId).sortBy('position');
    const catalog = await this.catalog.bulkGet(entries.map(entry => entry.exercise_id));
    return entries.map((entry, i) => {
      const exercise = catalog[i];
      if (!exercise) throw new Error('Falta el ejercicio del catálogo.');
      return { ...entry, exercise };
    });
  }

  async view() {
    return this.transaction('r', this.tables, async () => {
      const days: RoutineDay[] = [];
      for (const day of await this.days.orderBy('position').toArray()) {
        days.push({ ...day, entries: await this.exerciseList(day.id) });
      }
      const active = await this.sessions.where('status').equals('active').first();
      const exercises = active ? await this.snapshots.where('sessionId').equals(active.id).sortBy('position') : [];
      return { days, week: await this.week.orderBy('[weekday+position]').toArray(), active, exercises };
    });
  }

  async start(dayId: string) {
    return this.transaction('rw', [this.sessions, this.snapshots, this.outbox, this.catalog, this.entries, this.days, this.routines], async () => {
      const active = await this.sessions.where('status').equals('active').first();
      if (active) return active.id;
      const day = await this.days.get(dayId);
      const routine = day && await this.routines.get(day.routine_id);
      if (!day || !routine || routine.user_id !== this.owner) throw new Error('Día no disponible.');
      const now = new Date();
      const localDate = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
      const session: SessionSnapshot = {
        id: crypto.randomUUID(), userId: this.owner, routineId: routine.id, routineName: routine.name,
        dayId, dayName: day.name, status: 'active', startedAt: now.toISOString(),
        localDate, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      };
      const exercises = (await this.exerciseList(dayId)).map(entry => ({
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
