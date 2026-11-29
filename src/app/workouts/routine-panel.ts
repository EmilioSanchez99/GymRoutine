import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RoutineStore } from './routine-store';
import type { PlannedExercise } from './account-database';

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
  imports: [RouterLink],
  template: `
    @if (store.error(); as message) {
      <section class="panel" role="alert"><p>{{ message }}</p>
        <button type="button" (click)="store.retry()">Reintentar</button>
      </section>
    }
    @if (store.view(); as view) {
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
        </section>
      } @else if (mode() === 'inicio') {
        <section class="panel">
          <h2>{{ view.active?.dayName ?? 'Tu rutina' }}</h2>
          <p>{{ view.active ? 'Sesión guardada en este dispositivo.' : 'Tres días de gimnasio para complementar la escalada.' }}</p>
          <a class="action" routerLink="/entrenamientos">{{ view.active ? 'Continuar entrenamiento' : 'Ver entrenamientos' }}</a>
        </section>
      } @else if (view.active; as active) {
        <section class="panel"><h2>{{ active.dayName }}</h2>
          <p>Sesión activa · Pendiente de sincronizar</p>
          <ol>@for (entry of view.exercises; track entry.id) {
            <li><strong>{{ entry.exercise.name }}</strong><small>{{ format(entry) }}</small></li>
          }</ol>
        </section>
      } @else {
        @for (day of view.days; track day.id) {
          <section class="panel"><h2>Día {{ day.position }} · {{ day.name }}</h2>
            <details><summary>{{ day.entries.length }} ejercicios</summary>
              <ol>@for (entry of day.entries; track entry.id) {
                <li><strong>{{ entry.exercise.name }}</strong><small>{{ format(entry) }}</small></li>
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
  protected readonly weekdays = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
  protected readonly format = prescription;
  protected dayName(id: string | null) {
    return this.store.view()?.days.find(day => day.id === id)?.name ?? 'Gimnasio';
  }
}
