import { TrainingLinks } from '../training/training-links';
import { IonIcon } from '@ionic/angular';
import { DevicePreferences } from '../device-preferences';
import { Component, computed, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RoutineStore } from '../workouts/routine-store';
import { Auth } from './auth';

@Component({
  selector: 'app-profile-panel',
  imports: [TrainingLinks,FormsModule, IonIcon],
  styles: `
    :host { row-gap: 24px; }
    .tile { min-height:88px; }
    .sync summary { min-height:66px; }
    .sync small { margin-top:3px; }
    .sync-check { margin-inline-start:auto; color:var(--ion-color-primary); }
    .settings > label, .settings > button { min-height:54px; }
    .settings input:checked { background:var(--ion-color-primary); }
    .settings input:checked::before { background:var(--ion-color-primary-contrast); }
  `,
  template: `
    <div class="tile">
      <span class="avatar">{{ (name || 'G').slice(0, 1) }}</span
      ><span
        ><b>{{ name || 'Mi perfil' }}</b
        ><small>Cuenta privada</small></span
      ><button (click)="toggleEditor()" [attr.aria-expanded]="edit()" aria-label="Editar perfil">
        <ion-icon name="pencil-outline" />
      </button>
    </div>
    <section><h2>Módulos de entrenamiento</h2><div class="settings"><label><ion-icon name="trending-up-outline"/>Escalada y recuperación<input type="checkbox" role="switch" [checked]="routines.moduleEnabled()" [disabled]="!routines.view() || switching()" (change)="toggleTraining($event)"></label></div>
    @if(moduleError()){<p role="alert">{{moduleError()}}</p>}</section>
    @if(routines.moduleEnabled()){<app-training-links place="perfil"/>}
    <details class="panel sync">
      <summary>
        <span class="number"><ion-icon name="cloud-done-outline" /></span
        ><span
          ><b role="status">{{ routines.syncState() }} · {{ routines.view()?.pending ?? 0 }} pendientes</b>
          @if (routines.view()?.confirmedAt; as stamp) {
            <small>Última confirmación · {{ formatDate(stamp) }}</small>
          }
        </span>
        @if (routines.syncState() === 'Sincronizado') { <ion-icon class="sync-check" name="checkmark-outline" aria-hidden="true" /> }
      </summary>
      <button (click)="routines.syncNow()">Sincronizar ahora</button>
    </details>
    <section>
      <h2>Preferencias</h2>
      <div class="settings">
        <label
          ><ion-icon aria-hidden="true" name="moon-outline" />Apariencia<select
            #theme
            (change)="prefs.setTheme(theme.value)"
          >
            <option value="system" [selected]="prefs.theme() === 'system'">Sistema</option>
            <option value="light" [selected]="prefs.theme() === 'light'">Claro</option>
            <option value="dark" [selected]="prefs.theme() === 'dark'">Oscuro</option>
          </select></label
        >
        <label><ion-icon aria-hidden="true" name="options-outline" />Unidad de peso
          <select #weightUnit name="unit" [value]="unit" [disabled]="!version() || busy()"
            (change)="saveUnit(weightUnit)">
            <option value="kg">Kilogramos</option><option value="lb">Libras</option>
          </select>
        </label>
      </div>
      <small role="status">{{unitMessage()}}</small>
    </section>
    <section>
      <h2>Notificaciones</h2>
      <div class="settings">
        <label
          ><ion-icon aria-hidden="true" name="volume-medium-outline" /><input
            #sound
            type="checkbox"
            [checked]="prefs.sound()"
            (change)="prefs.enableSound(sound.checked)"
          />Sonido al terminar</label
        >
        <label
          ><ion-icon aria-hidden="true" name="notifications-outline" /><input
            #vibrate
            type="checkbox"
            [checked]="prefs.vibration()"
            (change)="prefs.vibration.set(vibrate.checked)"
          />Vibración</label
        >
        @if (notifications) {
          <button (click)="requestNotifications()">Activar notificaciones de descanso</button>
        }
      </div>
    </section>
    <section>
      <h2>Cuenta</h2>
      <div class="settings">
        <button (click)="toggleEditor()" [attr.aria-expanded]="edit()">
          Datos personales y objetivos　›
        </button>
        <button class="danger" (click)="auth.signOut()">Cerrar sesión</button>
      </div>
    </section>
    @if (edit()) {
      <form class="panel account-form" (ngSubmit)="save()">
        <label>Nombre<input #firstField name="name" maxlength="80" [(ngModel)]="name" /></label>
        <label>Objetivos<textarea name="goals" maxlength="1000" [(ngModel)]="goals"></textarea></label>
        <button [disabled]="!version() || busy()">Guardar perfil</button>
        <p role="status">{{ message() }}</p>
      </form>
    }
  `,
})
export class ProfilePanel {
  protected switching=signal(false);protected moduleError=signal('');
  protected async toggleTraining(event:Event){
    const field=event.target as HTMLInputElement;this.switching.set(true);this.moduleError.set('');
    try{await this.routines.toggleModule(field.checked)}catch{field.checked=this.routines.moduleEnabled();this.moduleError.set('No se pudo guardar la preferencia. Vuelve a intentarlo.')}finally{this.switching.set(false)}
  }
  protected readonly routines = inject(RoutineStore);
  protected formatDate(stamp: string) {
    return new Date(stamp).toLocaleString('es-ES');
  }
  protected readonly prefs = inject(DevicePreferences);
  protected readonly notifications = typeof Notification !== 'undefined';
  protected requestNotifications() {
    void Notification.requestPermission().catch(() => undefined);
  }
  protected readonly auth = inject(Auth);
  private readonly owner = computed(() => this.auth.user()?.id);
  protected readonly edit = signal(false);
  protected toggleEditor() {
    this.edit.update((open) => !open);
    if (this.edit()) requestAnimationFrame(() => this.editor()?.nativeElement.focus());
  }
  protected readonly editor = viewChild<ElementRef<HTMLInputElement>>('firstField');
  readonly version = signal(0);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly unitMessage=signal('');
  private savedDetails={name:'',goals:''};
  name = '';
  goals = '';
  unit = 'kg';

