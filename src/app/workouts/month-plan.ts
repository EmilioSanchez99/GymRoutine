import { Component, computed, inject, signal, output } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';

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
  imports:[RouterLink],
  template: `
    <small class="eyebrow">Planificación y actividad</small><h1>Diario.</h1>
    @if(store.view()?.pendingErasures){<p role="status">Entrenamiento eliminado en este dispositivo. Pendiente de sincronización.</p>}
    <div class="months"><button (click)="move(-1)" aria-label="Mes anterior">‹</button>
      <strong aria-live="polite">{{monthName()}}</strong><button (click)="move(1)" aria-label="Mes siguiente">›</button></div>
    <div class="dates">
      @for(day of weekdays;track day){<small>{{day==='Miércoles'?'X':day[0]}}</small>}
      @for(date of dates();track date.getTime()){
        <button [style.grid-column-start]="$first?((date.getDay()+6)%7)+1:null"
          [attr.aria-label]="date.toLocaleDateString('es-ES')+' · '+(planned(date)?'Previsto':'Sin entrenamiento previsto')+' · '+count(date)+' sesiones registradas'"
          [attr.aria-pressed]="key(date)===key(selected())" (click)="selected.set(date)">
          {{date.getDate()}}<span aria-hidden="true">{{planned(date)?'○':''}}{{count(date)?'●':''}}</span>
        </button>
      }
    </div>
    <small>○ Previsto　● Registrado</small>
    <h2>{{selected().toLocaleDateString('es-ES',{day:'numeric',month:'long'})}}</h2>
    @if(store.moduleEnabled()){<a routerLink="/calendario" [queryParams]="{modulo:'recuperacion',fecha:key(selected())}">Registrar sensaciones →</a>}
    @for(d of plannedDays();track d.id){<a routerLink="/entrenamientos" [queryParams]="{dia:d.position}">Previsto · {{d.name}} →</a>}
    @for(a of store.view()?.activeSessions;track a.id){@if(a.localDate===key(selected())){<button class="agenda" (click)="resume(a.id)">En curso · {{a.dayName}} →</button>}}
    @for(item of sessions();track item.id){
      <button class="agenda" (click)="openSession.emit(item.id)"><span>{{item.dayName}}
        <small>{{time(item.startedAt,item.timeZone)}} · {{item.status==='completed'?'Completada':'Incompleta'}}</small></span>›</button>
    }@empty{<p>Sin sesiones cerradas en esta fecha.</p>}
  `,
  styles:`
    :host{display:block;min-width:0;overflow-wrap:anywhere}
    h1,h2,.months strong{font:400 2.45rem/1.1 var(--at-font-editorial-family);margin:7px 0 12px}
    h2,.months strong{font-size:1.45rem}
    h2{margin-top:22px}
    .months,.agenda{display:flex;align-items:center;justify-content:space-between}
    .months button{width:44px;border:1px solid var(--at-line);font-size:1.4rem}
    .dates{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));text-align:center;margin:8px 0}
    button,a{min-height:44px;min-width:0;background:none;color:inherit;padding:0;border:none;border-radius:0;font:700 .88rem/1.35 var(--at-font-functional-family)}
    .dates button span{display:block;font-size:.57rem;min-height:12px}
    .dates button[aria-pressed=true]{background:var(--at-accent);color:var(--at-on-accent)}
    .agenda,a{display:flex;align-items:center;text-align:left;width:100%;border-bottom:1px solid var(--at-line);padding:8px 0;text-decoration:none}
    small,p{color:var(--at-muted);font-size:.77rem}
    .agenda small{display:block;font-weight:500}
  `,
})
export class MonthPlan {
  readonly openSession=output<string>();
  protected readonly store=inject(RoutineStore);
  protected readonly weekdays=weekdays;
  protected readonly key=localDay;
  protected time(value:string,timeZone:string){return new Date(value).toLocaleTimeString('es-ES',{timeZone,hour:'2-digit',minute:'2-digit'});}
  private readonly router=inject(Router);
  protected async resume(id:string){
    if(await this.store.selectSession(id)) await this.router.navigate(['/entrenamientos'],{queryParams:{vista:'sesion'}});
  }
  private queryDate=inject(ActivatedRoute).snapshot.queryParamMap.get('fecha');
  private initial=new Date(this.queryDate+'T12:00:00');
  protected readonly selected = signal(Number.isFinite(+this.initial)?this.initial:new Date());
  protected readonly monthName = computed(() =>
    this.selected().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }),
  );
  protected readonly dates = computed(() => {
    const d = this.selected(),
      y = d.getFullYear(),
      m = d.getMonth();
    return Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => new Date(y, m, i + 1));
  });
  protected readonly allSessions=computed(()=>this.store.view()?.history.filter(s=>s.status==='completed'||s.status==='incomplete')??[]);
  protected readonly sessions=computed(()=>this.allSessions().filter(s=>s.localDate===localDay(this.selected())));
  protected readonly plannedDays=computed(()=>{
    const view=this.store.view();
    return view?.days.filter(d=>view.week.some(s=>s.activity==='gym'&&s.day_id===d.id&&s.weekday===(this.selected().getDay()||7)))??[];
  });
  protected planned(date:Date){return this.store.view()?.week.some(s=>s.activity==='gym'&&s.weekday===(date.getDay()||7));}
  protected count(date:Date){return this.allSessions().filter(s=>s.localDate===localDay(date)).length;}
  protected move(delta: number) {
    const d = this.selected();
    this.selected.set(new Date(d.getFullYear(), d.getMonth() + delta, 1));
  }
}
