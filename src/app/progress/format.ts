const decimal = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1, useGrouping: true });
export const number = (value: number) => decimal.format(value);
export function formatLabel(label: string) {
  return label.replace(/\b(\d{4})-(\d{2})(?:-(\d{2}))?\b/g, (_, y, m, d) =>
    new Date(+y, +m - 1, d ? +d : 1).toLocaleDateString('es-ES', {
      day: d ? 'numeric' : undefined,
      month: 'short',
      year: 'numeric',
    }),
  );
}
