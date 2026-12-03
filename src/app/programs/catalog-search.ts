import type { Exercise } from '../workouts/account-database';

function normalize(text: string) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('es');
}

export function matchesExercise(exercise: Exercise, search: string, group = '', equipment = '') {
  const details = exercise.catalog_details;
  if (group && details?.muscle_group !== group) return false;
  if (equipment && details?.equipment !== equipment) return false;
  const names = [exercise.name, details?.english_name, ...(details?.aliases ?? [])];
  return normalize(names.join(' ')).includes(normalize(search.trim()));
}
