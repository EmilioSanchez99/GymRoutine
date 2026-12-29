export const sections = [
  { path: 'inicio', title: 'Inicio', icon: 'home-outline' },
  { path: 'entrenamientos', title: 'Entrenamientos', icon: 'barbell-outline' },
  { path: 'calendario', title: 'Calendario', icon: 'calendar-outline' },
  { path: 'progreso', title: 'Progreso', icon: 'trending-up-outline' },
  { path: 'perfil', title: 'Perfil', icon: 'person-outline' },
] as const;

export const destinations = [
  { path: 'inicio', label: 'Hoy', glyph: 'M3 10 12 3l9 7v11h-6v-8H9v8H3Z' },
  { path: 'entrenamientos', label: 'Plan', glyph: 'M5 3h14v18H5z M8 7h8M8 11h8M8 15h4' },
  { path: 'calendario', label: 'Diario', glyph: 'M3 5h18v16H3z M7 3v4m10-4v4M3 10h18M7 14h2m4 0h3m-9 3h2' },
  { path: 'progreso', label: 'Evolución', glyph: 'M3 20h18M3 16l6-7 4 4 7-9' },
] as const;
