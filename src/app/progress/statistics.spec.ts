import { describe, it, expect } from 'vitest';
import {
  effective,
  estimatedMax,
  measures,
  periods,
  progression,
  progressionForSide,
  records,
  variant,
  type Sample,
} from './statistics';
import { muscleGroups } from './muscles';
function sample(amount = 10, grams = 50000, id = '1'): Sample {
  return {
    row: {
      id,
      grams,
      amount,
      completedAt: '2026-10-01',
      category: 'normal',
      convention: 'bar',
      equipment: 'barra',
      drops: [],
      rir: 2,
      side: '',
    },
    session: { id, startedAt: id, localDate: '2026-10-01', status: 'completed' },
    entry: { exercise_id: '101', min_seconds: null },
  } as unknown as Sample;
}
const target = { max_reps: 12, min_sets: 3, per_side: '' };
describe('estadísticas por variante', () => {
  it('suma tramos sin duplicar la superserie ni el lado', () => {
    const s = sample();
    s.row.partner = 'otro';
    s.row.side = 'derecho';
    s.row.pauses = [{ seconds: 15, amount: 3 }];
    expect(measures(s)).toEqual({ amount: 13, kg: 650 });
    s.row.convention = 'per_dumbbell';
    s.row.dumbbells = 2;
    expect(measures(s).kg).toBe(1300);
  });
  it('respeta segundos, RIR, rangos y ausencias', () => {
    const s = sample();
    expect(estimatedMax(s)).toBeCloseTo(66.667);
    s.entry.min_seconds = 30;
    expect(measures(s).kg).toBeNull();
    expect(estimatedMax(s)).toBeNull();
    s.row.completedAt = null;
    expect(effective(s)).toBe(false);
    s.row.completedAt = 'now';
    s.row.category = 'calentamiento';
    expect(effective(s)).toBe(false);
    const high = sample(15);
    expect(estimatedMax(high)).toBeNull();
  });
  it('reconstruye récords tras borrar y separa variantes', () => {
    const a = sample(8),
      b = sample(8, 52500, '2');
    expect(records([a, b]).best.find((h) => h.label === 'Carga')?.previous).toBe(50);
    expect(records([a]).best.find((h) => h.label === 'Carga')?.value).toBe(50);
    b.row.convention = 'machine';
    expect(variant(a)).not.toBe(variant(b));
  });
  it('aplica progresión doble sin inventar escalones', () => {
    const rows = [sample(12), sample(12), sample(12)];
    expect(progression(rows, target, 2.5)).toContain('52.5 kg');
    expect(progression(rows, target)).toContain('2–5 %');
    rows[1].row.rir = 0;
    expect(progression(rows, target)).toContain('Mantén');
    expect(progression(rows.slice(0, 1), target)).toBe('');
  });
  it('detecta caída persistente y excluye trabajo adicional', () => {
    expect(
      progression([sample(12, 50000, '1'), sample(10, 50000, '2'), sample(8, 50000, '3')], {
        ...target,
        min_sets: 1,
      }),
    ).toContain('Revisa');
    const s = sample(12);
    s.row.pauses = [{ seconds: 10, amount: 3 }];
    expect(progression([s], { ...target, min_sets: 1 })).toBe('');
  });
  it('usa fechas locales y grupos primarios/secundarios documentados', () => {
    expect(periods(7, new Date(2026, 0, 3, 1)).start).toBe('2025-12-28');
    expect(muscleGroups('101')).toEqual(['Pectoral', 'Tríceps', 'Hombros']);
    expect(muscleGroups('aaaaaaaa-0000-4000-8000-000000000101')).toEqual([]);
    expect(muscleGroups('aaaaaaaa-0000-4000-8000-000000000101', {
      primary_muscles: ['aductores'], secondary_muscles: [],
    })).toEqual(['Aductores']);
  });
});

it('requiere ambos lados y conserva las variantes de máquina',()=>{
  const left=sample(12),right=sample(12);
  left.row.side='izquierdo';right.row.side='derecho';
  const plan={...target,min_sets:1,per_side:'lado'};
  expect(progressionForSide([left],[left],plan,2.5)).toContain('ambos lados');
  expect(progressionForSide([left],[left,right],plan,2.5)).toContain('52.5 kg');
  right.row.convention='machine';right.row.equipment='';
  expect(progression([right],plan,2.5)).toBe('');
});
it('recupera la marca anterior al retirar la sesión con el récord',()=>{
  const previous=sample(8,45000,'1'),latest=sample(8,60000,'2');
  const best=(rows:typeof previous[])=>records(rows).best.find(r=>r.label==='Carga')?.sample;
  expect(best([previous,latest])).toBe(latest);
  expect(best([previous])).toBe(previous);
  expect(best([])).toBeUndefined();
});
it('recalcula tras editar la carga y distingue lastre ausente de cero',()=>{
  const a=sample(8),b=sample(9,52500,'2');b.row.grams=25000;
  expect(records([a,b]).best.find(r=>r.label==='Carga')?.sample).toBe(a);
  b.row.convention='bodyweight';b.row.grams=null;
  expect(measures(b)).toEqual({amount:9,kg:null});
  b.row.grams=0;expect(measures(b)).toEqual({amount:9,kg:0});
  b.session.status='cancelled';expect(records([b]).best).toHaveLength(0);
});

it('conserva segundos sin crear ni desplazar récords con convención desconocida', () => {
  function timed(id: string, seconds: number, known = true) {
    const s = sample(seconds, 0, id);
    s.entry.min_seconds = 20;
    s.row.convention = known ? 'bodyweight' : '';
    s.row.grams = null;
    return s;
  }
  const unknown = timed('1', 45, false);
  const a = timed('2', 30), b = timed('3', 30), c = timed('4', 90, false), d = timed('5', 40);
  const snapshot = structuredClone([unknown, a, b, c, d]);
  expect([unknown].filter(effective)).toHaveLength(1);
  expect(measures(unknown)).toEqual({amount:45,kg:null});
  expect.soft(records([unknown])).toEqual({hits:[],best:[]});
  const result = records([d,c,b,a,unknown]);
  expect(result.hits.map(h=>[h.label,h.value,h.previous,h.sample.session.id]))
    .toEqual([['Duración',30,null,'2'],['Duración',40,30,'5']]);
  expect(result.best).toEqual([result.hits[1]]);
  expect(records([a,b,c]).best[0].value).toBe(30);
  expect([unknown,a,b,c,d]).toEqual(snapshot);
});
