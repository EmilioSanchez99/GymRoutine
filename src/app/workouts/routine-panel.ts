import { ExerciseProfile, type ProfileEntry } from './exercise-profile';
import { SessionDetail } from './session-detail';
import { SessionContext } from './session-context';
import { RoutedSheets } from '../ui/atelier/routed-sheets';
import { Action } from '../ui/atelier/primitives';
import {matchesExercise} from '../programs/catalog-search';
import { ProgramManager } from '../programs/program-manager';
import { TrainingLinks } from "../training/training-links";
import { IonIcon } from '@ionic/angular';
import { SessionRecord } from '../progress/session-record';
import { RestPanel } from './rest-panel';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { MonthPlan, weekdays } from './month-plan';
import { Component, ElementRef, viewChild, computed, effect, inject, input, resource, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RoutineStore } from './routine-store';
import type { PlannedExercise } from './account-database';
import { SetEditor } from './set-editor';
import { SessionHistory, elapsed } from './session-history';
import { targetReached, type EndStatus, type SetRecord } from './set-record';

function range(min: number, max: number): string {
  return min === max ? String(min) : min + '–' + max;
}
export function prescription(entry: PlannedExercise): string {
  const amount =
    entry.min_seconds !== null && entry.max_seconds !== null
      ? range(entry.min_seconds, entry.max_seconds) + ' s'
      : range(entry.min_reps!, entry.max_reps!) + ' reps';
  return (
    range(entry.min_sets, entry.max_sets) +
    ' × ' +
    amount +
    (entry.per_side ? ' por ' + entry.per_side : '') +
    ' · Descanso ' +
    range(entry.min_rest, entry.max_rest) +
    ' s'
  );
}

@Component({
  selector: 'app-routine-panel',
  providers: [RoutedSheets],
  imports: [ExerciseProfile, SessionDetail, Action, ProgramManager,DatePipe,TrainingLinks,
    IonIcon,
    NgTemplateOutlet,
    RouterLink,
    SetEditor,
    SessionHistory,
    MonthPlan,
    RestPanel,
    SessionRecord,
  ],
  templateUrl: './routine-panel.html',
  styleUrl: './training-session.scss',
})
export class RoutinePanel {
  protected fallbackImage(image: HTMLImageElement, guide?: string): void {
    if (guide && image.getAttribute('src') !== guide) {
      image.src = guide;
    } else {
      image.hidden = true;
    }
  }
  readonly mode = input.required<'entrenamientos' | 'calendario'>();
  protected readonly store = inject(RoutineStore);
  private router = inject(Router);
  protected readonly context = inject(SessionContext);
  protected readonly layers = inject(RoutedSheets);

