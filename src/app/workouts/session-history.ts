import { RouterLink } from '@angular/router';
import { Component, inject, signal } from '@angular/core';
import type { AccountDatabase } from './account-database';
import { RoutineStore } from './routine-store';
import { conventionLabels, statusLabels, totals } from './set-record';

export function elapsed(seconds: number) {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(part => String(part).padStart(2,'0')).join(':');
}

@Component({
  selector: 'app-session-history', imports:[RouterLink],
  template: `
    <section class="panel"><h2>Historial de gimnasio</h2>
      @for (item of store.view()?.history; track item.id) {
        <button type="button" (click)="open(item.id)" [attr.aria-expanded]="selected() === item.id">
          {{ date(item.startedAt,item.timeZone) }} · {{ item.dayName }} · {{ labels[item.status] }}
        </button>
        @if (selected() === item.id && detail()?.session?.id === item.id) {
          @if (detail(); as record) {
            <article><h3>{{ record.session.routineName }} · {{ record.session.dayName }}</h3>
              <p>{{ labels[record.session.status] }} · Inicio {{ date(record.session.startedAt,record.session.timeZone) }} · Fin {{ date(record.session.finishedAt!,record.session.timeZone) }} · Duración {{ elapsed(record.session.durationSeconds ?? 0) }}</p>
              @for (entry of record.exercises; track entry.id) {
                <h4>{{ entry.exercise.name }}</h4><a routerLink="/progreso" [queryParams]="{ejercicio:entry.exercise_id}">Progreso del ejercicio</a>
                @for (row of record.sets; track row.id) {
                  @if (row.snapshotId === entry.id) {
                    <p>Serie {{ row.position }} · {{ row.completedAt ? 'Completada' : 'Pendiente' }} · {{ row.category }}
                      {{ row.side }} · {{ equipment[row.convention] }} {{ row.equipment }}
                      @if (row.convention === 'per_dumbbell') { · {{ row.dumbbells }} unidades }
                      <br>{{ row.grams === null ? 'Sin carga registrada' : row.grams / 1000 + ' kg' }} × {{ row.amount ?? '—' }} {{ entry.min_seconds ? 's' : 'reps' }}
                      @if (row.rir !== null) { · RIR {{ row.rir }} } @if (row.rpe !== null) { · RPE {{ row.rpe }} }
                      @if(row.amrap){ · AMRAP } @if(row.partner){ · Superserie con {{ partnerName(record.exercises,row.partner) }} }
                      @for(part of row.pauses;track $index){ · Rest-Pause {{part.seconds}} s + {{part.amount}} {{entry.min_seconds?'s':'reps'}} }
                      @if (row.failure) { · Al fallo }
                    </p>
                    @for (drop of row.drops; track drop.id; let i = $index) {
                      <p>↳ Descarga {{ i + 1 }} · {{ drop.grams === null ? '—' : drop.grams / 1000 }} kg × {{ drop.amount ?? '—' }} {{ entry.min_seconds ? 's' : 'reps' }} · {{ drop.completedAt ? 'Completada' : 'Pendiente' }} {{ drop.failure ? '· Al fallo' : '' }}</p>
                    }
                    @if (row.completedAt && sum(row,entry.min_seconds !== null).kg !== null) {
                      <p>Volumen externo: {{ sum(row, false).kg }} kg</p>
                    }
                  }
                }
                @if (!record.sets.some(matches(entry.id))) { <p>Sin series registradas.</p> }
              }
            </article>
          }
        }
      } @empty { <p>Todavía no hay sesiones cerradas.</p> }
      @if (error()) { <p role="alert">{{ error() }}</p> }
    </section>
  `,
  styles: `button { display:block; text-align:start; width:100%; } article { padding:1rem 0; }`,
})
export class SessionHistory {
  protected readonly store = inject(RoutineStore);
  protected readonly detail = signal<Awaited<ReturnType<AccountDatabase['detail']>> | undefined>(undefined);
  protected readonly selected = signal('');
  protected readonly error = signal('');
  protected readonly labels = statusLabels;
  protected readonly equipment = conventionLabels;
  protected readonly sum = totals;
  protected readonly elapsed = elapsed;
  protected date(value: string, timeZone: string) { return new Date(value).toLocaleString('es-ES', {timeZone}); }
  protected partnerName(entries:{id:string;exercise:{name:string}}[],id:string){return entries.find(e=>e.id===id)?.exercise.name;}
  protected matches(id: string) { return (set: { snapshotId: string }) => set.snapshotId === id; }
  protected async open(id: string) {
    this.error.set('');
    this.detail.set(undefined);
    if (this.selected() === id) { this.selected.set(''); return; }
    this.selected.set(id);
    try {
      const details = await this.store.detail(id);
      if (this.selected() === id) this.detail.set(details);
    } catch {
      if (this.selected() === id) this.error.set('No se pudo leer el detalle de esta sesión.');
    }
  }
}
