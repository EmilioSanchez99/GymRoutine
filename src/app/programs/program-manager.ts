import { validLink } from './share-destination';
import { RoutedSheets } from '../ui/atelier/routed-sheets';
import { Action } from '../ui/atelier/primitives';
import { toSignal } from '@angular/core/rxjs-interop';
import { Location } from '@angular/common';
import { computed, effect } from '@angular/core';
import { QuickShare } from './quick-share';
import { matchesExercise } from './catalog-search';
import {
  Component,
  inject,
  input, output,
  signal,
  OnInit,
  ElementRef,
  viewChild,
  TemplateRef,
  afterNextRender,
  Injector,
} from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { RoutineStore } from '../workouts/routine-store';
import { weekdays } from '../workouts/month-plan';
import type { Exercise } from '../workouts/account-database';
import {
  mixedWeek, newProgram,
  newDay,
  newTarget,
  duplicateDay,
  duplicateProgram,
  orderedProgram,
  type Program,
  type ProgramDay,
  type Target,
  type LibraryRow,
  type ProgramDraft,
} from './program';
import {
  privateExercise,
  writeLibrary,
  rebaseLibrary,
  loadProgramDraft,
  saveProgramDraft,
  clearProgramDraft,
} from './program-repository';
import { ProgramTargetEditor } from './target-editor';

