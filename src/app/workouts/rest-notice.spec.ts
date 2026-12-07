import { expect, it } from 'vitest';
import { nextRestExercise, restNotice } from './rest-notice';
import { adjustClock, type RestClock } from './rest-clock';

const exercises = [
  { id: 'a', name: 'Remo', complete: false },
  { id: 'b', name: 'Jalón', complete: false },
  { id: 'c', name: 'Curl', complete: true },
];
const clock: RestClock = { session: 's', setId: 'x', initial: 90, seconds: 90, until: 91000 };

it('repite el ejercicio actual mientras falten series objetivo', () => {
  expect(nextRestExercise(exercises, 'a')).toBe('Remo');
});
it('avanza al siguiente pendiente y vuelve a los anteriores si es necesario', () => {
  expect(nextRestExercise([{ ...exercises[0], complete: true }, ...exercises.slice(1)], 'a')).toBe('Jalón');
  expect(nextRestExercise(exercises, 'c')).toBe('Remo');
  expect(nextRestExercise(exercises.map(x => ({ ...x, complete: true })), 'c')).toBe('Puedes finalizar el entrenamiento');
});
it('muestra la hora de fin, recalcula tras bloqueo y omite descansos antiguos', () => {
  expect(restNotice(clock, 'Remo', 1000)?.body).toContain('Termina a las');
  expect(restNotice(clock, 'Remo', 91000)?.body).toBe('Siguiente: Remo');
  expect(restNotice(clock, 'Remo', 151001)).toBeUndefined();
});
it('respeta pausa, ajuste y reanudación', () => {
  const paused = adjustClock(clock, 'pause', 0, 61000)!;
  expect(restNotice(paused, 'Remo', 120000)?.body).toContain('30 s pendientes');
  const extended = adjustClock(paused, 'adjust', 15, 120000)!;
  expect(restNotice(extended, 'Remo', 120000)?.body).toContain('45 s pendientes');
  expect(restNotice(adjustClock(extended, 'resume', 0, 120000)!, 'Remo', 120000)?.phase).toBe('running');
});
