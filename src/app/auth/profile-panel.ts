import { DevicePreferences } from '../device-preferences';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RoutineStore } from '../workouts/routine-store';
import { Auth } from './auth';

@Component({
  selector: 'app-profile-panel', imports: [FormsModule],
  template: `
    <section class="panel"><h2>Sincronización de entrenamientos</h2><p role="status">{{ routines.syncState() }} · {{ routines.view()?.pending ?? 0 }} pendientes</p>
      @if (routines.view()?.confirmedAt; as stamp) { <p>Última confirmación {{ formatDate(stamp) }}</p> }
      <button type="button" (click)="routines.syncNow()">Sincronizar ahora</button></section>
    <section class="panel account-form"><h2>Preferencias de este dispositivo</h2>
      <label>Apariencia<select #theme (change)="prefs.setTheme(theme.value)">
        <option value="system" [selected]="prefs.theme()==='system'">Sistema</option>
        <option value="light" [selected]="prefs.theme()==='light'">Claro</option>
        <option value="dark" [selected]="prefs.theme()==='dark'">Oscuro</option></select></label>
      <label><input #sound type="checkbox" [checked]="prefs.sound()" (change)="prefs.enableSound(sound.checked)">Sonido al terminar el descanso</label>
      <label><input #vibrate type="checkbox" [checked]="prefs.vibration()" (change)="prefs.vibration.set(vibrate.checked)">Vibración si está disponible</label>
      @if(notifications){<button (click)="requestNotifications()">Activar notificaciones de descanso</button>}
    </section>
    <form class="panel account-form" (ngSubmit)="save()">
      <label>Nombre<input name="name" maxlength="80" [(ngModel)]="name"></label>
      <label>Objetivos<textarea name="goals" maxlength="1000" [(ngModel)]="goals"></textarea></label>
      <label>Unidad de peso<select name="unit" [(ngModel)]="unit"><option value="kg">Kilogramos</option><option value="lb">Libras</option></select></label>
      <button [disabled]="!version() || busy()">Guardar perfil</button>
      <p role="status">{{ message() }}</p>
    </form>
    <button type="button" (click)="auth.signOut()">Cerrar sesión</button>
  `,
})
export class ProfilePanel {
  protected readonly routines = inject(RoutineStore);
  protected formatDate(stamp: string) { return new Date(stamp).toLocaleString('es-ES'); }
  protected readonly prefs=inject(DevicePreferences);
  protected readonly notifications=typeof Notification!=='undefined';
  protected requestNotifications(){void Notification.requestPermission().catch(()=>undefined);}
  protected readonly auth = inject(Auth);
  private readonly owner = computed(() => this.auth.user()?.id);
  readonly version = signal(0);
  readonly busy = signal(false);
  readonly message = signal('');
  name = '';
  goals = '';
  unit = 'kg';

  constructor() {
    effect(() => {
      const id = this.owner();
      this.version.set(0);
      this.name = this.goals = '';
      this.unit = 'kg';
      this.message.set('');
      if (id) void this.load(id);
    });
  }
  private async load(id: string) {
    try {
      const client = await this.auth.client();
      const { data, error } = await client.from('user_profiles')
        .select('display_name,goals,version,user_preferences(weight_unit)').eq('user_id', id).single();
      if (error) throw error;
      if (id !== this.auth.user()?.id) return;
      const prefs = Array.isArray(data.user_preferences) ? data.user_preferences[0] : data.user_preferences;
      this.name = data.display_name;
      this.goals = data.goals;
      this.unit = prefs.weight_unit;
      this.version.set(data.version);
    } catch {
      if (id === this.auth.user()?.id) this.message.set('No se pudo cargar el perfil. Comprueba la conexión y vuelve a Perfil.');
    }
  }
  async save() {
    const user = this.auth.user();
    if (!user || !this.version() || this.busy()) return;
    this.busy.set(true);
    try {
      const client = await this.auth.client();
      if (user.id !== this.auth.user()?.id) return;
      const { error } = await client.rpc('save_account', {
        expected_version: this.version(), new_name: this.name, new_goals: this.goals, new_unit: this.unit,
      });
      if (user.id !== this.auth.user()?.id) return;
      if (error) throw error;
      this.version.update(v => v + 1);
      this.message.set('Perfil guardado.');
    } catch {
      this.message.set('No se pudo guardar. Comprueba la conexión o vuelve a abrir Perfil para cargar la versión actual.');
    } finally { this.busy.set(false); }
  }
}
