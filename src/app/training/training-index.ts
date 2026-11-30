import { computed, inject, Injectable } from "@angular/core";
import { RoutineStore } from "../workouts/routine-store";
import { localDay } from "../workouts/month-plan";
import { type TrainingRow, type TrainingData } from "./training-data";
export type TypedRow<K extends TrainingData["kind"]> = TrainingRow & {
  data: Extract<TrainingData, { kind: K }>;
};
export function ofKind<K extends TrainingData["kind"]>(
  rows: TrainingRow[],
  kind: K,
) {
  return rows.filter((r): r is TypedRow<K> => r.data.kind === kind);
}
export function weekRange(now = new Date()) {
  const start = new Date(now);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return [localDay(start), localDay(end)];
}
export const displayDate = (date: string) =>
  new Date(date + "T12:00:00").toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
export const num = (value: number) =>
  value.toLocaleString("es-ES", { maximumFractionDigits: 1 });
@Injectable({ providedIn: "root" })
export class TrainingIndex {
  readonly store = inject(RoutineStore);
  readonly rows = computed(() =>
    (this.store.view()?.training ?? []).slice().sort((a, b) => {
      const date = (r: TrainingRow) =>
        r.data.kind === "module" ? "" : r.data.date;
      return (
        date(b).localeCompare(date(a)) ||
        (b.data.kind==="climb"&&a.data.kind==="climb"?b.data.time.localeCompare(a.data.time):0) ||
        b.updated.localeCompare(a.updated) ||
        b.id.localeCompare(a.id)
      );
    }),
  );
  readonly climbs = computed(() => ofKind(this.rows(), "climb"));
  readonly recoveries = computed(() => ofKind(this.rows(), "recovery"));
  readonly bodies = computed(() => ofKind(this.rows(), "body"));
  readonly weekly = computed(() => {
    const [a, b] = weekRange();
    return this.climbs().filter((r) => r.data.date >= a && r.data.date <= b);
  });
  readonly minutes = computed(() =>
    this.weekly().reduce((n, r) => n + r.data.minutes, 0),
  );
  readonly unit = computed(() =>
    this.store.view()?.weightUnit === "lb" ? "lb" : "kg",
  );
  displayWeight(kg: number) {
    return this.unit() === "lb" ? kg * 2.20462262185 : kg;
  }
}
