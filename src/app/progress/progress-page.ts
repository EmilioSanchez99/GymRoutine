import { SessionDetail } from '../workouts/session-detail';
import { number, formatLabel } from './format';
import { localDay } from '../workouts/month-plan';

import { Notice } from '../ui/atelier/primitives';
import { RoutineStore } from '../workouts/routine-store';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProgressStore } from './progress-store';
import { ProgressChart } from './progress-chart';
import {
  closed,
  effective,
  estimatedMax,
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
  imports: [RouterLink,ProgressChart, SessionDetail,Notice],
  templateUrl: './progress-page.html',
  styleUrl: './progress-page.scss',
})
export class ProgressPage {

  private routine = inject(RoutineStore);
  protected enabled=this.routine.moduleEnabled;
  protected tab = signal('Resumen');
  protected focusExercise = signal('');
  protected search = signal('');
  protected findExercises = computed(() => {
    const normalize = (v:string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const list = new Map(this.data()?.catalog.map(e=>[e.id,e.name]));
    for (const s of this.all()) if(!list.has(s.entry.exercise_id)) list.set(s.entry.exercise_id,s.entry.exercise.name);
    return [...list].filter(([,n])=>normalize(n).includes(normalize(this.search().trim())));
  });
  protected section = computed(()=>this.id()?'Ejercicio':this.tab());
  protected switchTab(tab:string) {
    this.tab.set(tab);
    if(this.id()) this.focusExercise.set(this.id());
    this.mode.set(0);
    void this.router.navigate([], {queryParams:{ejercicio:tab==='Ejercicio'?this.focusExercise()||null:null}});
  }
  protected pick(id:string) {
    this.focusExercise.set(id);
    this.selection.set('');
    this.step.set(NaN);
    this.mode.set(0);
    if(this.section()==='Ejercicio') this.choose(id);
  }
  protected focusId = computed(()=>this.id()||this.focusExercise());
  protected focusVariants = computed(()=>[...groupBy(this.all().filter(s=>s.entry.exercise_id===this.focusId()),variant)]);
  protected focusKey = computed(()=>this.focusVariants().some(([k])=>k===this.selection())?this.selection():this.focusVariants()[0]?.[0]);
  protected focal = computed(()=>this.focusVariants().find(([k])=>k===this.focusKey())?.[1]??[]);
  protected focusName = computed(()=>this.data()?.catalog.find(e=>e.id===this.focusId())?.name??this.focal()[0]?.entry.exercise.name);
  protected focalChart = computed(()=>{
    const points=this.sessionTrends(this.focal().filter(s=>s.session.localDate>=this.interval().start&&s.session.localDate<=this.interval().end));
    return points[0].values.length ? points[0] : points[1];
  });
  protected durationCount = computed(()=>this.sessions().filter(s=>s.durationSeconds!=null).length);
  protected periodLabel = computed(()=>this.days()?formatLabel(this.interval().start)+' — '+formatLabel(this.interval().end):'Todo el historial');
  protected routineError = this.routine.error;
  protected store = inject(ProgressStore);
  protected data = this.store.data;
  private router = inject(Router);
  private params = toSignal(inject(ActivatedRoute).queryParamMap);
  protected id = computed(() => this.params()?.get('ejercicio') ?? '');
  protected days = signal([0,7,30,90,180,365].find(n=>String(n)===this.params()?.get('dias'))??30);
  protected ranges = [
    [7, '7 días'],
    [30, '30 días'],
    [90, '90 días'],
    [0, 'Todo'],
    [180, '180 días'],
    [365, '365 días'],
  ] as const;
  protected selection = signal('');
  protected step = signal(NaN);
  protected variantText(sample: Parameters<typeof variantLabel>[0]) {
    return formatLabel(variantLabel(sample).slice(sample.entry.exercise.name.length + 3));
  }
  protected round = (v: number) => Math.round(v * 100) / 100;
  protected selectVariant(key:string){this.selection.set(key);this.step.set(NaN);}
  protected openRecord(s: Parameters<typeof variant>[0]) {
    this.choose(s.entry.exercise_id);
    this.selection.set(variant(s));
  }
  protected choose(id: string) {
    this.mode.set(0);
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
    () => this.focusName() ?? 'Ejercicio no disponible',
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
  private pointLabel(session: {id:string;localDate:string}, groups: ReturnType<typeof this.history>) {
    const same=groups.filter(g=>g[0].session.localDate===session.localDate).sort((a,b)=>a[0].session.startedAt.localeCompare(b[0].session.startedAt));
    return session.localDate+(same.length>1?' · sesión '+(same.findIndex(g=>g[0].session.id===session.id)+1):'');
  }
  protected trends = computed(()=>this.sessionTrends(this.rows()));
  private sessionTrends(rows: ReturnType<typeof this.rows>) {
    const groups = [...groupBy(rows, (s) => s.session.id).values()];
    return ['Carga máxima', 'Trabajo total', 'Volumen por sesión'].map((title, i) => {
      const points = groups.flatMap((g) => {
        const valid = g.filter((s) =>
          i === 0 ? !!s.row.convention && s.row.grams !== null : i === 2 ? measures(s).kg !== null : true,
        );
        return valid.length
          ? [
              {
                date: this.pointLabel(g[0].session, groups),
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
  }
  protected muscles = computed(() => {
    const m = new Map<string, { name: string; main: number; secondary: number; sessions: Set<string> }>();
    for (const e of this.data()?.catalog ?? [])
      for (const name of muscleGroups(e.id, e.catalog_details))
        m.set(name, { name, main: 0, secondary: 0, sessions: new Set() });
    for (const s of this.rows())
      muscleGroups(s.entry.exercise_id, s.entry.exercise.catalog_details).forEach((name, i) => {
        const g = m.get(name) ?? {name, main:0, secondary:0, sessions:new Set<string>()};
        m.set(name, g);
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
  protected full = signal<Awaited<ReturnType<RoutineStore['detail']>> | undefined>(undefined);
  protected selectedSession = signal('');
  protected readError = signal(false);
  protected async openSession(id: string) {
    this.selectedSession.set(id);
    this.full.set(undefined);
    this.readError.set(false);
    try {
      const detail = await this.routine.detail(id);
      if (this.selectedSession() === id) this.full.set(detail);
    } catch {
      if (this.selectedSession() === id) this.readError.set(true);
    }
  }
  protected number = number;
  protected formatLabel = formatLabel;
  protected groups(id: string) {
    return muscleGroups(id, this.data()?.catalog.find(exercise => exercise.id === id)?.catalog_details);
  }

  protected mode = signal(0);

  protected photo = computed(() => this.routine.photos()[this.id()]);
  protected history = computed(() => [...groupBy(this.rows(), (s) => s.session.id).values()].reverse());
  protected hits = computed(() =>
    records(this.base())
      .hits.filter(
        (r) =>
          r.sample.session.localDate >= this.interval().start &&
          r.sample.session.localDate <= this.interval().end,
      )
      .sort((a, b) => b.sample.session.startedAt.localeCompare(a.sample.session.startedAt)),
  );
  protected primaryMuscles = computed(()=>this.muscles().filter(m=>m.main>0));
  protected activeMuscles = computed(() => this.muscles().filter((m) => m.main + m.secondary > 0));
  protected zones = [
    ['Pectoral', 34, 36, 7, 5],
    ['Hombros', 25, 30, 5, 5],
    ['Cuádriceps', 34, 86, 5, 13],
    ['Abdominales', 38, 52, 3, 9],
    ['Oblicuos', 32, 55, 2, 7],
    ['Bíceps', 23, 42, 3, 6],
    ['Braquial', 20, 49, 2, 4],
    ['Flexores de cadera', 35, 68, 4, 4],
    ['Tríceps', 23, 44, 3, 7, 1],
    ['Dorsal', 33, 47, 5, 8, 1],
    ['Trapecio', 38, 30, 4, 5, 1],
    ['Romboides', 37, 38, 3, 5, 1],
    ['Glúteos', 35, 69, 6, 7, 1],
    ['Isquiotibiales', 34, 88, 4, 12, 1],
    ['Gemelos', 36, 112, 3, 7, 1],
    ['Sóleo', 36, 123, 2, 5, 1],
    ['Erectores espinales', 39, 55, 2, 8, 1],
    ['Manguito rotador', 30, 34, 3, 3, 1],
  ].map(([name, x, y, w, h, back]) => ({ name: String(name), x: Number(x), y, w, h, back: !!back }));
  protected zoneClass(name: string) {
    const m = this.activeMuscles().find((m) => m.name === name);
    return m?.main ? 'main' : m ? 'secondary' : '';
  }
  protected modes = computed(() =>
    this.id()
      ? ['Peso', this.focal()[0]?.entry.min_seconds != null ? 'Segundos' : 'Reps', 'Volumen', '1RM']
      : ['Sesiones', 'Series', 'Volumen conocido', 'Tiempo'],
  );
  protected detailCharts = computed(() => [
    { title: 'Frecuencia semanal', unit: 'sesiones', ...this.weeks() },
    { title: 'Entrenamientos por mes', unit: 'sesiones', ...this.months() },
    { title: 'Series efectivas por fecha', unit: 'series', ...this.performance() },
    {
      title: 'Volumen por ejercicio y equipo',
      unit: 'kg',
      labels: this.volumeLabels(),
      values: this.volumeValues(),
    },
    {
      title: 'Series por músculo principal',
      unit: 'series',
      labels: this.muscles().map(this.muscleName),
      values: this.muscles().map(this.mainSets),
    },
    ...(this.id() ? this.trends() : []),
  ]);
  protected current = computed(() => {
    const i = this.mode();
    if (this.id()) {
      if (i < 3) return this.trends()[i];
      const points = this.history()
        .slice()
        .reverse()
        .flatMap((g) => {
          const values = g.map(estimatedMax).filter((v) => v !== null);
          return values.length ? [{ date: this.pointLabel(g[0].session, this.history()), value: Math.max(...values) }] : [];
        });
      return {
        title: '1RM estimado',
        unit: 'kg',
        labels: points.map((p) => p.date),
        values: points.map((p) => p.value),
      };
    }
    const buckets = new Map<string, number>();
    const rows = groupBy(this.rows(), (s) => s.session.id);
    for (const s of this.sessions()) {
      let key = s.localDate;
      if (this.days() === 30) {
        const d = new Date(key + 'T12:00:00');
        d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
        key = localDay(d);
      } else if (this.days() !== 7) key = key.slice(0, 7);
      const sample = rows.get(s.id) ?? [];
      const loads = sample.map((v) => measures(v).kg).filter((v) => v !== null);
      const value =
        i === 0
          ? 1
          : i === 1
            ? sample.length
            : i === 2
              ? loads.length && this.volumes().length === 1
                ? loads.reduce((a, b) => a + b, 0)
                : null
              : s.durationSeconds == null
                ? null
                : s.durationSeconds / 60;
      if (value !== null) buckets.set(key, (buckets.get(key) ?? 0) + value);
    }
    const labels = [...buckets.keys()].sort();
    return {
      title: this.modes()[i],
      unit: ['sesiones', 'series', 'kg', 'min'][i],
      labels,
      values: labels.map((k) => buckets.get(k)!),
    };
  });
  protected summary = computed(() => {
    const volume = this.volumes(),
      best = this.best(),
      loads = this.rows().flatMap((s) => (!s.row.convention || s.row.grams === null ? [] : [s.row.grams / 1000])),
      max = this.rows()
        .map(estimatedMax)
        .filter((v) => v !== null);
    const v = {
      title: this.rows().some(s=>measures(s).kg===null)?'Volumen externo conocido':'Volumen externo',
      value: volume.length === 1 ? number(volume[0][1]) : '—',
      unit: 'kg',
      note: volume.length > 1 ? 'Detalle por equipo' : volume.length ? 'Carga acumulada' : 'Sin volumen calculable',
    };
    return this.id()
      ? [
          {
            title: 'Mejor carga',
            value: loads.length ? number(Math.max(...loads)) : '—',
            unit: 'kg',
            note: 'Variante seleccionada',
          },
          {
            title: this.focal()[0]?.row.convention?'Mejor serie':'Trabajo registrado',
            value: best ? number(best.value) : '—',
            unit: best?.unit ?? '',
            note: best
              ? (best.s.row.grams === null ? '' : number(best.s.row.grams / 1000) + ' kg × ') +
                number(best.s.row.amount ?? 0) +
                (best.s.entry.min_seconds ? ' s' : ' reps')
              : 'Sin registros',
          },
          v,
          {
            title: '1RM estimado',
            value: max.length ? number(Math.max(...max)) : '—',
            unit: 'kg',
            note: max.length ? 'Estimación' : 'Sin estimación',
          },
        ]
      : [
          {
            title: 'Entrenamientos',
            value: number(this.sessions().length),
            unit: '',
            note: this.days()
              ? (this.delta() >= 0 ? '+' : '') + this.delta() + ' frente al anterior'
              : 'Todo el historial',
          },
          {
            title: 'Series efectivas',
            value: number(this.rows().length),
            unit: '',
            note: 'Series confirmadas',
          },
          v,
          {
            title: 'Tiempo entrenado',
            value: this.durationCount()?number(Math.round(this.minutes())):'—',
            unit: 'min',
            note: this.durationCount()===this.sessions().length?'Tiempo total':'Solo tiempos registrados',
          },
        ];
  });
}