  protected minimize() {
    void this.router.navigateByUrl('/inicio', {replaceUrl: this.params()?.has('panel')});
  }
  protected readonly sheetTitles = {menu:'Sesión activa',exercises:'Recorrido de sesión',table:'Series del ejercicio',
    finish:'Finalizar entrenamiento',cancel:'¿Cancelar entrenamiento?'};
  protected readonly sheet = signal<'menu'|'exercises'|'table'|'finish'|'cancel'>('menu');
  protected readonly max=Math.max;
  protected readonly pad = (n:number) => String(n).padStart(2,'0');
  protected readonly editing = computed(() => {
    const view = this.store.view();
    const row = view?.sets.find(s => s.id === this.params()?.get('registro'));
    const entry = view?.exercises.find(e => e.id === row?.snapshotId);
    return row && entry ? [{row,entry}] : [];
  });
  protected readonly adding = signal(false);
  private readonly waiting = signal<{session:string; id:string} | null>(null);
  protected ordinal(id:string,entry:string){return (this.rows().get(entry)?.findIndex(r=>r.id===id)??-1)+1;}
  private readonly advancing=signal('');
  protected advance(id:string){this.advancing.set(id);}
  private readonly last = signal<{id:string;entry:string;index:number;session:string}|null>(null);
  protected async addRow(entry:string) {
    const session=this.store.view()?.active?.id;
    if (!session || this.adding()) return;
    this.adding.set(true);
    const from=this.params()?.get('registro');
    let id='';
    if(await this.store.record(session,{kind:'add_set', snapshotId:entry},value=>id=value)
      && this.params()?.get('registro')===from) {
      this.waiting.set({session,id});
    } else this.adding.set(false);
  }
  protected async register(id:string|null) {
    this.advancing.set('');
    this.context.selection=id??'';
    const replaceUrl = !!this.params()?.has('registro') || !id;
    await this.router.navigate(['/entrenamientos'],{queryParams:{vista:'sesion',registro:id},replaceUrl});
    this.top();
  }
  protected top() {
    requestAnimationFrame(()=>{
      const main=document.querySelector('main');
      main?.scrollTo(0,0);
      main?.focus({preventScroll:true});
    });
  }
  protected reviewExercise(id:string) {
    const item=this.routeRows().find(item=>item.entry.id===id);
    const saved=item?.reached && item.rows.find(row=>row.completedAt);
    if(saved) void this.register(saved.id);
    else this.choose(id);
  }
  protected choose(id:string) {
    this.chosen.set(id);
    this.top();
  }
  protected afterSheet(dialog:HTMLDialogElement, action:'choose'|'register'|'add', id:string) {
    dialog.addEventListener('close',()=>{
      if(action==='choose') this.reviewExercise(id);
      else if(action==='register') void this.register(id);
      else void this.addRow(id);
    },{once:true});
    this.layers.close();
  }
  protected params = toSignal(inject(ActivatedRoute).queryParamMap);
  protected readonly programsOpen=computed(()=>this.params()?.get('vista')==='rutinas');
  protected readonly addExercise=computed(()=>this.params()?.get('anadir')??null);
  protected readonly libraryOpen = computed(() => this.params()?.get('vista') === 'biblioteca');
  protected readonly detailDay = computed(() => this.result()?undefined:
    this.store.view()?.days.find((d) => String(d.position) === this.params()?.get('dia')),
  );
  protected readonly editDay = signal<string | null>(null);
  protected readonly query = signal('');
  protected readonly group = signal('');
  protected readonly equipment = signal('');
  protected readonly catalog = computed(() => {
    const entries = this.store.view()?.days.flatMap(day => day.entries) ?? [];
    const planned = new Map(entries.map(entry => [entry.exercise_id, entry]));
    const extra = (this.store.view()?.availableExercises??[]).filter(exercise => !planned.has(exercise.id))
      .sort((a, b) => a.name.localeCompare(b.name, 'es'))
      .map(exercise => ({exercise, exercise_id: exercise.id}));
    return [...planned.values(), ...extra];
  });
  protected readonly groups = computed(()=>[...new Set(this.catalog().map(e=>e.exercise.catalog_details?.muscle_group || '').filter(Boolean))].sort());
  protected readonly equipmentList = computed(()=>[...new Set(this.catalog().map(e=>e.exercise.catalog_details?.equipment || '').filter(Boolean))].sort());
  protected readonly libraryEntries = computed(()=>this.catalog().filter(({exercise})=>matchesExercise(exercise,this.query(),this.group(),this.equipment())));
  protected scheduleFor(id:string) {
    return this.weekdays.filter((_,i)=>this.store.view()?.week.some(w=>w.activity==='gym' && w.day_id===id && w.weekday===i+1)).map(label=>label.slice(0,3)).join(' · ');
  }
  private readonly profile = viewChild.required<ElementRef<HTMLDialogElement>>('profile');
  protected readonly profileEntry = signal<ProfileEntry|null>(null);
  private openingProfile = false;
  protected resetProfile(dialog: HTMLDialogElement) {
    // WebKit can deliver the previous close event after a new selection.
    if (!dialog.open && !this.openingProfile) this.profileEntry.set(null);
  }
  protected async openProfile(entry: ProfileEntry, event: Event) {
    const dialog = this.profile().nativeElement;
    if (dialog.open || this.openingProfile) return;
    this.openingProfile = true;
    dialog.scrollTop = 0;
    this.profileEntry.set(entry);
    try {
      await this.layers.open(dialog,event);
    } finally {
      this.openingProfile = false;
      this.resetProfile(dialog);
    }
  }
  protected todayWeekday(){return new Date().getDay()||7;}
  protected today() {
    return new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  private readonly now = signal(Date.now());
  private readonly startTime = computed(() =>
    this.mode() === 'entrenamientos' ? this.store.view()?.active?.startedAt : undefined,
  );
  protected readonly clock = computed(() =>
    elapsed(Math.max(0, Math.floor((this.now() - Date.parse(this.startTime() ?? '')) / 1000))),
  );
  protected readonly completed = computed(() => {
    const view = this.store.view();
    return view?.exercises.filter((entry) => targetReached(entry, view.sets)).length ?? 0;
  });
  constructor() {
    effect(()=>{
      const view=this.store.view();
      if(this.mode()!=='entrenamientos'||!view?.active||this.programsOpen()||this.libraryOpen())return;
      const selection=this.editing()[0];
      const id=this.params()?.get('registro');
      const last=this.last();
      if(!selection){
        if(!id && last)this.context.selection='';
        if(!id && !last && this.context.selection && view.sets.some(r=>r.id===this.context.selection)){
          void this.register(this.context.selection);
        }else if(id && last?.id===id && last.session===view.active.id){
          const rows=this.rows().get(last.entry)??[];
          this.last.set(null);
          void this.register((rows[last.index]??rows.at(-1))?.id??null);
        }
        return;
      }
      const {row,entry}=selection;
      const rows=this.rows().get(entry.id)??[];
      const index=rows.findIndex(r=>r.id===row.id);
      if(last?.id!==row.id || last.index!==index){
        this.last.set({id:row.id,entry:entry.id,index,session:row.sessionId});
        this.chosen.set(entry.id);
        this.context.selection=row.id;
      }
      if(this.advancing()!==row.id||!row.completedAt)return;
      this.advancing.set('');
      const next=[...rows.slice(index+1),...rows.slice(0,index)].find(r=>!r.completedAt);
      if(next)void this.register(next.id);
      else if(!targetReached(entry,rows) && rows.filter(r=>r.category==='normal').length<entry.min_sets*(entry.per_side?2:1))
        void this.addRow(entry.id);
      else void this.register(null);
    });
    effect(()=>{
      const pending=this.waiting();
      if(!pending)return;
      const view=this.store.view();
      if(view?.active?.id===pending.session){
        const row=view.sets.find(s=>s.id===pending.id);
        if(!row)return;
        void this.register(row.id);
      }
      this.waiting.set(null);
      this.adding.set(false);
    });
    effect((cleanup) => {
      if (!this.startTime()) return;
      this.now.set(Date.now());
      const timer = setInterval(() => this.now.set(Date.now()), 1000);
      cleanup(() => clearInterval(timer));
    });
  }
  protected readonly finishing=signal(false);
  protected readonly result=signal<Awaited<ReturnType<RoutineStore['detail']>>>(undefined);
  protected readonly confirmed=computed(()=>this.store.view()?.sets.filter(s=>s.completedAt).length??0);
  protected readonly rows=computed(()=>{
    const view=this.store.view();
    return new Map(view?.exercises.map(e=>[e.id,view.sets.filter(s=>s.snapshotId===e.id)] as const));
  });
  protected readonly chosen = signal('');
  protected readonly routeRows = computed(() => {
    const view=this.store.view();
    return view?.exercises.map((entry,index)=>{
      const rows=this.rows().get(entry.id) ?? [];
      const next=rows.find(row=>!row.completedAt);
      const target=entry.min_sets*(entry.per_side?2:1);
      const position=next?rows.indexOf(next)+1:rows.length+1;
      const done=rows.filter(row=>row.completedAt).length;
      return {entry,index,rows,next,target,position,done,reached:targetReached(entry,view.sets)};
    }) ?? [];
  });
  protected readonly current = computed(() => {
    const items=this.routeRows();
    const selected=items.find(item=>item.entry.id===this.chosen());
    if(selected && (this.editing().length || !selected.reached || selected.next)) return selected;
    const start=selected ? selected.index+1 : 0;
    return [...items.slice(start),...items.slice(0,start)].find(item=>!item.reached || item.next)
      ?? selected ?? items[0];
  });
  private readonly historySession = resource({
    params:()=>{
      const item=this.current();
      if(!item || this.editing().length)return undefined;
      return this.store.view()?.previous.find(row=>row.exerciseId===item.entry.exercise_id)?.sessionId;
    },
    loader:({params})=>this.store.detail(params),
  });
  protected readonly metrics = computed(()=>{
    const item=this.current();
    if(!item)return [];
    const format=(row:SetRecord,seconds=item.entry.min_seconds)=>{
      const unit=seconds===null?'reps':'s';
      const load=row.grams===null?'':row.grams/1000+(row.convention==='per_dumbbell'?' kg/ud.':' kg');
      const amount=row.amount===null?'':row.amount+' '+unit;
      return [load,amount].filter(Boolean).join(' × ');
    };
    const recent=item.rows.filter(row=>row.completedAt).sort((a,b)=>b.completedAt!.localeCompare(a.completedAt!))[0];
    const draft=item.next;
    const result=[];
    const history=this.lastSets(item.entry.exercise_id,this.store.view()?.previous??[]);
    const ref=history[item.position-1]??history.at(-1);
    const snapshot=ref && this.historySession.hasValue()
      ? this.historySession.value()?.exercises.find(e=>e.id===ref.snapshotId) : undefined;
    if(snapshot && format(ref,snapshot.min_seconds))
      result.push({label:'Última sesión',value:format(ref,snapshot.min_seconds)});
    if(recent)result.push({label:'Última de esta sesión',value:format(recent)});
    if(draft && format(draft))result.push({label:'Borrador',value:format(draft)});
    return result.slice(-2);
  });
  protected readonly goal = computed(()=>this.routeRows().reduce((n,e)=>n+Math.max(e.target,e.rows.length),0));
  protected async finish(id:string,status:string) {
    if(this.finishing())return;
    this.finishing.set(true);
    try {
      if(await this.store.record(id,{kind:'finish_session',status:status as EndStatus})){
        this.layers.close();
        this.top();
        this.result.set(status==='cancelled'?undefined:await this.store.detail(id).catch(()=>undefined));
      }
    } finally { this.finishing.set(false); }
  }
  protected hasResult(id:string) {
    return this.store.view()?.history.some(s=>s.id===id&&s.userId===this.result()?.session.userId);
  }
  protected readonly weekOpen = signal(false);
  protected readonly weekdays = weekdays;
  protected readonly format = prescription;
  protected compact(entry:PlannedExercise){return prescription(entry).replace('Descanso ','');}

  protected lastSets(id: string, previous: SetRecord[]) {
    const last = previous.find((row) => row.exerciseId === id);
    return last ? previous.filter((row) => row.sessionId === last.sessionId && row.exerciseId === id) : [];
  }
  protected dayName(id: string | null) {
    return this.store.view()?.days.find((day) => day.id === id)?.name ?? 'Gimnasio';
  }
}
