import { RouterLink } from '@angular/router';
import {UpdatePanel} from '../update-panel';
import {resolvePlan,type PlanConflict} from '../workouts/planning';
import {resolveTraining,type TrainingRow} from '../training/training-data';
import { TrainingLinks } from '../training/training-links';
import { IonIcon } from '@ionic/angular';
import { DevicePreferences } from '../device-preferences';
import { RestPush } from '../workouts/rest-push';
import { Component, computed, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RoutineStore } from '../workouts/routine-store';
import { Auth } from './auth';

@Component({
  selector: 'app-profile-panel',
  imports: [RouterLink,UpdatePanel,TrainingLinks,FormsModule, IonIcon],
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
      @if(routines.view()?.libraryConflicts?.length){<a routerLink="/entrenamientos" [queryParams]="{vista:'rutinas'}">Revisar cambios en Mis rutinas</a>}
      @for(c of routines.view()?.workoutConflicts;track c.session.id){
        <article><h3>{{c.session.dayName}} · {{c.session.localDate}}</h3>
        <p>Dos dispositivos cambiaron esta sesión. Puedes conservar tu versión como otro entrenamiento y recuperar la sesión del servidor.</p>
        <button (click)="chooseWorkout(c.session.id,c.head,true)">Conservar ambas sesiones</button>
        <button (click)="chooseWorkout(c.session.id,c.head,false)">Descartar mis cambios pendientes y recuperar la sesión confirmada</button></article>
      }
      @if(routines.view()?.planConflict;as c){
        <article><h3>Dos cambios en la planificación</h3>
        <p>{{c.item.change.kind==='weekday'?'Día de la semana':c.item.change.kind==='sets'?'Series previstas':'Orden de ejercicios'}} · Servidor: {{c.actual.join(' / ')}}</p>
        <p>Tu cambio: {{c.item.change.kind==='swap'?'Intercambiar posiciones':c.item.change.value}}</p>
        <button (click)="choosePlan(c,true)">Aplicar mi cambio</button><button (click)="choosePlan(c,false)">Usar el plan del servidor</button></article>
      }
      @for(c of routines.view()?.conflicts;track c.local.id){
        <article><h3>Dos cambios en el mismo registro</h3>
          <p>En este dispositivo · {{describe(c.local)}}</p><p>En el servidor · {{describe(c.remote)}}</p>
          <button (click)="resolve(c.local,c.remote,true)">{{c.remote.deleted?'Guardar mi cambio como copia':'Conservar mi cambio'}}</button>
          <button (click)="resolve(c.local,c.remote,false)">Usar la versión del servidor</button>
        </article>
      }
      @if(conflictError()){<p role="alert">{{conflictError()}}</p>}
      <button (click)="routines.syncNow()">Sincronizar ahora</button>
    </details>
    <app-updates [profile]="true" [editing]="edit()||busy()||switching()||!!accountConflict()"/>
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
          <button type="button" (click)="requestNotifications()" [attr.aria-pressed]="prefs.lockScreenRest()">
            {{prefs.lockScreenRest()?'Desactivar':'Activar'}} avisos en pantalla de bloqueo
          </button>
          <small>Hora de fin y siguiente ejercicio. El aviso al terminar depende del sistema.</small>
          <small role="status">{{prefs.notificationMessage()}}</small>
          @if(prefs.lockScreenRest() && push.available){
            <button type="button" (click)="push.toggle()" [disabled]="push.busy()" [attr.aria-pressed]="push.active()">
              {{push.active()?'Desactivar':'Activar'}} aviso de fin con móvil bloqueado
            </button>
            <small>Requiere Internet. El sistema puede retrasar la entrega.</small>
            <small role="status">{{push.message()}}</small>
          }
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
    @if(accountConflict(); as conflict){
      <section class="panel" aria-label="Cambios en la cuenta">
        <h2>La cuenta cambió en otro dispositivo</h2>
        <p>En el servidor: {{ conflict.remote.name || 'Sin nombre' }} · {{ conflict.remote.goals || 'Sin objetivos' }} · {{ conflict.remote.unit }}</p>
        <p>Tu propuesta: {{ conflict.mine.name || 'Sin nombre' }} · {{ conflict.mine.goals || 'Sin objetivos' }} · {{ conflict.mine.unit }}</p>
        <button (click)="chooseAccount(false)">Usar los datos del servidor</button>
        <button (click)="chooseAccount(true)">Aplicar mi propuesta</button>
      </section>
    }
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
  protected conflictError=signal('');
  protected async chooseWorkout(id:string,head:string,copy:boolean){
    this.conflictError.set('');
    try{await this.routines.resolveWorkoutConflict(id,head,copy);}
    catch{this.conflictError.set('No se pudo resolver. Sincroniza y vuelve a revisar la sesión.');}
  }
  protected async choosePlan(conflict:PlanConflict,keep:boolean){
    const db=this.routines.accountForTraining();if(!db)return;
    try{await resolvePlan(db,conflict,keep);this.routines.syncNow();}
    catch{this.conflictError.set('El plan ha cambiado. Revisa la elección.');}
  }
  protected describe(row:TrainingRow){
    if(row.deleted)return 'Registro eliminado';
    const d=row.data;
    switch(d.kind){
      case 'module':return d.enabled?'Módulo activo':'Módulo desactivado';
      case 'body':return [d.date,d.kg+' kg',d.cm+' cm',d.fat===null?'':d.fat+' %'].filter(Boolean).join(' · ');
      case 'climb':return [d.date,d.time,d.mode,d.minutes+' min',d.intensity,'RPE '+(d.rpe??'—'),'Fatiga '+(d.fatigue??'—'),...d.zones,d.notes].filter(Boolean).join(' · ');
      case 'recovery':return [d.date,'Fatiga '+(d.fatigue??'—'),'Recuperación '+(d.recovery??'—'),...d.zones,d.notes].filter(Boolean).join(' · ');
    }
  }
  protected async resolve(local:TrainingRow,remote:TrainingRow,keep:boolean){
    const db=this.routines.accountForTraining();if(db?.owner!==local.owner||!db)return;
    this.conflictError.set('');
    try{await resolveTraining(db,local.id,local.version,remote.version,keep);this.routines.syncNow();}
    catch{this.conflictError.set('No se pudo aplicar la elección. Revisa el registro y vuelve a intentarlo.');}
  }
  protected formatDate(stamp: string) {
    return new Date(stamp).toLocaleString('es-ES');
  }
  protected readonly prefs = inject(DevicePreferences);
  protected readonly push = inject(RestPush);
  protected readonly notifications = typeof Notification !== 'undefined';
  protected async requestNotifications() {
    if(this.prefs.lockScreenRest() && this.push.active()) await this.push.toggle();
    await this.prefs.setLockScreenRest(!this.prefs.lockScreenRest());
    if(this.prefs.lockScreenRest()) void this.push.prepare();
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
  protected readonly accountConflict=signal<{remote:{name:string;goals:string;unit:string;version:number};mine:{name:string;goals:string;unit:string}}|null>(null);
  protected async chooseAccount(keep:boolean){
    const conflict=this.accountConflict(),owner=this.owner();
    if(!conflict||!owner||this.busy())return;
    this.accountConflict.set(null);
    const value=keep?conflict.mine:conflict.remote;
    this.savedDetails={name:conflict.remote.name,goals:conflict.remote.goals};
    this.name=value.name;this.goals=value.goals;this.unit=conflict.remote.unit;
    this.version.set(conflict.remote.version);
    if(keep)await this.persist(value.unit,false);
    else await this.routines.cacheUnit(owner,this.unit);
  }
  private savedDetails={name:'',goals:''};
  name = '';
  goals = '';
  unit = 'kg';

  constructor() {
    effect(() => {
      const id = this.owner();
      this.accountConflict.set(null);this.version.set(0);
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
      if(error?.code==='40001'){
        const {data:remote}=await client.from('user_profiles').select('display_name,goals,version,user_preferences(weight_unit)').eq('user_id',user.id).single().throwOnError();
        if(user.id!==this.owner())return;
        const preferences=Array.isArray(remote.user_preferences)?remote.user_preferences[0]:remote.user_preferences;
        const latest={name:remote.display_name,goals:remote.goals,unit:preferences.weight_unit,version:remote.version};
        this.accountConflict.set({remote:latest,mine:{
          name:unitOnly||details.name===this.savedDetails.name?latest.name:details.name,
          goals:unitOnly||details.goals===this.savedDetails.goals?latest.goals:details.goals,
          unit:unitOnly?unit:latest.unit}});
        return;
      }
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
