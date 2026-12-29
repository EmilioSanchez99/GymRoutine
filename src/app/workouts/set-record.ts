import type { ExerciseSnapshot } from './account-database';

export type Convention = '' | 'machine' | 'bar' | 'per_dumbbell' | 'bodyweight';
export const conventionLabels: Record<Convention, string> = {
  '': 'No especificado', machine: 'Máquina o polea', bar: 'Barra (peso total)',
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
  if (!/^\+?\d+(?:[.,]\d{1,3})?$/.test(text.trim())) throw new RegisterError('Introduce el peso en kg con hasta tres decimales.');
  const [kg, fraction = ''] = text.trim().split(/[.,]/);
  const grams = Number(kg + fraction.padEnd(3, '0'));
  if (!Number.isSafeInteger(grams)) throw new RegisterError('Peso fuera de rango.');
  return grams;
}

export function workErrors(work: Work, bodyweight: boolean, timed: boolean) {
  const grams = work.grams === null ? (bodyweight ? '' : 'Introduce el peso en kg, también puede ser 0.')
    : Number.isSafeInteger(work.grams) && work.grams >= 0 ? '' : 'El peso debe ser de 0 kg o más.';
  const amount = work.amount !== null && Number.isSafeInteger(work.amount) && work.amount > 0
    ? '' : 'Indica ' + (timed ? 'los segundos' : 'las repeticiones') + ' con un entero mayor que 0.';
  return { grams, amount };
}

function assertWork(work: Work) {
  if (work.grams !== null && !Number.isSafeInteger(work.grams))
    throw new RegisterError('Introduce un peso válido en kg.');
  if (work.amount !== null && !Number.isFinite(work.amount))
    throw new RegisterError('Introduce una cantidad numérica.');
}
export function validateSet(row: SetDetail, entry: { min_seconds?: number | null; per_side: string; exercise: { weight_convention: string } }, complete: boolean) {
  if (!Object.prototype.hasOwnProperty.call(conventionLabels,row.convention)) throw new RegisterError('Equipo no válido.');
  if (entry.exercise.weight_convention !== 'variant' && entry.exercise.weight_convention !== row.convention)
    throw new RegisterError('El equipo debe coincidir con el ejercicio.');
  if (complete && entry.per_side && !['izquierdo','derecho'].includes(row.side)) throw new RegisterError('Selecciona el lado de la serie.');
  if (row.dumbbells !== 1 && row.dumbbells !== 2) throw new RegisterError('Selecciona una o dos mancuernas.');
  if (row.rir !== null && (!Number.isInteger(row.rir) || row.rir < 0 || row.rir > 10)) throw new RegisterError('El RIR debe estar entre 0 y 10.');
  if (row.rpe !== null && (!Number.isFinite(row.rpe) || row.rpe < 1 || row.rpe > 10)) throw new RegisterError('El RPE debe estar entre 1 y 10.');
  if (complete) {
    if (row.rpe !== null && !Number.isInteger(row.rpe * 2)) throw new RegisterError('El RPE usa pasos de 0,5.');
    for (const work of [row, ...row.drops]) {
      const errors = workErrors(work, row.convention === 'bodyweight', entry.min_seconds != null);
      if (errors.grams || errors.amount) throw new RegisterError(errors.grams || errors.amount);
    }
  }
  assertWork(row);
  if (row.pauses?.some(p=>!Number.isSafeInteger(p.seconds)||p.seconds<1||!Number.isSafeInteger(p.amount)||p.amount<1)) throw new RegisterError('Cada tramo requiere pausa y trabajo positivos.');
  for (const drop of row.drops) assertWork(drop);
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

// Solo para comprobar en la transacción que el formulario sigue vigente.
// No se incluye en el payload de sincronización.
export interface VisibleSet {
  convention: Convention;
  side: SetRecord['side'];
  work: {id:string;grams:number|null;amount:number|null}[];
}
export type Edit =
  | { kind: 'add_set'; snapshotId: string }
  | { kind: 'edit_set'; setId: string; patch: SetPatch }
  | { kind: 'toggle_set'; setId: string; completed: boolean; visible?: VisibleSet }
  | { kind: 'remove_set'; setId: string; snapshotId?:string; expected?:SetDetail }
  | { kind: 'add_drop'; setId: string }
  | { kind: 'edit_drop'; setId: string; dropId: string; patch: Partial<Work> }
  | { kind: 'toggle_drop'; setId: string; dropId: string; completed: boolean; visible?: VisibleSet }
  | { kind: 'remove_drop'; setId: string; dropId: string }
  | { kind: 'finish_session'; status: EndStatus };
