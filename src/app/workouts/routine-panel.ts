import {matchesExercise} from '../programs/catalog-search';
import { ProgramManager } from '../programs/program-manager';
import { TrainingLinks } from "../training/training-links";
import { IonIcon } from '@ionic/angular';
import { SessionRecord } from '../progress/session-record';
import { ProgressStore } from '../progress/progress-store';
import { RestPanel } from './rest-panel';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { MonthPlan, weekdays, localDay } from './month-plan';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RoutineStore } from './routine-store';
import { recommendDay } from './weekly-recommendation';
import type { PlannedExercise } from './account-database';
import { SetEditor } from './set-editor';
import { SessionHistory, elapsed } from './session-history';
import { conventionLabels, targetReached, type EndStatus, type SetRecord } from './set-record';

function range(min: number, max: number): string {
  return min === max ? String(min) : min + '–' + max;
}
export function prescription(entry: PlannedExercise): string {
  const amount =
    entry.min_seconds !== null && entry.max_seconds !== null
      ? range(entry.min_seconds, entry.max_seconds) + ' s'
      : range(entry.min_reps!, entry.max_reps!) + ' reps';
  return (
    range(entry.min_sets, entry.max_sets) +
    ' × ' +
    amount +
    (entry.per_side ? ' por ' + entry.per_side : '') +
    ' · Descanso ' +
    range(entry.min_rest, entry.max_rest) +
    ' s'
  );
}

