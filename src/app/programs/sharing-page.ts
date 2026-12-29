import { mixedWeek } from './program';
import { Component, computed, inject, input, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { RoutineStore } from '../workouts/routine-store';
import { weekdays } from '../workouts/month-plan';
import { RoutineSharing, type Preview, type ShareLink } from './routine-sharing';
import { validLink } from './share-destination';

@Component({
  selector:'app-share-content', imports:[RouterLink,DatePipe], templateUrl:'./sharing-page.html',
  styles:`
    :host, .actions {display:grid;gap:12px}
    .panel {padding:16px;display:grid;gap:12px;min-width:0;overflow-wrap:anywhere}
    h1,h2,h3,p {margin:0} small {color:var(--muted)}
    :host > a {display:inline-flex;align-items:center;min-height:44px;justify-self:start;color:var(--ion-color-primary);text-decoration:none}
    label input[type="checkbox"] {accent-color:var(--ion-color-primary)}
    h1 {font-size:25px;letter-spacing:-.7px} h2 {font-size:20px} h3 {font-size:16px}
    .actions {grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}
    summary,button,.action,label {min-height:44px;align-content:center}
    .action {display:block;text-align:center} label {display:flex;align-items:center;gap:10px}
    details p,details li {margin-block:8px} li+li {border-top:1px solid var(--border);padding-top:8px}
    ul {padding-inline-start:20px} :focus-visible {outline:2px solid var(--ion-color-primary);outline-offset:2px}
    :host h1,:host h2 {font:400 2.3rem/1.1 var(--at-font-editorial-family)}
    :host h2{font-size:1.55rem}
    :host .panel {background:transparent;border:0;border-radius:0;border-top:1px solid var(--at-line);padding:12px 0}
    :host button,:host input{min-width:0;border-radius:var(--at-radius-control)}
    :host button.revoke:not(.cta){color:var(--at-danger);border-color:currentColor;margin-top:8px}
    summary{display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer}
    summary::-webkit-details-marker{display:none}
    summary::after{content:'＋';color:var(--at-accent)}
    details[open]>summary::after{content:'−'}
    :host input[readonly]{width:100%;background:none}
    :host button:not(.cta){background:none;border:1px solid var(--at-line);color:inherit}
  `,
})
export class ShareContent implements OnInit {
  protected readonly mixedWeek = mixedWeek;
  readonly id = input.required<string|null>();
  readonly token = input.required<string|null>();
  protected readonly store = inject(RoutineStore);
  private readonly service = inject(RoutineSharing);
  protected readonly links = signal<ShareLink[]>([]);
  protected readonly busy = signal(false);
  protected readonly loaded = signal(false);
  protected readonly message = signal('');
  protected readonly preview = signal<Preview|null>(null);
  protected readonly saved = signal<string|null>(null);
  protected readonly week = signal(false);
  protected readonly weekdays = weekdays;
  protected readonly confirm = signal('');
  protected readonly program = computed(()=>this.store.view()?.programs.find(p=>p.id===this.id()));
  protected readonly conflict = computed(() => {
    const p = this.program();
    if (!p) return false;
    const ids = new Set([p.id, ...p.days.flatMap(day => day.entries.map(entry => entry.exercise_id))]);
    return this.store.view()?.libraryConflicts.some(record => ids.has(record.id)) ?? false;
  });
  protected readonly existing = computed(()=>this.saved() || this.preview()?.existing);
  protected readonly local = computed(()=>this.store.view()?.programs.find(p=>p.id===this.existing()));
  protected readonly unavailable = computed(()=>this.store.view()?.libraryRecords.some(r=>r.id===this.existing() && r.value.kind==='program' && r.value.archived));
  private request = crypto.randomUUID();

  ngOnInit() { void this.load(); }
  protected async run(action:()=>Promise<void>, failure:string) {
    if (this.busy()) return;
    this.busy.set(true);
    this.message.set('');
    try { await action(); }
    catch (error) {
      if (!(error instanceof DOMException && error.name==='AbortError')) this.message.set(failure);
    } finally { this.busy.set(false); }
  }
  protected load() {
    return this.run(async()=>{
      this.loaded.set(false);
      const id=this.id(), token=this.token();
      if (id) this.links.set(await this.service.list(id));
      else this.preview.set(validLink(token) ? await this.service.preview(token) : null);
      this.loaded.set(true);
    },'No se pudo consultar el enlace. Comprueba la conexión y vuelve a intentarlo.');
  }
  protected create() {
    const id=this.id();
    const version=this.store.view()?.libraryRecords.find(r=>r.id===id)?.version;
    if (!id || !this.program() || this.conflict()) return;
    return this.run(async()=>{
      await this.service.create(id,version ?? 0,this.week() && !mixedWeek(this.program()!.week));
      this.links.set(await this.service.list(id));
      this.message.set('Enlace disponible.');
    },'No se pudo crear el enlace. Sincroniza los cambios desde Perfil y comprueba el tamaño de la rutina.');
  }
  protected revoke(token:string) {
    return this.run(async()=>{
      await this.service.revoke(token);
      this.links.set(await this.service.list(this.id()!));
      this.confirm.set('');
      this.message.set('Enlace revocado.');
    },'No se pudo confirmar la revocación. Comprueba la conexión y actualiza la lista.');
  }
  protected send(token:string,native:boolean) {
    return this.run(async()=>{this.message.set(await this.service.send(token,native));},'El navegador no permitió compartir o copiar. Puedes seleccionar el enlace manualmente.');
  }
  protected url(token:string) { return location.origin+'/r#'+token; }
  protected async add(another:boolean) {
    await this.run(async()=>{
      const id=await this.service.import(this.token()!,this.request,this.week() && !mixedWeek(this.preview()!.snapshot.week),another);
      this.saved.set(id);
      this.request=crypto.randomUUID();
      this.store.syncNow();
      this.confirm.set('');
      this.message.set('Copia guardada en tu cuenta.');
    },'No se pudo confirmar la importación. Comprueba la conexión y reintenta o vuelve a consultar el enlace.');
  }
  protected range(min:number|null,max:number|null) { return min===max ? String(min) : min+'–'+max; }
  protected totals(days: {entries: unknown[]}[]) {
    const exercises = days.reduce((sum, day) => sum + day.entries.length, 0);
    return days.length + (days.length === 1 ? ' sesión' : ' sesiones') + ' · ' +
      exercises + (exercises === 1 ? ' ejercicio' : ' ejercicios');
  }
}

@Component({
  imports:[ShareContent], template:`
    @for (key of [params()?.get('id') || fragment() || '']; track key) {
      <app-share-content [id]="params()?.get('id') ?? null" [token]="fragment() ?? null"/>
    }`,
})
export class SharingPage {
  private readonly route=inject(ActivatedRoute);
  protected readonly params=toSignal(this.route.paramMap);
  protected readonly fragment=toSignal(this.route.fragment);
}
