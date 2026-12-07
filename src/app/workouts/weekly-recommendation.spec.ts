import { describe, expect, it } from 'vitest';
import { localDateKey, recommendDay } from './weekly-recommendation';

const days = [{ id: 'pull' }, { id: 'push' }, { id: 'legs' }];
const week = [
  { weekday: 1, activity: 'gym', day_id: 'pull' },
  { weekday: 3, activity: 'gym', day_id: 'push' },
  { weekday: 6, activity: 'gym', day_id: 'legs' },
];
const monday = new Date(2026, 11, 7, 14);
const prior = { dayId: 'pull', localDate: '2026-12-05', status: 'completed' };

describe('recomendación por planificación semanal', () => {
  it('prioriza el Pull del lunes aunque la secuencia sugiera Empuje', () => {
    expect(recommendDay(days, week, [prior], monday)).toMatchObject({ day: days[0], kind: 'today' });
  });
  it('respeta una reasignación personalizada de los días', () => {
    const edited = week.map(slot => ({ ...slot, weekday: slot.weekday === 1 ? 3 : slot.weekday === 3 ? 1 : 6 }));
    expect(recommendDay(days, edited, [], monday)?.day.id).toBe('push');
  });
  it('muestra la siguiente fecha en un día sin gimnasio', () => {
    const result = recommendDay(days, week, [], new Date(2026, 11, 8, 14));
    expect(result).toMatchObject({ day: days[1], kind: 'scheduled' });
    if (result && result.kind !== 'sequence') expect(localDateKey(result.date)).toBe('2026-12-09');
  });
  it('no repite un entrenamiento completado hoy', () => {
    const completed = { ...prior, localDate: '2026-12-07' };
    expect(recommendDay(days, week, [completed], monday)).toMatchObject({ day: days[1], kind: 'scheduled' });
  });
  it('permite completar una sesión incompleta o cancelada del día', () => {
    for (const status of ['incomplete', 'cancelled']) {
      expect(recommendDay(days, week, [{ ...prior, status, localDate: '2026-12-07' }], monday)?.day.id).toBe('pull');
    }
  });
  it('salta a la siguiente semana cuando corresponda', () => {
    const result = recommendDay(days, week, [], new Date(2026, 11, 13, 23));
    expect(result).toMatchObject({ day: days[0], kind: 'scheduled' });
    if (result && result.kind !== 'sequence') expect(localDateKey(result.date)).toBe('2026-12-14');
  });
  it('permite dos entrenamientos programados el mismo día', () => {
    const plan = [...week, { weekday: 1, activity: 'gym', day_id: 'push' }];
    expect(recommendDay(days, plan, [{ ...prior, localDate: '2026-12-07' }], monday)?.day.id).toBe('push');
  });
  it('conserva la secuencia sin planificación válida', () => {
    expect(recommendDay(days, [], [prior], monday)).toEqual({ day: days[1], kind: 'sequence' });
    expect(recommendDay(days, [], [], monday)?.day.id).toBe('pull');
    expect(recommendDay([], week, [], monday)).toBeUndefined();
  });
});