@Component({
  selector: 'app-routine-panel',
  imports: [ProgramManager,DatePipe,TrainingLinks,
    IonIcon,
    NgTemplateOutlet,
    RouterLink,
    SetEditor,
    SessionHistory,
    MonthPlan,
    RestPanel,
    SessionRecord,
  ],
  templateUrl: './routine-panel.html',
})
export class RoutinePanel {
  protected fallbackImage(image: HTMLImageElement, guide?: string): void {
    if (guide && image.getAttribute('src') !== guide) {
      image.src = guide;
    } else {
      image.hidden = true;
    }
  }
  readonly mode = input.required<'inicio' | 'entrenamientos' | 'calendario'>();
  protected readonly store = inject(RoutineStore);
  private readonly progress = inject(ProgressStore);
  private readonly performedGym = computed(() => {
    const recorded = new Set(this.progress.data()?.samples
      .filter(({ row }) => row.completedAt)
      .map(({ session }) => session.id));
    return this.store.view()?.history.filter(session =>
      session.status === 'completed' ||
      (session.status === 'incomplete' && recorded.has(session.id))) ?? [];
  });
  private router = inject(Router);
  private params = toSignal(inject(ActivatedRoute).queryParamMap);
  protected readonly programsOpen=computed(()=>this.params()?.get('vista')==='rutinas');
  protected readonly addExercise=computed(()=>this.params()?.get('anadir')??null);
  protected readonly libraryOpen = computed(() => this.params()?.get('vista') === 'biblioteca');
  protected readonly detailDay = computed(() =>
    this.store.view()?.days.find((d) => String(d.position) === this.params()?.get('dia')),
  );
  protected readonly editDay = signal<string | null>(null);
  private readonly calendarDate = signal(new Date());
  protected readonly currentDate = computed(() => localDay(this.calendarDate()));
  protected weekDates() {
    const today = this.calendarDate();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + i);
      return { number: d.getDate(), key: localDay(d) };
    });
  }
  protected hasClimb(date:string){return this.store.view()?.training.some(r=>r.data.kind==='climb'&&r.data.date===date);}
  protected hasGym(date:string){
    const view = this.store.view();
    return view?.active?.localDate === date || view?.history.some(r=>r.localDate===date&&r.status!=='cancelled');
  }
  protected plannedGym(weekday: number) {
    return this.store.visibleWeek().some(slot => slot.weekday === weekday && slot.activity === 'gym');
  }
  protected weeklyDone() {
    const week = this.weekDates();
    return this.performedGym().filter(
      session => session.localDate >= week[0].key && session.localDate <= week[6].key,
    ).length;
  }
  protected weeklyGoal() {
    return this.store.view()?.week.filter((s) => s.activity === 'gym').length ?? 0;
  }
  protected weeklyPercent() {
    return this.weeklyGoal() ? Math.round((100 * this.weeklyDone()) / this.weeklyGoal()) : 0;
  }
  protected async begin(id: string) {
    await this.store.start(id);
    await this.router.navigateByUrl('/entrenamientos');
  }
  protected readonly query = signal('');
  protected readonly libraryEntries = computed(() => {
    const entries = this.store.view()?.days.flatMap(day => day.entries) ?? [];
    const planned = new Map(entries.map(entry => [entry.exercise_id, entry]));
    const extra = (this.store.view()?.availableExercises??[]).filter(exercise => !planned.has(exercise.id))
      .sort((a, b) => a.name.localeCompare(b.name, 'es'))
      .map(exercise => ({exercise, exercise_id: exercise.id}));
    return [...planned.values(), ...extra].filter(({exercise})=>matchesExercise(exercise,this.query()));
  });
  protected readonly histories = signal<Record<string, Awaited<ReturnType<RoutineStore['exerciseHistory']>>>>(
    {},
  );
  protected readonly visibleHistories = computed(() => {
    const current = new Set(this.store.view()?.history.map(s=>s.id));
    return Object.fromEntries(Object.entries(this.histories()).map(([key,rows])=>[key,rows.filter(row=>current.has(row.sessionId))]));
  });
  protected async loadHistory(id:string) {
    const rows = await this.store.exerciseHistory(id);
    this.histories.update((h) => ({ ...h, [id]: rows }));
  }
  protected todayWeekday(){return new Date().getDay()||7;}
  protected today() {
    return new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  protected readonly closing = signal('');
  private readonly now = signal(Date.now());
  private readonly startTime = computed(() =>
    this.mode() === 'entrenamientos' ? this.store.view()?.active?.startedAt : undefined,
  );
  protected readonly clock = computed(() =>
    elapsed(Math.max(0, Math.floor((this.now() - Date.parse(this.startTime() ?? '')) / 1000))),
  );
  protected readonly completed = computed(() => {
    const view = this.store.view();
    return view?.exercises.filter((entry) => targetReached(entry, view.sets)).length ?? 0;
  });
  constructor() {
    effect((cleanup) => {
      if (this.mode() !== 'inicio') return;
      const refresh = () => {
        const date = new Date();
        this.calendarDate.update(previous => localDay(previous) === localDay(date) ? previous : date);
      };
      refresh();
      const timer = setInterval(refresh, 30000);
      cleanup(() => clearInterval(timer));
    });
    effect((cleanup) => {
      if (!this.startTime()) return;
      this.now.set(Date.now());
      const timer = setInterval(() => this.now.set(Date.now()), 1000);
      cleanup(() => clearInterval(timer));
    });
  }
  protected async finish(id: string, status: string) {
    if (await this.store.record(id, { kind: 'finish_session', status: status as EndStatus }))
      this.closing.set('');
  }
  protected readonly weekdays = weekdays;
  protected readonly recommendation = computed(() => {
    const view = this.store.view();
    if (!view) return undefined;
    return recommendDay(view.days, view.week, this.performedGym(), this.calendarDate());
  });
  protected readonly nextDay = computed(() => this.recommendation()?.day);
  protected readonly recommendationLabel = computed(() => {
    const result = this.recommendation();
    if (result?.kind === 'today') return 'Programado para hoy';
    if (result?.kind === 'scheduled') return 'Programado · ' + result.date.toLocaleDateString('es-ES', {
      weekday: 'long', day: 'numeric', month: 'long',
    });
    return 'Siguiente en la secuencia';
  });
  protected readonly format = prescription;
  protected readonly labels = conventionLabels;
  protected lastSets(id: string, previous: SetRecord[]) {
    const last = previous.find((row) => row.exerciseId === id);
    return last ? previous.filter((row) => row.sessionId === last.sessionId && row.exerciseId === id) : [];
  }
  protected dayName(id: string | null) {
    return this.store.view()?.days.find((day) => day.id === id)?.name ?? 'Gimnasio';
  }
}
