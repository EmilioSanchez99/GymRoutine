import { SessionDetail } from './session-detail';
export { elapsed } from './session-detail';
import { Component, inject, signal } from '@angular/core';
import type { AccountDatabase } from './account-database';
import { RoutineStore } from './routine-store';
import { statusLabels } from './set-record';

@Component({
  selector: 'app-session-history', imports:[SessionDetail],
  template: `
    <section class="panel"><h2>Historial de gimnasio</h2>
      @for (item of store.view()?.history; track item.id) {
        <button type="button" (click)="open(item.id)" [attr.aria-expanded]="selected() === item.id">
          <span><small>{{ date(item.startedAt,item.timeZone) }}</small><b>{{ item.dayName }}</b></span><em [class.ok]="item.status==='completed'">{{labels[item.status]}}</em>
        </button>
        @if (selected() === item.id && detail()?.session?.id === item.id) {
          @if (detail(); as record) {
            <app-session-detail [detail]="record" />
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
  protected date(value: string, timeZone: string) { return new Date(value).toLocaleString('es-ES', {timeZone}); }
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
