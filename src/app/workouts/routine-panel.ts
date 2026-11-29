import { SessionRecord } from '../progress/session-record';
import { RestPanel } from './rest-panel';
import { NgTemplateOutlet } from '@angular/common';
import { MonthPlan, weekdays } from './month-plan';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RoutineStore } from './routine-store';
import type { PlannedExercise } from './account-database';
import { SetEditor } from './set-editor';
import { SessionHistory, elapsed } from './session-history';
import { conventionLabels, targetReached, type EndStatus, type SetRecord } from './set-record';

function range(min: number, max: number): string {
  return min === max ? String(min) : min + '–' + max;
}
export function prescription(entry: PlannedExercise): string {
  const amount = entry.min_seconds !== null && entry.max_seconds !== null
    ? range(entry.min_seconds, entry.max_seconds) + ' s'
    : range(entry.min_reps!, entry.max_reps!) + ' reps';
  return range(entry.min_sets, entry.max_sets) + ' × ' + amount + (entry.per_side ? ' por ' + entry.per_side : '')
    + ' · Descanso ' + range(entry.min_rest, entry.max_rest) + ' s';
}

@Component({
  selector: 'app-routine-panel',
  imports: [NgTemplateOutlet, RouterLink, SetEditor, SessionHistory, MonthPlan, RestPanel, SessionRecord],
  template: `
    @if (store.error(); as message) {
      <section class="panel" role="alert"><p>{{ message }}</p>
        @if (store.canRetry()) { <button type="button" (click)="store.retry()">Reintentar</button> }
      </section>
    }
    @if (store.view(); as view) {
      <ng-template #card let-entry><details><summary>Ficha técnica · {{ entry.exercise.name }}</summary>
          @if(store.photos()[entry.exercise_id];as photo){<img class="exercise-photo" [src]="photo" [alt]="'Demostración de '+entry.exercise.name" loading="lazy">}
          @else {<p>Fotografía pendiente de descarga.</p>}
          <p><b>Músculos</b> · {{entry.exercise.muscles}}</p><p>{{entry.exercise.technique}}</p><p><b>Errores frecuentes</b> · {{entry.exercise.common_errors}}</p>
          @if(entry.exercise.source_page===6 && entry.exercise.source_position===1){<p>Variantes de la guía · Máquina o barra.</p>}
          @if(entry.exercise.source_page===11 && entry.exercise.source_position===9){<p>Alternativas de la guía · Elevaciones de rodillas o crunch inverso.</p>}
                    <details #history (toggle)="history.open && loadHistory(entry.exercise_id)"><summary>Historial del ejercicio</summary>
            @for(r of histories()[entry.exercise_id];track r.id){<p>{{r.date}} · {{r.grams===null?'Sin lastre':r.grams/1000+' kg'}} × {{r.amount}} {{entry.min_seconds?'s':'reps'}}</p>}
            @empty {<p>Sin series confirmadas en sesiones cerradas.</p>}
          </details>
          <a class="action" routerLink="/progreso" [queryParams]="{ejercicio:entry.exercise_id}">Progreso del ejercicio</a>
          <small>Guía BasicFit · pág. {{entry.exercise.source_page}}</small>
        </details></ng-template>
      @if (mode() === 'calendario') {
        <section class="panel"><h2>Plan semanal</h2>
          <dl>@for (label of weekdays; track label; let index = $index) {
            <dt>{{ label }}</dt>
            @for (slot of view.week; track slot.id) {
              @if (slot.weekday === index + 1) {
                <dd>{{ slot.activity === 'gym' ? dayName(slot.day_id) : slot.activity === 'rest' ? 'Descanso' : 'Escalada · ' + slot.detail }}</dd>
              }
            }
          }</dl>
          <details><summary>Editar distribución semanal</summary>
            @for(slot of view.week;track slot.id){
              <label>{{ slot.activity === 'gym' ? dayName(slot.day_id) : slot.activity === 'rest' ? 'Descanso' : 'Escalada '+slot.detail }}
                <select #weekday (change)="store.plan({kind:'weekday',id:slot.id,value:+weekday.value})">
                  @for(label of weekdays;track label;let i=$index){<option [value]="i+1" [selected]="slot.weekday===i+1">{{ label }}</option>}
                </select>
              </label>
            }
          </details>
        </section>
        <app-month-plan /><app-session-history />
      } @else if (mode() === 'inicio') {
        <section class="panel">
          <p>Hola · {{ today() }}</p>
          <h2>{{ view.active?.dayName ?? 'Tu rutina' }}</h2>
          <p>{{ view.active ? 'Sesión guardada en este dispositivo.' : 'Tres días de gimnasio para complementar la escalada.' }}</p>
          <details><summary>Semana actual</summary><dl>
            @for(label of weekdays;track label;let i=$index){<dt>{{ label }}</dt>
              @for(slot of view.week;track slot.id){@if(slot.weekday===i+1){<dd>{{slot.activity==='gym'?dayName(slot.day_id):slot.activity==='rest'?'Descanso':'Escalada · '+slot.detail}}</dd>}}}
          </dl></details>
          <p>{{ view.history.length }} sesiones cerradas</p>
          @if(view.history[0];as last){<p>Última sesión · {{ last.dayName }} · {{ last.localDate }}</p>}
          @if(!view.active){<details><summary>Elegir día de entrenamiento</summary>
            @for(day of view.days;track day.id){<button (click)="store.start(day.id)">Día {{ day.position }} · {{day.name}}</button>}
          </details>}
          @if (!view.active && nextDay();as next) { <p>Siguiente en la secuencia · {{ next.name }}</p>
            <button (click)="store.start(next.id)">Iniciar sesión recomendada</button> }
          <a class="action" routerLink="/entrenamientos">{{ view.active ? 'Continuar entrenamiento' : 'Ver entrenamientos' }}</a>
        </section>
      } @else if (view.active; as active) {
        <section class="panel"><h2>{{ active.dayName }}</h2>
          <p>Sesión activa · {{ view.pending ? 'Pendiente de sincronizar' : store.syncState() }}</p>
          <p>{{ clock() }} · {{ completed() }} de {{ view.exercises.length }} ejercicios completados</p>
          <app-rest-panel /><app-session-record [session]="active.id" />
          <progress aria-label="Ejercicios completados" [value]="completed()" [max]="view.exercises.length"></progress>
          <ol>@for (entry of view.exercises; track entry.id) {
            <li><details><summary><strong>{{ entry.exercise.name }}</strong><small>{{ format(entry) }}</small></summary>
              <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit:entry }" />
              @if (lastSets(entry.exercise_id,view.previous); as earlier) {
                @if (earlier.length) {
                  <details><summary>Último entrenamiento</summary>
                    @for (ref of earlier; track ref.id) {
                      <p>Serie {{ ref.position }} · {{ labels[ref.convention] }} {{ ref.equipment }} {{ ref.side }} ·
                        {{ ref.grams === null ? 'Sin lastre' : ref.grams / 1000 + ' kg' }} × {{ ref.amount }} {{ entry.min_seconds ? 's' : 'reps' }}</p>
                    }
                  </details>
                }
              }
              @for (row of view.sets; track row.id) {
                @if (row.snapshotId === entry.id) {
                  <app-set-editor [row]="row" [entry]="entry" [index]="row.position" [previous]="view.previous" />
                }
              }
              <button type="button" (click)="store.record(active.id,{kind:'add_set',snapshotId:entry.id})">Añadir serie</button>
            </details></li>
          }</ol>
          @if (closing() === active.id) {
            <label>Estado de cierre
              <select #status><option value="completed" [selected]="completed() === view.exercises.length">Completada</option>
                <option value="incomplete" [selected]="completed() !== view.exercises.length">Incompleta</option>
                <option value="cancelled">Cancelada</option></select>
            </label>
            <button type="button" (click)="finish(active.id,status.value)">Confirmar cierre</button>
            <button type="button" (click)="closing.set('')">Seguir entrenando</button>
          } @else { <button type="button" (click)="closing.set(active.id)">Finalizar entrenamiento</button> }
        </section>
      } @else {
        <details class="panel" #library (toggle)="libraryOpen.set(library.open)"><summary>Biblioteca de ejercicios</summary>
          @if(libraryOpen()){
            <label>Buscar ejercicio<input #search type="search" [value]="query()" (input)="query.set(search.value)"></label>
            @for(entry of libraryEntries();track entry.exercise_id){
              <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit:entry }" />
            } @empty {<p>Ningún ejercicio coincide con la búsqueda.</p>}
          }
        </details>
        @for (day of view.days; track day.id) {
          <section class="panel"><h2>Día {{ day.position }} · {{ day.name }}</h2>
            <details><summary>{{ day.entries.length }} ejercicios</summary>
              <ol>@for (entry of day.entries; track entry.id) {
                                <li><strong>{{ entry.exercise.name }}</strong><small>{{ format(entry) }}</small>
                  <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit:entry }" />
                  <label>Series planificadas<input #sets type="number" min="1" max="32767" [value]="entry.min_sets"></label>
                  <button (click)="store.plan({kind:'sets',id:entry.id,value:sets.valueAsNumber})">Guardar series</button>
                  @if(!$first){<button (click)="store.plan({kind:'swap',id:entry.id,other:day.entries[$index-1].id})">Subir ejercicio</button>}
                </li>
              }</ol>
            </details>
            <button type="button" (click)="store.start(day.id)">Iniciar día {{ day.position }}</button>
          </section>
        }
      }
    } @else if (!store.error()) { <p role="status">Preparando tu rutina…</p> }
  `,
  styles: `
    :host { display: grid; gap: var(--gap); }
    ol { padding-inline-start: 1.6rem; }
    li, dt { margin-top: .85rem; }
    small { display: block; color: var(--muted); }
    summary, button { min-height: 44px; padding-block: .75rem; cursor: pointer; }
    button { padding-inline: 1rem; background: var(--ion-color-primary); color: var(--ion-color-primary-contrast); border-radius: .6rem; font: inherit; }
  `,
})
export class RoutinePanel {
  readonly mode = input.required<'inicio' | 'entrenamientos' | 'calendario'>();
  protected readonly store = inject(RoutineStore);
  protected readonly libraryOpen=signal(false);
  protected readonly query=signal('');
  protected readonly libraryEntries=computed(()=>{
    const filter=this.query().trim().toLocaleLowerCase('es');
    return this.store.view()?.days.flatMap(day=>day.entries).filter(entry=>entry.exercise.name.toLocaleLowerCase('es').includes(filter)) ?? [];
  });
  protected readonly histories=signal<Record<string,Awaited<ReturnType<RoutineStore['exerciseHistory']>>>>({});
  protected async loadHistory(id:string){const rows=await this.store.exerciseHistory(id);this.histories.update(h=>({...h,[id]:rows}));}
  protected today(){return new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});}
  protected readonly closing = signal('');
  private readonly now = signal(Date.now());
  private readonly startTime = computed(() => this.mode() === 'entrenamientos' ? this.store.view()?.active?.startedAt : undefined);
  protected readonly clock = computed(() => elapsed(Math.max(0, Math.floor((this.now() - Date.parse(this.startTime() ?? '')) / 1000))));
  protected readonly completed = computed(() => {
    const view = this.store.view();
    return view?.exercises.filter(entry => targetReached(entry,view.sets)).length ?? 0;
  });
  constructor() {
    effect(cleanup => {
      if (!this.startTime()) return;
      this.now.set(Date.now());
      const timer = setInterval(() => this.now.set(Date.now()),1000);
      cleanup(() => clearInterval(timer));
    });
  }
  protected async finish(id: string, status: string) {
    if (await this.store.record(id,{kind:'finish_session',status:status as EndStatus})) this.closing.set('');
  }
  protected readonly weekdays = weekdays;
  protected readonly nextDay = computed(()=>{
    const v=this.store.view();
    if (!v?.days.length) return;
    const last=v.history.find(s=>s.status==='completed');
    return v.days[(v.days.findIndex(d=>d.id===last?.dayId)+1)%v.days.length];
  });
  protected readonly format = prescription;
  protected readonly labels = conventionLabels;
  protected lastSets(id: string, previous: SetRecord[]) {
    const last = previous.find(row => row.exerciseId === id);
    return last ? previous.filter(row => row.sessionId === last.sessionId && row.exerciseId === id) : [];
  }
  protected dayName(id: string | null) {
    return this.store.view()?.days.find(day => day.id === id)?.name ?? 'Gimnasio';
  }
}
