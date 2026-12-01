import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Auth } from './auth';

@Component({
  selector: 'app-invitation-page',
  imports: [FormsModule, RouterLink],
  template: `
    <h1>Activar mi cuenta</h1>
    <section class="panel account-form">
      @if (activated()) {
        <p role="status">Cuenta activada. Ya puedes entrar con el correo de la invitación y tu contraseña.</p>
        <a routerLink="/acceso">Iniciar sesión</a>
        <p>Para instalar GymRoutine, abre Compartir en Safari y elige «Añadir a la pantalla de inicio». En Android, abre el menú de Chrome y elige «Instalar aplicación».</p>
      } @else if (token) {
        <form class="account-form" ngNativeValidate (ngSubmit)="activate()">
          <p>Elige una contraseña de al menos 12 caracteres para tu cuenta de GymRoutine.</p>
          <label>Nueva contraseña
            <input type="password" name="password" autocomplete="new-password" minlength="12" required [(ngModel)]="password">
          </label>
          <button type="submit" [disabled]="busy()">{{ busy() ? 'Activando…' : 'Activar mi cuenta' }}</button>
          @if (failed()) {
            <p role="alert">No se pudo completar la activación. Comprueba tu conexión. Si el enlace ya se usó o ha caducado, solicita ayuda a quien te invitó.</p>
            <a routerLink="/recuperar">Recuperar acceso</a>
          }
        </form>
      } @else {
        <p>Abre el enlace completo del correo que te invita a GymRoutine.</p>
        <a routerLink="/acceso">Volver al acceso</a>
      }
    </section>
  `,
})
export class InvitationPage {
  private readonly auth = inject(Auth);
  protected token = new URLSearchParams(inject(ActivatedRoute).snapshot.fragment ?? '').get('invitacion');
  protected password = '';
  protected readonly activated = signal(false);
  protected readonly busy = signal(false);
  protected readonly failed = signal(false);

  constructor() {
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  }

  protected async activate() {
    if (!this.token || this.busy()) return;
    this.busy.set(true);
    this.failed.set(false);
    try {
      await this.auth.acceptInvitation(this.token, this.password);
      this.activated.set(true);
      this.token = null;
      this.password = '';
    } catch {
      this.failed.set(true);
    } finally {
      this.busy.set(false);
    }
  }
}
