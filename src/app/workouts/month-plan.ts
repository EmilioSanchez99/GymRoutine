import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { SessionDetail } from './session-detail';
import { RoutineStore } from './routine-store';
export const weekdays = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
export function localDay(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
@Component({
  selector: 'app-month-plan',
  imports:[RouterLink,SessionDetail],
  template: ` <section class="panel">
    <div class="month-nav">
      <button (click)="move(-1)" aria-label="Mes anterior">‹</button><strong>{{ monthName() }}</strong
      ><button (click)="move(1)" aria-label="Mes siguiente">›</button>
    </div>
    <div class="month-grid">
      @for (day of weekdays; track day) {
        <small>{{ day.slice(0, 1) }}</small>
      }
      @for (date of dates(); track date.getTime(); let i = $index) {
        <button
          [style.grid-column-start]="i === 0 ? ((date.getDay() + 6) % 7) + 1 : null"
          [attr.aria-pressed]="key(date) === key(selected())"
          [attr.aria-label]="
            date.toLocaleDateString('es-ES') +
            ' · ' +
            activityLabel(date) +
            ' · ' +
            count(date) +
            ' sesiones registradas'
          "
          (click)="selected.set(date)"
        >
          {{ date.getDate() }}
          <small class="activity" aria-hidden="true">
            @if (markers(date).includes('G')) {
              <i></i>
            }
            @if (markers(date).includes('E')) {
              <i class="climb"></i>
            }
          </small>
          @if (count(date)) {
            <span aria-hidden="true">•</span>
          }
        </button>
      }
    </div>
    <small
      ><span class="legend-dot"></span> Gimnasio　 @if(store.moduleEnabled()){<span class="legend-dot climb"></span> Escalada　} •
      Registrado</small
    >
    @if(store.moduleEnabled()){<div class="periods">@for(f of filters;track f){<button [attr.aria-pressed]="filter()===f" (click)="filter.set(f)">{{f}}</button>}</div>}
    <details [open]="store.moduleEnabled()">
      <summary>Actividad de la fecha seleccionada</summary>
      <h3>
        {{ selected().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) }}
      </h3>
      <p>Plan semanal actual · {{ activities() || 'Sin actividades previstas' }}</p>
      @for(d of plannedDays();track d.id){<a class="action" routerLink="/entrenamientos" [queryParams]="{dia:d.position}">Ver {{d.name}}</a>}
      @for (session of sessions(); track session.id) {
        <button (click)="show(session.id)">{{ session.dayName }} · {{ labels[session.status] }} ›</button>
        @if(detail();as d){@if(d.session?.id===session.id){<app-session-detail [detail]="d"/>}}
      } @empty {
        @if(!climbs(key(selected())).length){<p>Sin sesiones registradas.</p>}
      }
      @for(r of climbs(key(selected()));track r.id){<a class="tile" routerLink="/entrenamientos" [queryParams]="{modulo:'detalle',registro:r.id}">△ {{r.data.mode}} · {{r.data.minutes}} min ›</a>}
      @if(store.moduleEnabled()){<a class="tile" routerLink="/entrenamientos" [queryParams]="{modulo:'registro',fecha:key(selected())}">Registrar escalada en esta fecha ›</a>}
    </details>
  </section>`,
  styles: `
    .month-nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-block: 1rem;
    }
    .month-grid {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      text-align: center;
    }
    .activity {
      display: flex;
      justify-content: center;
      gap: 4px;
      color: var(--ion-color-primary);
      font-size: 0.7rem;
    }
    .month-grid button {
      padding: 0;
      min-width: 0;
    }
    .month-grid [aria-pressed='true'] {
      outline: 2px solid var(--ion-color-primary);
    }
  `,
})
export class MonthPlan {
  protected readonly store = inject(RoutineStore);
  protected readonly weekdays = weekdays;
  protected readonly key = localDay;
  protected filters=['Todo','Gimnasio','Escalada'];
  protected filter=signal('Todo');
  protected detail=signal<Awaited<ReturnType<RoutineStore['detail']>>>(undefined);
  protected async show(id:string){this.detail.set(await this.store.detail(id));}
  private queryDate=inject(ActivatedRoute).snapshot.queryParamMap.get('fecha');
  private initial=new Date(this.queryDate+'T12:00:00');
  protected readonly selected = signal(Number.isFinite(+this.initial)?this.initial:new Date());
  protected climbs(day:string){return !this.store.moduleEnabled()||this.filter()==='Gimnasio'?[]:
    (this.store.view()?.training??[]).flatMap(row=>row.data.kind==='climb'&&row.data.date===day?[{id:row.id,data:row.data}]:[]);}
  visible(activity:string){return !this.store.moduleEnabled() ? activity !== 'climbing' : this.filter()==='Todo'||activity===(this.filter()==='Gimnasio'?'gym':'climbing');}
  protected readonly monthName = computed(() =>
    this.selected().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }),
  );
  protected readonly dates = computed(() => {
    const d = this.selected(),
      y = d.getFullYear(),
      m = d.getMonth();
    return Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => new Date(y, m, i + 1));
  });
  protected readonly labels = {
    active: 'Activa',
    completed: 'Completada',
    cancelled: 'Cancelada',
    incomplete: 'Incompleta',
  };
  protected readonly allSessions = computed(() => {
    const v = this.store.view();
    if(!this.visible('gym'))return [];
    return v?.active ? [v.active, ...v.history] : (v?.history ?? []);
  });
  protected readonly sessions = computed(() =>
    this.allSessions().filter((s) => s.localDate === localDay(this.selected())),
  );
  protected readonly plannedDays=computed(()=>{
    const view=this.store.view();
    const ids=view?.week.filter(s=>this.visible(s.activity)&&s.weekday===(this.selected().getDay()||7)).map(s=>s.day_id)??[];
    return view?.days.filter(d=>ids.includes(d.id))??[];
  });
  protected readonly activities = computed(() => {
    const v = this.store.view();
    return v?.week
      .filter((s) => this.visible(s.activity)&&s.weekday === (this.selected().getDay() || 7))
      .map((s) =>
        s.activity === 'gym'
          ? v.days.find((d) => d.id === s.day_id)?.name
          : s.activity === 'rest'
            ? 'Descanso'
            : 'Escalada ' + s.detail,
      )
      .join(' · ');
  });
  protected activityLabel(date: Date) {
    const flags = this.markers(date);
    return [flags.includes('G') && 'Gimnasio', flags.includes('E') && 'Escalada', flags.includes('D') && 'Descanso'].filter(Boolean).join(', ') || 'Sin actividad';
  }
  protected markers(date: Date) {
    return (
      this.store
        .view()
        ?.week.filter((s) => this.visible(s.activity)&&s.weekday === (date.getDay() || 7))
        .map((s) => ({ gym: 'G', climbing: 'E', rest: 'D' })[s.activity as 'gym' | 'climbing' | 'rest'])
        .join(' ') ?? ''
    ) + (this.climbs(localDay(date)).length?' E':'') + (this.allSessions().some(s=>s.localDate===localDay(date))?' G':'');
  }
  protected count(date: Date) {
    return this.climbs(localDay(date)).length+this.allSessions().filter((s) => s.localDate === localDay(date)).length;
  }
  protected move(delta: number) {
    const d = this.selected();
    this.selected.set(new Date(d.getFullYear(), d.getMonth() + delta, 1));
  }
}
