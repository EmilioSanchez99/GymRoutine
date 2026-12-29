import type { Exercise, RoutineDay } from '../workouts/account-database';
import type { Tables } from '../auth/database.types';

export interface Target extends Tables<'routine_exercises'> {
  measure?: 'reps' | 'seconds';
  targetGrams?: number | null;
  notes?: string;
  dropCount?: number;
}
export interface ProgramDay extends Tables<'routine_days'> {
  description?: string;
  entries: Target[];
}
export interface Program {
  id: string;
  name: string;
  description: string;
  goal: string;
  days: ProgramDay[];
  week: Tables<'weekly_plan'>[];
}
export interface ProgramDraft {
  stamp?: string;
  program: Program;
  step: number;
  index: number;
  version: number;
  activeVersion: number;
  activate: boolean;
}
export type LibraryValue =
  | { kind: 'program'; program: Program; archived: boolean; inherited?: boolean }
  | { kind: 'exercise'; exercise: Exercise; archived: boolean }
  | { kind: 'active'; selected: string | null };
export interface LibraryRow {
  id: string;
  version: number;
  value: LibraryValue;
}
export interface LibraryWrite extends LibraryRow {
  operation: string;
  batch: string;
  owner: string;
  sequence?: number;
}

export function newProgram(): Program {
  return { id: crypto.randomUUID(), name: '', description: '', goal: '', days: [], week: [] };
}
export function newDay(owner: string, program: Program): ProgramDay {
  return {
    id: crypto.randomUUID(),
    user_id: owner,
    routine_id: program.id,
    name: '',
    description: '',
    position: program.days.length + 1,
    entries: [],
  };
}
export function newTarget(day: ProgramDay, exercise: Exercise): Target {
  const timed =
    exercise.catalog_details?.measure === 'seconds' ||
    (exercise.source_page === 9 && exercise.source_position === 7);
  return {
    id: crypto.randomUUID(),
    day_id: day.id,
    user_id: day.user_id,
    exercise_id: exercise.id,
    position: day.entries.length + 1,
    measure: timed ? 'seconds' : 'reps',
    min_sets: 3,
    max_sets: 3,
    min_reps: timed ? null : 8,
    max_reps: timed ? null : 12,
    min_seconds: timed ? 30 : null,
    max_seconds: timed ? 30 : null,
    min_rest: 90,
    max_rest: 90,
    per_side: '',
    rir_min: 1,
    rir_max: 3,
    targetGrams: null,
    notes: '',
    dropCount: 0,
  };
}
export function duplicateDay(day: ProgramDay, routineId: string): ProgramDay {
  const id = crypto.randomUUID();
  return {
    ...day,
    id,
    routine_id: routineId,
    entries: day.entries.map((e) => ({ ...e, day_id: id, id: crypto.randomUUID() })),
  };
}
export function duplicateProgram(original: Program): Program {
  const id = crypto.randomUUID();
  const days = original.days.map((d) => duplicateDay(d, id));
  const ids = new Map(original.days.map((d, i) => [d.id, days[i].id]));
  return {
    ...original,
    id,
    name: original.name + ' (copia)',
    days,
    week: original.week.map((s) => ({
      ...s,
      id: crypto.randomUUID(),
      day_id: s.day_id ? ids.get(s.day_id)! : null,
    })),
  };
}
export function orderedProgram(program: Program): Program {
  return {
    ...program,
    days: program.days.map((day, i) => ({
      ...day,
      position: i + 1,
      entries: day.entries.map((entry, j) => ({ ...entry, position: j + 1 })),
    })),
  };
}
export function validateProgram(p: Program, owner: string, catalog: ReadonlySet<string>) {
  if (!p.name.trim() || !p.days.length) throw Error('Indica un nombre y añade al menos un entrenamiento.');
  const ids = new Set<string>();
  const integer = (n: unknown, min: number) => typeof n === 'number' && Number.isSafeInteger(n) && n >= min;
  for (const day of p.days) {
    if (!day.name.trim() || !day.entries.length)
      throw Error('Cada entrenamiento necesita un nombre y al menos un ejercicio.');
    if (day.routine_id !== p.id || day.user_id !== owner || ids.has(day.id))
      throw Error('Entrenamiento incompatible.');
    ids.add(day.id);
    for (const e of day.entries) {
      if (!catalog.has(e.exercise_id) || e.day_id !== day.id || e.user_id !== owner || ids.has(e.id))
        throw Error('Revisa los ejercicios seleccionados.');
      ids.add(e.id);
      if (
        !integer(e.min_sets, 1) ||
        !integer(e.max_sets, e.min_sets) ||
        !integer(e.min_rest, 0) ||
        !integer(e.max_rest, e.min_rest) ||
        !integer(e.dropCount ?? 0, 0) ||
        (e.targetGrams != null && !integer(e.targetGrams, 0))
      )
        throw Error('Revisa las series, el descanso, la carga y las descargas.');
      const timed = e.min_seconds !== null;
      const lo = timed ? e.min_seconds : e.min_reps;
      const hi = timed ? e.max_seconds : e.max_reps;
      if (
        !integer(lo, 1) ||
        !integer(hi, lo!) ||
        (timed ? e.min_reps !== null || e.max_reps !== null : e.max_seconds !== null)
      )
        throw Error('Revisa el rango de repeticiones o segundos.');
    }
  }
  for (const slot of p.week) {
    if (
      slot.user_id !== owner ||
      !integer(slot.weekday, 1) ||
      slot.weekday > 7 ||
      (slot.activity === 'gym' ? !p.days.some((d) => d.id === slot.day_id) : slot.day_id !== null)
    )
      throw Error('Revisa la planificación semanal.');
  }
}
export function withExercises(
  program: Program | undefined,
  catalog: ReadonlyMap<string, Exercise>,
): RoutineDay[] {
  return (program?.days ?? []).map((day) => ({
    ...day,
    entries: day.entries.map((entry) => {
      const exercise = catalog.get(entry.exercise_id);
      if (!exercise) throw Error('Falta un ejercicio de la rutina.');
      return { ...entry, exercise };
    }),
  }));
}

export function mixedWeek(slots: readonly {activity: string}[]): boolean {
  return slots.some(slot => slot.activity === 'climbing');
}
