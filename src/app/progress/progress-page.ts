import { RoutineStore } from '../workouts/routine-store';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProgressStore } from './progress-store';
import { ProgressChart } from './progress-chart';
import {
  closed,
  effective,
  groupBy,
  measures,
  periods,
  progressionForSide,
  records,
  variant,
  variantLabel,
} from './statistics';
import { muscleGroups } from './muscles';

@Component({
  selector: 'app-progress',
  imports: [ProgressChart],
  template: ` @if (routineError()) {
      <p role="alert">{{ routineError() }}</p>
    }
    @if (store.error()) {
      <p role="alert">No se pudo leer el historial de este dispositivo.</p>
    } @else if (data(); as d) {
      <div class="filters">
        <label
          >Periodo<select #period (change)="days.set(+period.value)">
            @for (p of ranges; track p[0]) {
              <option [value]="p[0]" [selected]="days() === p[0]">{{ p[1] }}</option>
            }
          </select></label
        ><label
          >Ejercicio<select #exercise (change)="choose(exercise.value)">
            <option value="">Todos los ejercicios</option>
            @for (e of d.catalog; track e.id) {
              <option [value]="e.id" [selected]="id() === e.id">{{ e.name }}</option>
            }
          </select></label
        >
      </div>
      @if (id() && variants().length) {
        <label
          >Equipo y lado<select #v (change)="selection.set(v.value)">
            @for (pair of variants(); track pair[0]) {
              <option [value]="pair[0]" [selected]="pair[0] === key()">{{ label(pair[1][0]) }}</option>
            }
          </select></label
        >
      }
      <section class="summary panel">
        <h2>{{ name() }}</h2>
        <div class="cards">
          <div>
            <strong>{{ sessions().length }}</strong
            >entrenamientos
          </div>
          <div>
            <strong>{{ rows().length }}</strong
            >series efectivas
          </div>
          <div>
            <strong>{{ reps() }}</strong
            >repeticiones
          </div>
          <div>
            <strong>{{ minutes() }}</strong
            >min totales
          </div>
          <div>
            <strong>{{ sessions().length ? round(minutes() / sessions().length) : '—' }}</strong
            >min por sesión
          </div>
          @if (volumes().length === 1) {
            <div>
              <strong>{{ volumes()[0][1] }}</strong
              >kg de volumen externo
            </div>
          }
        </div>
        @if (days()) {
          <p>
            {{ delta() >= 0 ? '+' : '' }}{{ delta() }} entrenamientos respecto a los {{ days() }} días
            anteriores.
          </p>
        }
      </section>
      @if (!sessions().length) {
        <p class="panel">Todavía no hay entrenamientos registrados para esta selección.</p>
      } @else {
        <app-progress-chart
          title="Frecuencia semanal"
          unit="sesiones"
          [labels]="weeks().labels"
          [values]="weeks().values"
        />
        <app-progress-chart
          title="Entrenamientos por mes"
          unit="sesiones"
          [labels]="months().labels"
          [values]="months().values"
        />
        @if (!id()) {
          <app-progress-chart
            title="Series efectivas por fecha"
            unit="series"
            type="line"
            [labels]="performance().labels"
            [values]="performance().values"
          />
          <app-progress-chart
            title="Volumen por ejercicio y equipo"
            unit="kg"
            [labels]="volumeLabels()"
            [values]="volumeValues()"
          />
          <app-progress-chart
            title="Series por músculo principal"
            unit="series"
            [labels]="muscles().map(muscleName)"
            [values]="muscles().map(mainSets)"
          />
          <details class="panel">
            <summary>Participación muscular</summary>
            @for (m of muscles(); track m.name) {
              <p>
                {{ m.name }} · {{ m.main }} principales · {{ m.secondary }} secundarias ·
                {{ m.sessions.size }} sesiones
              </p>
            }
          </details>
        } @else {
          @if (best(); as best) {
            <section class="panel">
              <h3>
                Mejor serie ·
                {{ best.unit === 'kg' ? 'volumen externo' : best.unit === 's' ? 'duración' : 'repeticiones' }}
              </h3>
              <p>
                {{ best.s.session.localDate }} ·
                {{ best.s.row.grams !== null ? best.s.row.grams! / 1000 + ' kg × ' : ''
                }}{{ best.s.row.amount }} {{ best.s.entry.min_seconds ? 's' : 'reps' }} ·
                {{ round(best.value) }} {{ best.unit }} en total
              </p>
            </section>
          }
          @for (series of trends(); track series.title) {
            <app-progress-chart
              [type]="series.type"
              [title]="series.title"
              [unit]="series.unit"
              [labels]="series.labels"
              [values]="series.values"
            />
          }
          <label
            >Escalón disponible en este equipo (kg)<input
              #increment
              type="number"
              min="0.001"
              step="any"
              (input)="step.set(increment.valueAsNumber)"
          /></label>
          @if (id() && performanceDelta(); as change) {
            <p>{{ change }}</p>
          }
          @if (advice()) {
            <p class="panel">{{ advice() }}</p>
          }
          <details class="panel">
            <summary>Historial cronológico de series</summary>
            @for (s of rows(); track s.row.id) {
              <p>
                {{ s.session.localDate }} ·
                {{ s.row.grams === null ? 'Sin carga externa' : s.row.grams / 1000 + ' kg' }} ×
                {{ s.row.amount }} {{ s.entry.min_seconds ? 's' : 'reps' }}
              </p>
            }
          </details>
        }
        <details class="panel">
          <summary>Récords personales</summary>
          @for (r of prs(); track $index) {
            <p>
              <b>{{ r.label }} · {{ round(r.value) }} {{ r.unit }}</b
              ><br />{{ label(r.sample) }} · {{ r.sample.session.localDate }} ·
              {{ r.sample.row.grams === null ? 'Sin carga' : r.sample.row.grams / 1000 + ' kg' }} ×
              {{ r.sample.row.amount }}
              @if (r.previous !== null) {
                · Anterior {{ round(r.previous) }} · +{{ round(r.value - r.previous) }}
              }
            </p>
          } @empty {
            <p>Sin récords en el periodo.</p>
          }
        </details>
      }
    } @else {
      <p role="status">Leyendo el historial local…</p>
    }`,
  styles: `
    :host {
      display: grid;
      gap: 1rem;
    }
    .filters,
    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
      gap: 1rem;
    }
    label {
      display: grid;
      gap: 0.4rem;
    }
    select,
    input {
      max-width: 100%;
      font: inherit;
    }
    .summary {
      border-top: 3px solid var(--ion-color-primary);
    }
    .cards {
      margin-top: 1rem;
    }
    .cards div {
      display: grid;
      color: var(--muted);
    }
    strong {
      font-size: 1.7rem;
      font-variant-numeric: tabular-nums;
      color: var(--ion-text-color);
    }
  `,
})
export class ProgressPage {
  private routine = inject(RoutineStore);
  protected routineError = this.routine.error;
  protected store = inject(ProgressStore);
  protected data = this.store.data;
  private router = inject(Router);
  private params = toSignal(inject(ActivatedRoute).queryParamMap);
  protected id = computed(() => this.params()?.get('ejercicio') ?? '');
  protected days = signal(30);
  protected ranges = [
    [7, 'Semana'],
    [30, 'Mes'],
    [90, 'Tres meses'],
    [180, 'Seis meses'],
    [365, 'Año'],
    [0, 'Todo el historial'],
  ] as const;
  protected selection = signal('');
  protected step = signal(NaN);
  protected label = variantLabel;
  protected round = (v: number) => Math.round(v * 100) / 100;
  protected choose(id: string) {
    this.selection.set('');
    this.step.set(NaN);
    void this.router.navigate([], { queryParams: { ejercicio: id || null } });
  }
  protected all = computed(
    () =>
      this.data()
        ?.samples.filter(
          (s) => closed(s.session) && effective(s) && (!this.id() || s.entry.exercise_id === this.id()),
        )
        .sort((a, b) => a.session.startedAt.localeCompare(b.session.startedAt)) ?? [],
  );
  protected variants = computed(() => [...groupBy(this.all(), variant)]);
  protected key = computed(() =>
    this.variants().some(([k]) => k === this.selection()) ? this.selection() : this.variants()[0]?.[0],
  );
  protected base = computed(() =>
    this.id() ? this.all().filter((s) => variant(s) === this.key()) : this.all(),
  );
  protected interval = computed(() => periods(this.days(), new Date()));
  protected rows = computed(() =>
    this.base().filter(
      (s) => s.session.localDate >= this.interval().start && s.session.localDate <= this.interval().end,
    ),
  );
  private eligible = computed(() => {
    const ids = new Set(this.base().map((s) => s.session.id));
    return this.data()?.sessions.filter((s) => closed(s) && (!this.id() || ids.has(s.id))) ?? [];
  });
  protected sessions = computed(() =>
    this.eligible().filter((s) => s.localDate >= this.interval().start && s.localDate <= this.interval().end),
  );
  protected delta = computed(
    () =>
      this.sessions().length -
      this.eligible().filter(
        (s) => s.localDate >= this.interval().previous && s.localDate < this.interval().start,
      ).length,
  );
  protected name = computed(
    () => this.data()?.catalog.find((e) => e.id === this.id())?.name ?? 'Tu entrenamiento',
  );
  protected reps = computed(() =>
    this.rows().reduce((n, s) => n + (s.entry.min_seconds === null ? measures(s).amount : 0), 0),
  );
  protected minutes = computed(() =>
    this.round(this.sessions().reduce((n, s) => n + (s.durationSeconds ?? 0), 0) / 60),
  );
  protected volumes = computed(() =>
    [
      ...groupBy(
        this.rows().filter((s) => measures(s).kg !== null),
        variant,
      ),
    ].map(
      ([, g]) => [variantLabel(g[0]), this.round(g.reduce((n, s) => n + (measures(s).kg ?? 0), 0))] as const,
    ),
  );
  protected volumeLabels = computed(() => this.volumes().map((v) => v[0]));
  protected volumeValues = computed(() => this.volumes().map((v) => v[1]));
  private buckets(month: boolean) {
    const grouped = groupBy(this.sessions(), (s) => {
      if (month) return s.localDate.slice(0, 7);
      const d = new Date(s.localDate + 'T12:00:00');
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      return [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, '0'),
        String(d.getDate()).padStart(2, '0'),
      ].join('-');
    });
    const labels = [...grouped.keys()].sort();
    return { labels, values: labels.map((k) => grouped.get(k)!.length) };
  }
  protected weeks = computed(() => this.buckets(false));
  protected months = computed(() => this.buckets(true));
  protected performance = computed(() => {
    const groups = groupBy(this.rows(), (s) => s.session.localDate);
    return { labels: [...groups.keys()], values: [...groups.values()].map((g) => g.length) };
  });
  protected prs = computed(() =>
    records(this.base()).best.filter((r) => r.sample.session.localDate >= this.interval().start),
  );
  protected best = computed(
    () =>
      this.rows()
        .map((s) => {
          const m = measures(s);
          return {
            s,
            value: m.kg ?? m.amount,
            unit: m.kg !== null ? 'kg' : s.entry.min_seconds !== null ? 's' : 'reps',
          };
        })
        .filter((r) => r.unit === 'kg' || this.volumes().length === 0)
        .sort((a, b) => b.value - a.value)[0],
  );
  protected trends = computed(() => {
    const groups = [...groupBy(this.rows(), (s) => s.session.id).values()];
    return ['Carga máxima', 'Trabajo total', 'Volumen por sesión'].map((title, i) => {
      const points = groups.flatMap((g) => {
        const valid = g.filter((s) =>
          i === 0 ? s.row.grams !== null : i === 2 ? measures(s).kg !== null : true,
        );
        return valid.length
          ? [
              {
                date: g[0].session.localDate,
                value: this.round(
                  i === 0
                    ? Math.max(...valid.map((s) => s.row.grams! / 1000))
                    : valid.reduce((n, s) => n + (i === 1 ? measures(s).amount : (measures(s).kg ?? 0)), 0),
                ),
              },
            ]
          : [];
      });
      return {
        title,
        unit: i === 1 ? (groups[0]?.[0].entry.min_seconds ? 's' : 'reps') : 'kg',
        type: i === 2 ? ('bar' as const) : ('line' as const),
        labels: points.map((p) => p.date),
        values: points.map((p) => p.value),
      };
    });
  });
  protected muscles = computed(() => {
    const m = new Map<string, { name: string; main: number; secondary: number; sessions: Set<string> }>();
    for (const e of this.data()?.catalog ?? [])
      for (const name of muscleGroups(e.id))
        m.set(name, { name, main: 0, secondary: 0, sessions: new Set() });
    for (const s of this.rows())
      muscleGroups(s.entry.exercise_id).forEach((name, i) => {
        const g = m.get(name)!;
        if (i) g.secondary++;
        else g.main++;
        g.sessions.add(s.session.id);
      });
    return [...m.values()].sort((a, b) => b.main - a.main);
  });
  protected muscleName = (m: { name: string }) => m.name;
  protected mainSets = (m: { main: number }) => m.main;
  protected performanceDelta = computed(() => {
    const groups = [...groupBy(this.rows(), (s) => s.session.id).values()];
    if (groups.length < 2) return '';
    const amounts = groups.slice(-2).map((g) => g.reduce((n, s) => n + measures(s).amount, 0));
    const diff = amounts[1] - amounts[0];
    return (
      'Última sesión frente a la anterior: ' +
      (diff >= 0 ? '+' : '') +
      diff +
      (groups[0][0].entry.min_seconds ? ' s' : ' reps')
    );
  });
  protected advice = computed(() => {
    const selected = this.base();
    const latest = selected.at(-1);
    const target = this.data()?.plan.find((e) => e.id === latest?.entry.plannedEntryId);
    if (!target || !latest) return '';
    return progressionForSide(selected, this.all(), target, this.step());
  });
}
