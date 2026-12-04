import { shareDestination, hasPendingShare } from '../programs/share-destination';
import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { Auth } from './auth';

@Component({
  selector: 'app-access-page', imports: [FormsModule, RouterLink],
  template: `
    <p [hidden]="!invited">Para abrir esta rutina, entra con tu cuenta. Si aún no tienes cuenta, solicita una invitación a quien administra GymRoutine.</p>
    <h1>{{ recovery ? 'Recuperar acceso' : 'Iniciar sesión' }}</h1>
    <form ngNativeValidate class="panel account-form" (ngSubmit)="submit()">
      <label>Correo electrónico<input type="email" name="email" required autocomplete="username" [(ngModel)]="email"></label>
      @if (sent()) {
        <label>Código del correo<input name="code" required inputmode="numeric" autocomplete="one-time-code" [(ngModel)]="code"></label>
      }
      @if (!recovery || sent()) {
        <label>{{ recovery ? 'Nueva contraseña' : 'Contraseña' }}
          <input type="password" name="password" required [attr.minlength]="recovery ? 12 : null"
            [attr.autocomplete]="recovery ? 'new-password' : 'current-password'" [(ngModel)]="password">
        </label>
      }
      <button type="submit" [disabled]="busy()">{{ recovery ? (sent() ? 'Cambiar contraseña' : 'Enviar código') : 'Entrar' }}</button>
      <p role="status">{{ message() }}</p>
      <a [routerLink]="recovery ? '/acceso' : '/recuperar'">{{ recovery ? 'Volver al acceso' : 'He olvidado mi contraseña' }}</a>
    </form>
  `,
})
export class AccessPage {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  readonly recovery = inject(ActivatedRoute).snapshot.routeConfig?.path === 'recuperar';
  readonly invited = hasPendingShare();
  readonly busy = signal(false);
  readonly sent = signal(false);
  readonly message = signal('');
  email = '';
  password = '';
  code = '';

  constructor() {
    // Si la activación y el acceso terminan en otra pestaña, recupera esta invitación.
    effect(() => {
      if (!this.recovery && this.auth.user() && !this.busy() && hasPendingShare()) {
        void this.router.navigateByUrl(shareDestination(), {replaceUrl: true});
      }
    });
  }

  async submit() {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      if (!this.recovery) {
        await this.auth.signIn(this.email.trim(), this.password);
        await this.router.navigateByUrl(shareDestination(), { replaceUrl: true });
      } else if (!this.sent()) {
        await this.auth.requestCode(this.email.trim());
        this.sent.set(true);
        this.message.set('Si la cuenta existe, recibirás un código. Elige una contraseña de al menos 12 caracteres.');
      } else {
        await this.auth.resetPassword(this.email.trim(), this.code.trim(), this.password);
        await this.router.navigateByUrl('/acceso', { replaceUrl: true });
      }
    } catch {
      this.message.set(this.recovery ? 'No se pudo completar la recuperación. Comprueba la conexión y solicita un código nuevo si ha caducado.' : 'No se pudo iniciar sesión. Comprueba el correo, la contraseña y la conexión.');
    } finally {
      this.busy.set(false);
    }
  }
}
