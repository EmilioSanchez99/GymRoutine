// Según la descripción de cada ejercicio en el catálogo. Primer grupo como
// principal y los siguientes como secundarios; no se asignan porcentajes.
const roles: Record<string, string[]> = {
  '101': ['Pectoral', 'Tríceps', 'Hombros'],
  '102': ['Cuádriceps', 'Glúteos'],
  '103': ['Pectoral', 'Tríceps', 'Hombros'],
  '104': ['Hombros'],
  '105': ['Cuádriceps'],
  '106': ['Hombros'],
  '107': ['Tríceps'],
  '201': ['Cuádriceps', 'Glúteos'],
  '202': ['Isquiotibiales', 'Glúteos', 'Erectores espinales'],
  '203': ['Isquiotibiales'],
  '204': ['Glúteos'],
  '205': ['Gemelos', 'Sóleo'],
  '206': ['Abdominales'],
  '207': ['Oblicuos'],
  '301': ['Pectoral', 'Tríceps'],
  '302': ['Romboides', 'Dorsal', 'Trapecio', 'Bíceps'],
  '303': ['Hombros'],
  '304': ['Hombros', 'Romboides', 'Trapecio'],
  '305': ['Hombros', 'Tríceps'],
  '306': ['Tríceps'],
  '307': ['Bíceps', 'Braquial'],
  '308': ['Manguito rotador'],
  '309': ['Abdominales', 'Flexores de cadera'],
};
export function muscleGroups(exerciseId: string, details?: {
  primary_muscles?: string[]; secondary_muscles?: string[];
} | null) {
  if (details?.primary_muscles) {
    const labels: Record<string, string> = {
      pectorales: 'Pectoral', deltoides: 'Hombros', dorsales: 'Dorsal', trapecios: 'Trapecio',
    };
    return [...details.primary_muscles, ...(details.secondary_muscles ?? [])]
      .map(muscle => labels[muscle] ?? muscle.charAt(0).toUpperCase() + muscle.slice(1));
  }
  const guideId = exerciseId.replace(/^00000000-0000-4000-8000-000000000/, '');
  return roles[guideId] ?? [];
}
