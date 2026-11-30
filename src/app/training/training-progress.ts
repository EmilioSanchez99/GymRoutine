import { Component, computed, inject, input } from "@angular/core";
import { RouterLink } from "@angular/router";
import { periods, closed } from "../progress/statistics";
import { localDay } from "../workouts/month-plan";
import { TrainingIndex, displayDate, num, weekRange } from "./training-index";
import { intensities } from "./training-data";

@Component({
  selector: "app-training-progress",
  imports: [RouterLink],
  styleUrl: "./training.scss",
  template: `
    <div class="metrics">
      @for (m of metrics(); track m[0]) {
        <article>
          <small>{{ m[0] }}</small
          ><strong>{{ m[1] }}</strong>
          @if (m[2]) {
            <small>{{ m[2] }}</small>
          }
        </article>
      }
    </div>
    <section>
      <h2>Actividad</h2>
      <article>
        <h3>Tiempo de entrenamiento</h3>
        <small>
          @if (scope() === "Resumen") {
            ● Gimnasio　
          }
          <span class="symbol">△</span> Escalada · minutos</small
        >
        @if (buckets().length) {
          <div class="plot" aria-hidden="true">
            @for (b of buckets(); track b.key) {
              <div class="column">
                <div>
                  @if (scope() === "Resumen") {
                    <i [style.height.%]="(100 * b.gym) / max()"></i>
                  }
                  <i
                    class="climb-bar"
                    [style.height.%]="(100 * b.climb) / max()"
                  ></i>
                </div>
              </div>
            }
          </div>
          <div class="between">
            <small>{{ buckets()[0].label }}</small>
            @if (buckets().length > 1) {
              <small>{{ buckets().at(-1)?.label }}</small>
            }
          </div>
        } @else {
          <p>Sin actividad registrada en este periodo.</p>
        }
        @if (buckets().length) {
          <details>
            <summary>Consultar minutos</summary>
            @for (b of buckets(); track b.key) {
              <p>
                {{ b.label }} ·
                @if (scope() === "Resumen") {
                  Gimnasio {{ num(b.gym) }} ·
                }
                Escalada {{ num(b.climb) }}
              </p>
            }
          </details>
        }
      </article>
    </section>
    <article>
      <h2>Intensidad de escalada</h2>
      @for (l of distribution(); track l.name) {
        <p>{{ l.name }} · {{ l.count }} sesiones</p>
        <progress
          [attr.aria-label]="l.name"
          [max]="climbs().length || 1"
          [value]="l.count"
        ></progress>
      }
    </article>
    @if (scope() === "Resumen") {
      <a class="tile" routerLink="/perfil" [queryParams]="{ modulo: 'cuerpo' }"
        >Composición corporal ›</a
      >
    } @else {
      <section>
        <h2>Historial de escalada</h2>
        @for (r of climbs(); track r.id) {
          <a
            class="tile"
            routerLink="/entrenamientos"
            [queryParams]="{ modulo: 'detalle', registro: r.id }"
            >{{ dateLabel(r.data.date) }} · {{ r.data.mode }} ·
            {{ r.data.minutes }} min ›</a
          >
        } @empty {
          <p>Sin sesiones en este periodo.</p>
        }
      </section>
    }
  `,
})
export class TrainingProgress {
  readonly index = inject(TrainingIndex);
  readonly days = input.required<number>();
  readonly scope = input.required<string>();
  readonly dateLabel = displayDate;
  readonly num = num;
  readonly range = computed(() => {
    const range = periods(this.days(), new Date());
    return this.days() === 7 ? { ...range, start: weekRange()[0] } : range;
  });
  private inRange(date: string) {
    const { start, end } = this.range();
    return date >= start && date <= end;
  }
  readonly climbs = computed(() =>
    this.index.climbs().filter((r) => this.inRange(r.data.date)),
  );
  readonly gyms = computed(() =>
    (this.index.store.view()?.history ?? []).filter(
      (s) => closed(s) && this.inRange(s.localDate),
    ),
  );
  readonly metrics = computed(() => {
    const climbs = this.climbs(),
      gyms = this.gyms(),
      cm = climbs.reduce((a, r) => a + r.data.minutes, 0),
      gm = gyms.reduce((a, r) => a + (r.durationSeconds ?? 0) / 60, 0);
    if (this.scope() === "Escalada") {
      const scores = climbs.flatMap((r) =>
        r.data.rpe === null ? [] : [r.data.rpe],
      );
      return [
        ["Sesiones", climbs.length],
        ["Tiempo escalando", num(cm) + " min"],
        [
          "RPE medio",
          scores.length
            ? num(scores.reduce((a, b) => a + b, 0) / scores.length)
            : "Sin datos",
        ],
      ];
    }
    const dates = new Set([
        ...climbs.map((r) => r.data.date),
        ...gyms.map((r) => r.localDate),
      ]),
      { start, end } = this.range(),
      first = start || [...dates].sort()[0];
    const inactive = first
      ? Math.round((Date.parse(end) - Date.parse(first)) / 86400000) +
        1 -
        dates.size
      : null;
    return [
      ["Gimnasio", gyms.length + (gyms.length===1?" sesión":" sesiones"), num(gm) + " min"],
      ["Escalada", climbs.length + (climbs.length===1?" sesión":" sesiones"), num(cm) + " min"],
      ["Tiempo total", num(gm + cm) + " min"],
      ["Días sin actividad registrada", inactive ?? "—"],
    ];
  });
  readonly distribution = computed(() =>
    intensities.map((name) => ({
      name,
      count: this.climbs().filter((r) => r.data.intensity === name).length,
    })),
  );
  readonly buckets = computed(() => {
    const days = this.days(),
      groups = new Map<
        string,
        { key: string; label: string; gym: number; climb: number }
      >();
    const add = (date: string, kind: "gym" | "climb", minutes: number) => {
      const d = new Date(date + "T12:00:00");
      if (days > 7 && days <= 90)
        d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      const month = days === 0 || days > 90;
      if (month) d.setDate(1);
      const key = localDay(d),
        label = d.toLocaleDateString(
          "es-ES",
          month
            ? { month: "short", year: "numeric" }
            : { day: "numeric", month: "short" },
        );
      const b = groups.get(key) ?? { key, label, gym: 0, climb: 0 };
      b[kind] += minutes;
      groups.set(key, b);
    };
    if (this.scope() === "Resumen")
      this.gyms().forEach((s) =>
        add(s.localDate, "gym", (s.durationSeconds ?? 0) / 60),
      );
    this.climbs().forEach((r) => add(r.data.date, "climb", r.data.minutes));
    if(groups.size && days){
      const range=this.range(),day=new Date(range.start+"T12:00:00");
      while(localDay(day)<=range.end){add(localDay(day),"climb",0);day.setDate(day.getDate()+1);}
    }
    return [...groups.values()].sort((a, b) => a.key.localeCompare(b.key));
  });
  readonly max = computed(() =>
    Math.max(1, ...this.buckets().map((b) => Math.max(b.gym, b.climb))),
  );
}
