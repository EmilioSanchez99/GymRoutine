import type { ExerciseSnapshot, SessionSnapshot } from '../workouts/account-database';
import { totals, conventionLabels, type SetDetail } from '../workouts/set-record';

export interface Sample {
  session: SessionSnapshot;
  entry: ExerciseSnapshot;
  row: SetDetail;
}
export const effective = (s: Sample) =>
  !!s.row.completedAt && s.row.category === 'normal' && s.session.status !== 'cancelled';
export const closed = (s: SessionSnapshot) => s.status === 'completed' || s.status === 'incomplete';
export function variant({ row, entry, session }: Sample) {
  const equipment = row.equipment.trim().toLocaleLowerCase();
  return JSON.stringify([
    entry.exercise_id,
    row.convention || session.id,
    equipment,
    row.convention === 'per_dumbbell' ? row.dumbbells : 0,
    row.side,
    row.convention === 'machine' && !equipment ? session.id : '',
    entry.min_seconds !== null,
  ]);
}
export function variantLabel({ row, entry, session }: Sample) {
  return [
    entry.exercise.name,
    conventionLabels[row.convention],
    row.equipment || (row.convention === 'machine' ? 'Sin identificar · ' + session.localDate : ''),
    row.convention === 'per_dumbbell' ? row.dumbbells + ' unidades' : '',
    row.side,
  ]
    .filter(Boolean)
    .join(' · ');
}
export function estimatedMax(s: Sample) {
  const r = s.row;
  if (
    !effective(s) ||
    r.pauses?.length ||
    r.amrap ||
    s.entry.min_seconds !== null ||
    !['bar', 'per_dumbbell', 'machine'].includes(r.convention) ||
    !r.grams ||
    !r.amount ||
    r.amount > 10
  )
    return null;
  return Math.round(r.grams * (r.amount === 1 ? 1 : 1 + r.amount / 30)) / 1000;
}
export function groupBy<T>(items: T[], key: (item: T) => string) {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    const list = map.get(k);
    if (list) list.push(item);
    else map.set(k, [item]);
  }
  return map;
}
export function measures(s: Sample) {
  return totals(s.row, s.entry.min_seconds !== null);
}
export function periods(days: number, today: Date) {
  const key = (offset: number) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0'),
    ].join('-');
  };
  return { start: days ? key(1 - days) : '', end: key(0), previous: days ? key(1 - 2 * days) : '' };
}
export interface RecordHit {
  label: string;
  unit: string;
  value: number;
  previous: number | null;
  sample: Sample;
}
export function records(samples: Sample[]) {
  const best = new Map<string, RecordHit>();
  const hits: RecordHit[] = [];
  const update = (s: Sample, label: string, unit: string, value: number | null) => {
    if (value === null) return;
    const key = variant(s) + label,
      prior = best.get(key);
    if (prior && prior.value >= value) return;
    const hit = { label, unit, value, previous: prior?.value ?? null, sample: s };
    best.set(key, hit);
    hits.push(hit);
  };
  const ordered = samples
    .filter(effective)
    .sort(
      (a, b) =>
        a.session.startedAt.localeCompare(b.session.startedAt) ||
        a.row.completedAt!.localeCompare(b.row.completedAt!),
    );
  for (const group of groupBy(ordered, (s) => variant(s) + s.session.id).values()) {
    let volume: number | null = null;
    for (const s of group) {
      if (!s.row.convention) continue;
      const { kg } = measures(s);
      if (s.entry.min_seconds !== null) {
        update(s, 'Duración', 's', s.row.amount);
        continue;
      }
      update(s, 'Carga', 'kg', s.row.grams === null ? null : s.row.grams / 1000);
      update(
        s,
        'Repeticiones · ' + (s.row.grams === null ? 'sin carga' : s.row.grams / 1000 + ' kg'),
        'reps',
        s.row.amount,
      );
      update(s, 'Volumen por serie', 'kg', kg);
      update(s, '1RM estimado', 'kg', estimatedMax(s));
      if (kg !== null) volume = (volume ?? 0) + kg;
    }
    if (closed(group[0].session)) update(group[group.length - 1], 'Volumen por sesión', 'kg', volume);
  }
  return { hits, best: [...best.values()] };
}
export function progression(
  samples: Sample[],
  target: Pick<ExerciseSnapshot, 'max_reps' | 'min_sets' | 'per_side'>,
  stepKg?: number,
) {
  const eligible = samples.filter((s) => closed(s.session) && effective(s));
  const latest = eligible.slice().sort((a, b) => b.session.startedAt.localeCompare(a.session.startedAt))[0];
  if (!latest?.row.convention || (latest.row.convention === 'machine' && !latest.row.equipment.trim())) return '';
  const valid = samples.filter(
    (s) =>
      closed(s.session) &&
      effective(s) &&
      s.row.grams &&
      !s.row.drops.length &&
      !s.row.pauses?.length &&
      !s.row.amrap &&
      s.entry.min_seconds === null,
  );
  if (!target.max_reps || !valid.length || new Set(valid.map(variant)).size !== 1) return '';
  const groups = [...groupBy(valid, (s) => s.session.id).values()].sort((a, b) =>
    b[0].session.startedAt.localeCompare(a[0].session.startedAt),
  );
  const last = groups[0],
    base = last[0].row.grams!;
  if (
    last[0].session.id !== latest.session.id ||
    last.length !== eligible.filter((s) => s.session.id === latest.session.id).length
  )
    return '';
  if (last.length < target.min_sets || last.some((s) => s.row.grams !== base)) return '';
  const recent = groups.slice(0, 3);
  const means = recent.map((g) => g.reduce((n, s) => n + (s.row.amount ?? 0), 0) / g.length);
  if (
    recent.length === 3 &&
    recent.every((g) => g.length === last.length && g.every((s) => s.row.grams === base)) &&
    means[0] < means[1] &&
    means[1] < means[2]
  )
    return 'Revisa carga, descanso o recuperación. Las repeticiones han bajado en dos sesiones consecutivas con la misma carga.';
  if (
    last.some(
      (s) => (s.row.amount ?? 0) < target.max_reps! || s.row.failure || (s.row.rir !== null && s.row.rir < 2),
    )
  )
    return 'Mantén la carga. Busca el máximo del rango en todas las series con margen de esfuerzo.';
  const grams = Math.round((stepKg ?? 0) * 1000),
    inc = grams > 0 ? Math.ceil((base * 0.02) / grams) * grams : 0;
  return (
    'Todas las series alcanzaron el máximo previsto. Valora ' +
    (inc > 0 && inc <= base * 0.05
      ? 'subir a ' + (base + inc) / 1000 + ' kg'
      : 'un incremento disponible del 2–5 %') +
    ' si mantienes la técnica y el margen de esfuerzo.'
  );
}
export function progressionForSide(selected: Sample[], all:Sample[], target: Pick<ExerciseSnapshot,'max_reps'|'min_sets'|'per_side'>, increment?:number){
  const latest=selected.at(-1);
  const advice=progression(selected,target,increment);
  if(!latest || !target.per_side || !advice.startsWith('Todas'))return advice;
  const opposite=latest.row.side==='izquierdo'?'derecho':'izquierdo';
  const peerKey=variant({...latest,row:{...latest.row,side:opposite}});
  const peer=all.filter(s=>variant(s)===peerKey);
  if(peer.at(-1)?.session.id!==latest.session.id || !progression(peer,target,increment).startsWith('Todas'))
    return 'Mantén la carga hasta completar el objetivo con ambos lados en la misma sesión.';
  return advice;
}
