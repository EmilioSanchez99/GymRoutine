import { UpdatePanel } from '../update-panel';
import {Component,computed,inject,signal,DestroyRef} from '@angular/core';
import {Router,RouterLink} from '@angular/router';
import {DatePipe} from '@angular/common';
import {Action,ViewState} from '../ui/atelier/primitives';
import {TrainingLinks} from '../training/training-links';
import {RoutineStore} from './routine-store';
import {localDay,weekdays} from './month-plan';
import {recommendDay} from './weekly-recommendation';

@Component({
  selector:'app-home',
  imports:[UpdatePanel,RouterLink,Action,ViewState,DatePipe,TrainingLinks],
  templateUrl:'./home.html',
  styleUrl:'./home.scss',
})
export class HomePage {
  protected readonly store = inject(RoutineStore);
  private readonly router = inject(Router);
  protected readonly weekdays = weekdays;
  protected readonly busy = signal(false);
  private readonly life = inject(DestroyRef);
  private readonly performedGym = computed(() => {
    const view=this.store.view();
    return view?.history.filter(session =>
      session.status === 'completed' ||
      (session.status === 'incomplete' && view.recordedIncomplete.has(session.id))) ?? [];
  });
  private readonly calendarDate = signal(new Date());
  protected readonly currentDate = computed(() => localDay(this.calendarDate()));
  protected readonly weekDates = computed(() => {
    const today = this.calendarDate();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + i);
      return { number: d.getDate(), key: localDay(d) };
    });
  });
  protected hasGym(date:string){
    const view = this.store.view();
    return view?.active?.localDate === date || view?.history.some(r=>r.localDate===date&&r.status!=='cancelled');
  }
  protected plannedGym(weekday: number) {
    return this.store.visibleWeek().some(slot => slot.weekday === weekday && slot.activity === 'gym');
  }
  protected readonly weeklyDone = computed(() => {
    const week = this.weekDates();
    return this.performedGym().filter(
      session => session.localDate >= week[0].key && session.localDate <= week[6].key,
    ).length;
  });
  protected readonly weeklyGoal = computed(() => {
    return this.store.view()?.week.filter((s) => s.activity === 'gym').length ?? 0;
  });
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
  protected readonly date = computed(() => this.calendarDate().toLocaleDateString('es-ES',
    {weekday:'long',day:'numeric',month:'short',year:'numeric'}).replaceAll(' de ',' ').replace(',',' /'));
  protected readonly monthCount = computed(() => this.performedGym().filter(s =>
    s.localDate.startsWith(this.currentDate().slice(0,7))).length);
  protected readonly plannedToday = computed(() => {
    const view=this.store.view();
    return view?.days.filter(day => view.week.some(s => s.activity==='gym' &&
      s.weekday===(this.calendarDate().getDay()||7) && s.day_id===day.id) &&
      !view.history.some(s => s.dayId===day.id && s.localDate===this.currentDate() && s.status==='completed')) ?? [];
  });
  protected readonly minimum = computed(() => {
    const view=this.store.view();
    const entries=view?.active ? view.exercises : this.nextDay()?.entries;
    return entries?.reduce((sum,e)=>sum+e.min_sets*(e.per_side?2:1),0);
  });
  protected readonly offline = signal(!navigator.onLine);
  constructor() {
    const network=()=>this.offline.set(!navigator.onLine);
    window.addEventListener('online',network);
    window.addEventListener('offline',network);
    const refresh=()=>{
      const now=new Date();
      if(localDay(now)!==this.currentDate()) this.calendarDate.set(now);
    };
    const timer=setInterval(refresh,30000);
    document.addEventListener('visibilitychange',refresh);
    this.life.onDestroy(()=>{
      clearInterval(timer);
      window.removeEventListener('online',network);
      window.removeEventListener('offline',network);
      document.removeEventListener('visibilitychange',refresh);
    });
  }
  protected async begin(id:string,resume=false) {
    if(this.busy()) return;
    this.busy.set(true);
    try {
      const ok=resume ? await this.store.selectSession(id) : await this.store.start(id);
      if(ok && !this.life.destroyed) await this.router.navigate(['/entrenamientos'],{queryParams:{vista:'sesion'}});
    } finally { this.busy.set(false); }
  }
}