  constructor() {
    effect(() => {
      const id = this.owner();
      this.version.set(0);
      this.name = this.goals = '';
      this.unit = 'kg';
      this.unitMessage.set('');
      this.message.set('');
      if (id) void this.load(id);
    });
  }
  private async load(id: string) {
    try {
      const client = await this.auth.client();
      const { data, error } = await client
        .from('user_profiles')
        .select('display_name,goals,version,user_preferences(weight_unit)')
        .eq('user_id', id)
        .single();
      if (error) throw error;
      if (id !== this.auth.user()?.id) return;
      const prefs = Array.isArray(data.user_preferences) ? data.user_preferences[0] : data.user_preferences;
      this.savedDetails={name:data.display_name,goals:data.goals};
      this.name = data.display_name;
      this.goals = data.goals;
      this.unit = prefs.weight_unit;
      await this.routines.cacheUnit(id,this.unit);
      this.version.set(data.version);
    } catch {
      if (id === this.auth.user()?.id)
        this.message.set('No se pudo cargar el perfil. Comprueba la conexión y vuelve a Perfil.');
    }
  }
  async saveUnit(select: HTMLSelectElement) {
    const selected = select.value;
    if (selected !== this.unit) await this.persist(selected, true);
    select.value = this.unit;
  }
  save() { return this.persist(this.unit, false); }
  private async persist(unit: string, unitOnly: boolean) {
    const details = unitOnly ? this.savedDetails : {name:this.name, goals:this.goals};
    const feedback = unitOnly ? this.unitMessage : this.message;
    feedback.set('');
    const user = this.auth.user();
    if (!user || !this.version() || this.busy()) return;
    this.busy.set(true);
    try {
      const client = await this.auth.client();
      if (user.id !== this.auth.user()?.id) return;
      const { error } = await client.rpc('save_account', {
        expected_version: this.version(),
        new_name: details.name,
        new_goals: details.goals,
        new_unit: unit,
      });
      if (user.id !== this.auth.user()?.id) return;
      if (error) throw error;
      this.savedDetails=details;
      this.unit=unit;
      await this.routines.cacheUnit(user.id,unit);
      this.version.update((v) => v + 1);
      feedback.set(unitOnly ? 'Unidad de peso guardada.' : 'Perfil guardado.');
    } catch {
      feedback.set(
        'No se pudo guardar. Comprueba la conexión o vuelve a abrir Perfil para cargar la versión actual.',
      );
    } finally {
      this.busy.set(false);
    }
  }
}
