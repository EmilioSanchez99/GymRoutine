import { describe, it, expect } from 'vitest';
import { mixedWeek, newProgram, newDay, newTarget, orderedProgram, duplicateProgram, validateProgram } from './program';
import { privateExercise } from './program-repository';

describe('plantillas de entrenamiento', () => {
  it('conserva la asignación heredada al duplicar sin habilitar la semana mixta', () => {
    const { program, owner } = example();
    expect(mixedWeek([{activity:'gym'},{activity:'rest'}])).toBe(false);
    program.week.push({id:crypto.randomUUID(),day_id:null,weekday:2,position:1,activity:'climbing',user_id:owner,detail:'Técnica'});
    const copy = duplicateProgram(program);
    expect(mixedWeek(copy.week)).toBe(true);
    expect(copy.week[0]).toMatchObject({activity:'climbing',day_id:null,detail:'Técnica',weekday:2});
    expect(copy.week[0].id).not.toBe(program.week[0].id);
  });
  function example() {
    const owner = crypto.randomUUID(),
      program = newProgram(),
      day = newDay(owner, program);
    const exercise = privateExercise('Plancha', 'Core', '', 'Suelo', 'seconds', '', 'bodyweight');
    program.name = 'Fuerza';
    day.name = 'A';
    day.entries.push(newTarget(day, exercise));
    program.days.push(day);
    return { owner, program, day, exercise, ids: new Set([exercise.id]) };
  }
  it('admite semana vacía, segundos y objetivos de carga separados', () => {
    const { program, day, owner, ids } = example();
    expect(() => validateProgram(program, owner, ids)).not.toThrow();
    expect(day.entries[0]).toMatchObject({ min_seconds: 30, min_reps: null, targetGrams: null });
    day.entries[0].min_reps = 8;
    expect(() => validateProgram(program, owner, ids)).toThrow();
  });
  it('duplica referencias privadas y conserva el ejercicio común y todas sus asignaciones', () => {
    const { program, day, exercise, owner, ids } = example();
    for (const weekday of [1, 4])
      program.week.push({
        id: crypto.randomUUID(),
        day_id: day.id,
        weekday,
        position: 1,
        activity: 'gym',
        user_id: owner,
        detail: '',
      });
    const copy = duplicateProgram(program);
    expect(() => validateProgram(copy, owner, ids)).not.toThrow();
    expect(copy.days[0].id).not.toBe(day.id);
    expect(copy.days[0].entries[0].exercise_id).toBe(exercise.id);
    expect(copy.days[0].entries[0].id).not.toBe(day.entries[0].id);
    expect(copy.week.map((s) => s.day_id)).toEqual([copy.days[0].id, copy.days[0].id]);
    expect(orderedProgram(copy).days[0].entries[0].position).toBe(1);
  });
  it('rechaza referencias ajenas y objetivos inválidos', () => {
    const { program, day, owner, ids } = example();
    day.entries[0].dropCount = -1;
    expect(() => validateProgram(program, owner, ids)).toThrow();
    day.entries[0].dropCount = 1;
    expect(() => validateProgram(program, owner, new Set())).toThrow();
    expect(() => validateProgram(program, crypto.randomUUID(), ids)).toThrow();
  });
});
