import type { ExerciseSnapshot } from './account-database';

export type Convention = '' | 'machine' | 'bar' | 'per_dumbbell' | 'bodyweight';
export const conventionLabels: Record<Convention, string> = {
  '': 'Elegir equipo', machine: 'Máquina o polea', bar: 'Barra (peso total)',
  per_dumbbell: 'Mancuernas (peso por unidad)', bodyweight: 'Peso corporal (lastre opcional)',
};
export interface Work {
  grams: number | null;
  amount: number | null;
  failure: boolean;
}
export interface SetRecord extends Work {
  id: string; sessionId: string; snapshotId: string; exerciseId: string; position: number;
  convention: Convention; equipment: string; dumbbells: number;
  side: '' | 'izquierdo' | 'derecho';
  amrap?: boolean; partner?: string; pauses?: {seconds:number;amount:number}[];
  category: 'normal' | 'calentamiento' | 'aproximación';
  rir: number | null; rpe: number | null;
  completedAt: string | null;
}
export interface DropRecord extends Work { id: string; setId: string; position: number; completedAt: string | null }
export interface SetDetail extends SetRecord { drops: DropRecord[] }
export type SetPatch = Partial<Pick<SetRecord, keyof Work | 'convention' | 'equipment' | 'dumbbells' | 'side' | 'category' | 'rir' | 'rpe' | 'amrap' | 'partner' | 'pauses'>>;
export type EndStatus = 'completed' | 'incomplete' | 'cancelled';
export const statusLabels = { active: 'Activa', completed: 'Completada', incomplete: 'Incompleta', cancelled: 'Cancelada' };

export class RegisterError extends Error {}

export function parseWeight(text: string): number | null {
  if (!text.trim()) return null;
  if (!/^\d+(?:[.,]\d{0,3})?$/.test(text.trim())) throw new RegisterError('Introduce el peso en kg con hasta tres decimales.');
  const grams = Math.round(Number(text.trim().replace(',', '.')) * 1000);
  if (!Number.isSafeInteger(grams)) throw new RegisterError('Peso fuera de rango.');
  return grams;
}

export function assertWork(work: Work, complete: boolean, needsWeight: boolean) {
  if (work.grams !== null && (!Number.isSafeInteger(work.grams) || work.grams < 0))
    throw new RegisterError('El peso debe ser un valor positivo o cero.');
  if (work.amount !== null && (!Number.isSafeInteger(work.amount) || work.amount < 1))
    throw new RegisterError('Introduce una cantidad entera mayor que cero.');
  if (complete && (work.amount === null || (needsWeight && work.grams === null)))
    throw new RegisterError('Faltan el peso o las repeticiones/segundos de la serie.');
}
export function validateSet(row: SetDetail, entry: { per_side: string; exercise: { weight_convention: string } }, complete: boolean) {
  if (row.convention && !(row.convention in conventionLabels)) throw new RegisterError('Equipo no válido.');
  if (entry.exercise.weight_convention !== 'variant' && entry.exercise.weight_convention !== row.convention)
    throw new RegisterError('El equipo debe coincidir con el ejercicio.');
  if (complete && (!row.convention || (entry.per_side && !row.side))) throw new RegisterError('Selecciona el equipo y el lado cuando corresponda.');
  if (row.dumbbells !== 1 && row.dumbbells !== 2) throw new RegisterError('Selecciona una o dos mancuernas.');
  if (row.rir !== null && (!Number.isInteger(row.rir) || row.rir < 0 || row.rir > 10)) throw new RegisterError('El RIR debe estar entre 0 y 10.');
  if (row.rpe !== null && (!Number.isFinite(row.rpe) || row.rpe < 1 || row.rpe > 10)) throw new RegisterError('El RPE debe estar entre 1 y 10.');
  assertWork(row, complete, row.convention !== 'bodyweight' || row.drops.length > 0);
  if (row.pauses?.some(p=>!Number.isSafeInteger(p.seconds)||p.seconds<1||!Number.isSafeInteger(p.amount)||p.amount<1)) throw new RegisterError('Cada tramo requiere pausa y trabajo positivos.');
  let previous = row.grams;
  for (const drop of row.drops) {
    assertWork(drop, complete, true);
    if (complete && previous !== null && drop.grams !== null && drop.grams >= previous)
      throw new RegisterError('Cada descarga debe ser más ligera que el tramo anterior.');
    previous = drop.grams;
  }
}

export function totals(row: SetDetail, timed: boolean) {
  const segments = [row, ...row.drops,...(row.pauses ?? []).map(p=>({grams:row.grams,amount:p.amount}))];
  const amount = segments.reduce((n, part) => n + (part.amount ?? 0), 0);
  const factor = row.convention === 'per_dumbbell' ? row.dumbbells : 1;
  const kg = timed || !row.convention || segments.some(part => part.grams === null || part.amount === null) ? null :
    segments.reduce((n, part) => n + part.grams! * part.amount! * factor, 0) / 1000;
  return { amount, kg };
}

export function targetReached(entry: Pick<ExerciseSnapshot, 'id' | 'per_side' | 'min_sets'>, all: SetDetail[]) {
  const done = all.filter(s => s.snapshotId === entry.id && s.completedAt && s.category === 'normal');
  return entry.per_side
    ? ['izquierdo','derecho'].every(side => done.filter(s => s.side === side).length >= entry.min_sets)
    : done.length >= entry.min_sets;
}

export function comparable(a: SetRecord, b: SetRecord) {
  return a.exerciseId === b.exerciseId && !!a.convention && a.convention === b.convention && a.side === b.side
    && a.equipment.trim().toLowerCase() === b.equipment.trim().toLowerCase()
    && (a.convention !== 'per_dumbbell' || a.dumbbells === b.dumbbells) && a.category === b.category;
}

export type Edit =
  | { kind: 'add_set'; snapshotId: string }
  | { kind: 'edit_set'; setId: string; patch: SetPatch }
  | { kind: 'toggle_set'; setId: string; completed: boolean }
  | { kind: 'remove_set' | 'add_drop'; setId: string }
  | { kind: 'edit_drop'; setId: string; dropId: string; patch: Partial<Work> }
  | { kind: 'toggle_drop'; setId: string; dropId: string; completed: boolean }
  | { kind: 'remove_drop'; setId: string; dropId: string }
  | { kind: 'finish_session'; status: EndStatus };
