interface Day { id: string }
interface Slot { weekday: number; activity: string; day_id: string | null }
interface Session { dayId: string | null; localDate: string; status: string }

export type Recommendation<T> =
  | { day: T; date: Date; kind: 'today' | 'scheduled' }
  | { day: T; kind: 'sequence' };

export function localDateKey(date: Date): string {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')].join('-');
}

// La semana personal usa lunes=1 y domingo=7. Las fechas son locales.
export function recommendDay<T extends Day>(
  days: readonly T[], week: readonly Slot[], performed: readonly Session[], today: Date,
): Recommendation<T> | undefined {
  if (!days.length) return undefined;
  const gym = week.filter(slot => slot.activity === 'gym' && slot.weekday >= 1 &&
    slot.weekday <= 7 && days.some(day => day.id === slot.day_id));
  if (gym.length) {
    const completedToday = new Set(performed.filter(session => session.status === 'completed' &&
      session.localDate === localDateKey(today)).map(session => session.dayId));
    for (let offset = 0; offset <= 7; offset++) {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, 12);
      const weekday = date.getDay() || 7;
      const day = days.find(candidate => gym.some(slot => slot.weekday === weekday &&
        slot.day_id === candidate.id) && (offset !== 0 || !completedToday.has(candidate.id)));
      if (day) return { day, date, kind: offset === 0 ? 'today' : 'scheduled' };
    }
  }
  // Sin asignaciones válidas se conserva la secuencia del historial.
  const last = performed.find(session => days.some(day => day.id === session.dayId));
  const position = days.findIndex(day => day.id === last?.dayId);
  return { day: days[(position + 1) % days.length], kind: 'sequence' };
}
