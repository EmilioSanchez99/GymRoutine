import { Component, inject, input, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RoutineSharing } from './routine-sharing';

@Component({
  selector: 'app-quick-share',
  imports: [RouterLink],
  styles: `
    :host {display:grid;gap:10px;margin-top:12px}
    label {display:flex;align-items:center;gap:8px;min-height:44px}
    input[readonly] {width:100%}
    a {color:var(--ion-color-primary);justify-self:start;align-content:center;min-height:44px}
    p {margin:0}
  `,
  template: `
    @if (mixed()) { <p>Las rutinas mixtas se comparten sin semana.</p> } @else if (hasWeek()) {
      <label><input type="checkbox" [checked]="week()" [disabled]="busy()"
        (change)="generate(!week())">Incluir planificación semanal</label>
    }
    @if ((!week() || !mixed()) && token(); as link) {
      <input readonly aria-label="Enlace de la rutina" [value]="origin + '/r#' + link">
      <button class="cta" (click)="send(link, true)">Compartir enlace</button>
      <button (click)="send(link, false)">Copiar enlace</button>
    } @else if (busy()) {
      <p role="status">Preparando enlace…</p>
    } @else {
      <button (click)="generate(week())">Reintentar</button>
    }
    @if (message()) { <p role="status">{{ message() }}</p> }
    <a [routerLink]="['/compartir', id()]">Gestionar enlaces</a>
  `,
})
export class QuickShare implements OnInit {
  readonly id = input.required<string>();
  readonly version = input.required<number>();
  readonly mixed = input.required<boolean>();
  readonly hasWeek = input.required<boolean>();
  readonly conflict = input.required<boolean>();
  private readonly sharing = inject(RoutineSharing);
  protected readonly week = signal(false);
  protected readonly busy = signal(false);
  protected readonly token = signal('');
  protected readonly message = signal('');
  protected readonly origin = location.origin;

  ngOnInit() { void this.generate(false); }

  protected async generate(week: boolean) {
    if (this.busy()) return;
    week = week && !this.mixed();
    this.token.set('');
    this.week.set(week);
    if (this.conflict()) {
      this.message.set('Resuelve los cambios en conflicto antes de compartir esta rutina.');
      return;
    }
    this.message.set('');
    this.busy.set(true);
    try {
      this.token.set(await this.sharing.create(this.id(), this.version(), week));
    } catch {
      this.message.set('No se pudo preparar el enlace. Comprueba la conexión y la sincronización.');
    } finally {
      this.busy.set(false);
    }
  }

  protected async send(link: string, native: boolean) {
    try {
      this.message.set(await this.sharing.send(link, native));
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError'))
        this.message.set('Puedes seleccionar el enlace y copiarlo manualmente.');
    }
  }
}
