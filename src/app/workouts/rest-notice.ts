import { remaining, type RestClock } from './rest-clock';

export interface RestExercise { id: string; name: string; complete: boolean }

/** Sigue la serie del ejercicio actual; después el orden del snapshot activo. */
export function nextRestExercise(entries: RestExercise[], currentId: string): string {
  const index = entries.findIndex(entry => entry.id === currentId);
  if (index >= 0 && !entries[index].complete) return entries[index].name;
  const next = entries.slice(index + 1).find(entry => !entry.complete)
    ?? entries.slice(0, Math.max(0, index)).find(entry => !entry.complete);
  return next?.name ?? 'Puedes finalizar el entrenamiento';
}

export interface RestNotice { title: string; body: string; phase: 'running' | 'paused' | 'finished' }

/** No presenta una cifra estática como si fuera una cuenta atrás en directo. */
export function restNotice(clock: RestClock, next: string, now = Date.now()): RestNotice | undefined {
  const seconds = remaining(clock, now);
  const upcoming = `Siguiente: ${next}`;
  if (clock.until === null) {
    return { title: 'Descanso en pausa', body: `${seconds} s pendientes · ${upcoming}`, phase: 'paused' };
  }
  if (seconds === 0) {
    if (now - clock.until > 60000) return;
    return { title: 'Descanso terminado', body: upcoming, phase: 'finished' };
  }
  const end = new Date(clock.until).toLocaleTimeString('es-ES', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  });
  return { title: 'Descanso en curso', body: `Termina a las ${end} · ${upcoming}`, phase: 'running' };
}