@Component({
  selector: 'app-program-manager',
  imports: [Action, IonIcon, NgTemplateOutlet, FormsModule, RouterLink, ProgramTargetEditor, QuickShare],
  templateUrl: './program-manager.html',
  styleUrl: './program-manager.scss',
})
export class ProgramManager implements OnInit {
  protected readonly mixedWeek = mixedWeek;
  readonly consult = output<{entry:{exercise:Exercise; exercise_id:string}; event:Event}>();
  private readonly injector = inject(Injector);
  private pickerOffset = 0;
  readonly newExercise = input(false);
  readonly addExercise = input<string | null>(null);
  protected readonly store = inject(RoutineStore);
  protected readonly sharingId = signal('');
  protected shareConflict(p: Program) {
    const ids = new Set([p.id, ...p.days.flatMap(d => d.entries.map(e => e.exercise_id))]);
    return this.view.libraryConflicts.some(record => ids.has(record.id));
  }
  readonly exerciseRow = input.required<TemplateRef<{ $implicit: Target & {exercise: Exercise} }>>();
  protected readonly layers = inject(RoutedSheets);
  private readonly location = inject(Location);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap);
  protected readonly selected = computed(()=>this.store.view()?.programs.find(p=>p.id===this.params()?.get('rutina')));
  protected readonly selectedDay = computed(()=>this.selected()?.days.find(d=>d.id===this.params()?.get('entreno')));
  protected readonly personal = computed(()=>this.params()?.get('personales')==='1');
  protected readonly weekFor = signal('');
  protected readonly starting = signal(false);
  private readonly positions = new Map<string,{scroll:number;focus:string}>();
  protected readonly level = computed(()=>this.params()?.get('entreno') || this.params()?.get('rutina') || (this.personal()?'personal':'list'));
  private baseline = '';
  private editorPosition = 0;
  protected readonly exitError = signal('');
  private readonly exitSheet = viewChild.required<ElementRef<HTMLDialogElement>>('exitSheet');

  constructor(){
    let previous = '';
    effect(()=>{
      const key=this.level();
      if(previous && previous!==key) this.restore(key);
      previous=key;
    });
  }
  private restore(key:string, scroll?:number){
    afterNextRender(()=>{
      const host:HTMLElement=this.host.nativeElement;
      const main=host.closest('main');
      const saved=this.positions.get(key);
      const target=saved && scroll===undefined ? document.getElementById(saved.focus) : null;
      (target ?? host.querySelector<HTMLElement>('h1'))?.focus({preventScroll:true});
      // Esperar al ajuste de la cabecera y al retorno del historial del navegador.
      requestAnimationFrame(()=>{
        if(main?.isConnected && host.isConnected && this.level()===key){
          main.scrollTo({top:scroll ?? saved?.scroll ?? 0,behavior:'instant'});
        }
      });
    },{injector:this.injector});
  }
  protected visit(focus:string,routine?:string,day?:string){
    this.positions.set(this.level(),{scroll:this.host.nativeElement.closest('main')?.scrollTop??0,focus});
    void this.router.navigate(['/entrenamientos'],{queryParams:{vista:'rutinas',rutina:routine,entreno:day,personales:routine?undefined:1},state:{programParent:this.level()}});
  }
  protected up(){
    const parent=this.selectedDay()?this.selected()?.id:undefined;
    if(history.state?.programParent===(parent??'list')) this.location.back();
    else void this.router.navigate(['/entrenamientos'],{queryParams:{vista:'rutinas',rutina:parent},replaceUrl:true});
  }
  protected dayLabels(p:Program,d:ProgramDay){
    return this.weekdays.filter((_,i)=>p.week.some(w=>w.activity==='gym'&&w.day_id===d.id&&w.weekday===i+1))
      .map(w=>w.slice(0,3)).join(' · ');
  }
  protected range(min:number|null,max:number|null){
    return min===max ? String(min??'—') : (min??'—')+'–'+(max??'—');
  }
  protected plannedSets(d:ProgramDay){
    const low=d.entries.reduce((n,e)=>n+e.min_sets,0),high=d.entries.reduce((n,e)=>n+e.max_sets,0);
    return this.range(low,high);
  }
  protected withExercise(entry:Target){
    const exercise=this.exercise(entry.exercise_id);
    return exercise?{...entry,exercise}:null;
  }
  protected weekLabel(d:ProgramDay){
    return this.dayLabels(this.program,d) || 'Seleccionar días';
  }
  private readonly router = inject(Router);
  private readonly db = this.store.accountForTraining()!;
  protected readonly weekdays = weekdays;
  protected draft: ProgramDraft | null = null;
  protected pendingDraft: ProgramDraft | null = null;
  protected quick = false;
  protected message = signal('');
  protected messageLevel = 'list';
  protected failure = signal('');
  protected busy = false;
  protected ready = signal(false);
  protected search = '';
  protected muscle = '';
  protected equipment = '';
  protected readonly importing = signal(false);
  protected readonly invalidLink = signal(false);
  protected previewLink(value: string) {
    this.invalidLink.set(true);
    try {
      const url = new URL(value.trim(), location.origin);
      const token = url.hash.slice(1);
      if (url.origin !== location.origin || url.pathname !== '/r' || !validLink(token)) return;
      this.invalidLink.set(false);
      void this.router.navigate(['/r'], {fragment:token});
    } catch { return; }
  }
  protected readonly goals = ['Hipertrofia', 'Fuerza', 'Resistencia', 'General'];
  protected readonly modal = signal<'picker' | 'day' | 'entry' | 'personal' | null>(null);
  protected readonly entry = signal<Target | null>(null);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private returnToPicker = false;
  protected replacing: Target | null = null;
  protected show(kind: NonNullable<ReturnType<typeof this.modal>>) {
    const previous = this.modal();
    if (previous === kind) return;
    if (previous === 'picker') this.pickerOffset = this.dialog().nativeElement.scrollTop;
    this.modal.set(kind);
    const dialog = this.dialog().nativeElement;
    if (!dialog.open) dialog.showModal();
    afterNextRender(
      () => {
        dialog.querySelector<HTMLElement>('#modal-heading')?.focus({ preventScroll: true });
        dialog.scrollTop = kind === 'picker' ? this.pickerOffset : 0;
      },
      { injector: this.injector },
    );
  }
  protected dismiss() {
    if ((this.modal() === 'personal' && this.returnToPicker))
      this.show('picker');
    else this.close();
  }
  protected close() {
    this.dialog().nativeElement.close();
    this.modal.set(null);
    this.deleting = '';
  }
  protected selectDay(index: number) {
    this.draft!.index = index;
    this.persist();
  }
  protected editDay(index: number) {
    this.selectDay(index);
    this.show('day');
  }
  protected openPicker(replacing: Target | null = null) {
    this.pickerOffset = 0;
    this.replacing = replacing;
    this.search = this.muscle = this.equipment = '';
    this.show('picker');
  }
  protected choose(x: Exercise) {
    if (!this.day) return;
    if (this.replacing) {
      Object.assign(this.replacing, newTarget(this.day, x));
      this.persist();
      this.entry.set(this.replacing);
      this.replacing = null;
      this.show('entry');
    } else if (!this.hasExercise(x.id)) {
      this.day.entries.push(newTarget(this.day, x));
      this.persist();
      this.show('picker');
    }
  }
  protected hasExercise(id: string) {
    return this.day?.entries.some((e) => e.exercise_id === id) ?? false;
  }
  protected exercise(id: string) {
    return this.exercises.find((x) => x.id === id);
  }
  protected deleting = '';

  protected custom = privateExercise('', '', '', '', 'reps', '', 'variant');
  protected customVersion = 0;
  protected confirmDiscard = false;
  protected get view() {
    return this.store.view()!;
  }
  protected get day() {
    return this.draft?.program.days[this.draft.index];
  }
  protected get program() {
    return this.draft!.program;
  }
  protected get editingExisting() {
    return this.view.programs.some((p) => p.id === this.program.id);
  }
  protected get exercises() {
    return this.view.availableExercises;
  }
  protected hasPersonal(){return this.exercises.some(e=>e.catalog_details?.personal);}
  protected get groups() {
    return [...new Set(this.exercises.map((e) => e.catalog_details?.muscle_group).filter(Boolean))].sort();
  }
  protected get equipmentList() {
    return [...new Set(this.exercises.map((e) => e.catalog_details?.equipment).filter(Boolean))].sort();
  }
  protected filtered() {
    return this.exercises.filter((exercise) =>
      matchesExercise(exercise, this.search, this.muscle, this.equipment),
    );
  }
  protected name(id: string) {
    return this.exercises.find((e) => e.id === id)?.name ?? this.archivedName(id) ?? 'Ejercicio archivado';
  }
  private archivedName(id: string) {
    const value = this.view.libraryRecords.find((r) => r.id === id)?.value;
    return value?.kind === 'exercise' ? value.exercise.name : undefined;
  }
  protected version(id: string) {
    return this.view.libraryRecords.find((r) => r.id === id)?.version ?? 0;
  }
  async ngOnInit() {
    try {
      this.pendingDraft = await loadProgramDraft(this.db);
      if (this.addExercise()) {
        const dest =
          this.view.programs.find((p) => p.id === this.view.selectedProgram) ?? this.view.programs[0];
        if (dest) this.destination(dest.id);
        else if (!this.pendingDraft) this.edit();
      }
    } catch {
      this.failure.set('No se pudo recuperar el borrador.');
    }
    this.ready.set(true);
    if(this.newExercise()) this.editCustom();
  }
  private fingerprint(){
    return JSON.stringify([this.draft?.program,this.draft?.activate]);
  }
  private enterEditor(){
    this.editorPosition=this.host.nativeElement.closest('main')?.scrollTop??0;
    this.weekFor.set('');
    this.exitError.set('');
    this.restore(this.level(),0);
  }
  protected askToLeave(event:Event){
    if(this.busy || this.exitSheet().nativeElement.open)return;
    if(this.fingerprint()===this.baseline){
      this.draft=null;
      this.restore(this.level(),this.editorPosition);
      return;
    }
    this.exitError.set('');
    void this.layers.open(this.exitSheet().nativeElement,event);
  }
  protected outside(event:MouseEvent){
    const el=this.exitSheet().nativeElement;
    const r=el.getBoundingClientRect();
    if(event.target===el && (event.clientY<r.top||event.clientY>r.bottom||event.clientX<r.left||event.clientX>r.right))this.layers.close();
  }
  protected leave(keep:boolean){
    if(!this.draft || this.busy || !this.exitSheet().nativeElement.open)return;
    this.exitError.set('');
    if(keep){
      if(!this.persist()){
        this.exitError.set(this.failure());
        return;
      }
    }else if(!this.discard()){
      this.exitError.set(this.failure());
      return;
    }
    this.draft=null;
    this.layers.close();
    this.restore(this.level(),this.editorPosition);
  }
  protected persist():boolean {
    if (!this.draft || this.quick) return false;
    try {
      if(this.fingerprint()===this.baseline){
        if(this.draft.stamp) clearProgramDraft(this.db,this.draft.stamp);
        delete this.draft.stamp;
        this.pendingDraft=null;
      }else{
        saveProgramDraft(this.db,this.draft);
        this.pendingDraft=structuredClone(this.draft);
      }
      this.failure.set('');
      return true;
    } catch {
      this.failure.set('No se pudo guardar el borrador en este dispositivo.');
      return false;
    }
  }
  protected edit(source?: Program) {
    if (this.pendingDraft && !this.draft) {
      this.messageLevel=this.level();
      this.message.set('Continúa o descarta el borrador guardado antes de empezar otra edición.');
      return;
    }
    const program = source ? structuredClone(source) : newProgram();
    this.quick = false;
    this.draft = {
      program,
      step: 1,
      index: 0,
      version: this.version(program.id),
      activeVersion: this.version(this.db.owner),
      activate: this.view.selectedProgram === program.id,
    };
    this.message.set('');
    this.failure.set('');
    this.baseline=this.fingerprint();
    this.enterEditor();
  }
  protected destination(id: string) {
    const p = this.view.programs.find((r) => r.id === id);
    if (!p) return;
    this.quick = true;
    this.draft = {
      program: structuredClone(p),
      index: 0,
      step: 3,
      version: this.version(id),
      activeVersion: this.version(this.db.owner),
      activate: false,
    };
    this.quickDay(0);
  }
  protected quickDay(index: number) {
    const p = this.view.programs.find((r) => r.id === this.program.id);
    const exercise = this.exercises.find((e) => e.id === this.addExercise());
    if (!p?.days[index] || !exercise) {
      this.failure.set('El destino o el ejercicio ya no está disponible.');
      this.draft = null;
      this.quick = false;
      return;
    }
    this.draft!.program = structuredClone(p);
    this.draft!.index = index;
    this.draft!.program.days[index].entries.push(newTarget(this.draft!.program.days[index], exercise));
  }
  protected resume() {
    this.draft = structuredClone(this.pendingDraft);
    this.confirmDiscard = false;
    this.baseline='';
    this.quick=false;
    this.enterEditor();
  }
  protected discard() {
    try {
      clearProgramDraft(this.db, this.pendingDraft?.stamp);
      this.pendingDraft = null;
      this.draft = null;
      this.confirmDiscard = false;
      this.failure.set('');
      this.messageLevel=this.level();
      this.message.set('Borrador descartado.');
      return true;
    } catch {
      this.failure.set('No se pudo descartar el borrador.');
      return false;
    }
  }
  protected addDay() {
    const day = newDay(this.db.owner, this.program);
    if (!this.program.days.length && this.addExercise()) {
      const e = this.exercises.find((x) => x.id === this.addExercise());
      if (e) day.entries.push(newTarget(day, e));
    }
    this.program.days.push(day);
    this.editDay(this.program.days.length - 1);
  }
  protected copyDay(d: ProgramDay) {
    const copy = duplicateDay(d, this.program.id);
    copy.name += ' (copia)';
    this.program.days.push(copy);
    void this.persist();
  }
  protected removeDay(d: ProgramDay) {
    this.program.days = this.program.days.filter((x) => x.id !== d.id);
    this.program.week = this.program.week.filter((s) => s.day_id !== d.id);
    this.draft!.index = 0;
    void this.persist();
  }
  protected move<T>(rows: T[], index: number, delta: number) {
    const next = index + delta;
    if (next < 0 || next >= rows.length) return;
    [rows[index], rows[next]] = [rows[next], rows[index]];
    void this.persist();
  }
  protected copyEntry(e: Target, target: string) {
    const d = this.program.days.find((x) => x.id === target);
    if (d) {
      d.entries.push({ ...e, id: crypto.randomUUID(), day_id: d.id });
      void this.persist();
    }
  }
  protected scheduled(day: string, weekday: number) {
    return this.program.week.some((w) => w.day_id === day && w.weekday === weekday);
  }
  protected schedule(d: ProgramDay, weekday: number, enabled: boolean) {
    if (enabled && !this.scheduled(d.id, weekday))
      this.program.week.push({
        id: crypto.randomUUID(),
        user_id: this.db.owner,
        day_id: d.id,
        weekday,
        position: 1 + this.program.week.filter((s) => s.weekday === weekday).length,
        activity: 'gym',
        detail: '',
      });
    if (!enabled)
      this.program.week = this.program.week.filter((s) => s.day_id !== d.id || s.weekday !== weekday);
    void this.persist();
  }
  protected async start(id: string) {
    if (this.view.active && this.view.active.dayId !== id) {
      this.failure.set('Hay un entrenamiento en curso. Finalízalo antes de iniciar otro.');
      return;
    }
    if(this.starting())return;
    this.starting.set(true);
    try {
      if(await this.store.start(id)) await this.router.navigateByUrl('/entrenamientos');
    } finally { this.starting.set(false); }
  }
  protected slots(p: Program) {
    return (
      this.weekdays
        .filter((_, i) => p.week.some((s) => s.weekday === i + 1 && s.activity === 'gym'))
        .join(', ') || 'Sin planificación semanal'
    );
  }
  protected count(p: Program) {
    return p.days.reduce((n, d) => n + d.entries.length, 0);
  }
  protected async saveRows(rows: LibraryRow[], clear = false) {
    if (this.busy) return false;
    this.busy = true;
    this.failure.set('');
    try {
      const stamp = clear ? this.draft?.stamp : undefined;
      await writeLibrary(this.db, rows, stamp);
      if (stamp) clearProgramDraft(this.db, stamp);
      this.store.syncNow();
      this.messageLevel=this.level();
      this.message.set('Guardado en este dispositivo.');
      return true;
    } catch (e) {
      this.failure.set(e instanceof Error ? e.message : 'No se pudo guardar.');
      return false;
    } finally {
      this.busy = false;
    }
  }
  protected async saveAsCopy() {
    const draft = this.draft;
    if (!draft) return;
    const copy = duplicateProgram(draft.program);
    if (
      await this.saveRows(
        [{ id: copy.id, version: 0, value: { kind: 'program', program: copy, archived: false } }],
        true,
      )
    ) {
      this.pendingDraft = null;
      this.draft = null;
    }
  }
  protected async save() {
    const draft = this.draft;
    if (!draft) return;
    const p = orderedProgram(draft.program);
    const rows: LibraryRow[] = [
      { id: p.id, version: draft.version, value: { kind: 'program', program: p, archived: false } },
    ];
    if (!this.quick && draft.activate && this.view.selectedProgram !== p.id)
      rows.push({
        id: this.db.owner,
        version: draft.activeVersion,
        value: { kind: 'active', selected: p.id },
      });
    if (!this.quick && !draft.activate && this.view.selectedProgram === p.id)
      rows.push({
        id: this.db.owner,
        version: draft.activeVersion,
        value: { kind: 'active', selected: null },
      });
    if (await this.saveRows(rows, !this.quick)) {
      if (!this.quick) this.pendingDraft = null;
      this.draft = null;
      if (this.quick) await this.router.navigate(['/entrenamientos'], { queryParams: { vista: 'rutinas' } });
      this.quick = false;
    }
  }
  protected async duplicate(p: Program) {
    const copy = duplicateProgram(p);
    await this.saveRows([
      { id: copy.id, version: 0, value: { kind: 'program', program: copy, archived: false } },
    ]);
  }
  protected async activate(id: string | null) {
    await this.saveRows([
      { id: this.db.owner, version: this.version(this.db.owner), value: { kind: 'active', selected: id } },
    ]);
  }
  protected async archive(p: Program) {
    if (
      await this.saveRows([
        { id: p.id, version: this.version(p.id), value: { kind: 'program', program: p, archived: true } },
      ])
    )
      this.deleting = '';
  }
  protected editCustom(e?: Exercise) {
    this.custom = e ? structuredClone(e) : privateExercise('', '', '', '', 'reps', '', 'variant');
    this.customVersion = this.version(this.custom.id);
    this.returnToPicker = this.modal() === 'picker';
    this.show('personal');
  }
  protected async saveCustom(archived = false) {
    const e = this.custom;
    const d = e.catalog_details!;
    const exercise = privateExercise(
      e.name,
      d.muscle_group,
      (d.secondary_muscles ?? []).join(', '),
      d.equipment ?? '',
      d.measure ?? 'reps',
      e.technique,
      e.weight_convention,
      e.id,
    );
    if (
      await this.saveRows([
        { id: e.id, version: this.customVersion, value: { kind: 'exercise', exercise, archived } },
      ])
    ) {
      this.deleting = '';
      if (this.returnToPicker && !archived) {
        this.choose(exercise);
      } else this.close();
    }
  }
  protected async resolve(row: LibraryRow, useRemote: boolean) {
    try {
      await rebaseLibrary(this.db, row, useRemote);
      this.store.syncNow();
    } catch (e) {
      this.failure.set(String(e));
    }
  }
}
