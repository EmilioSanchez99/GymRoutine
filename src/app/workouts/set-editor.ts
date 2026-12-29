import { DatePipe } from '@angular/common';
import { resource, effect, Component, DestroyRef, ElementRef, viewChild, viewChildren, computed, inject, input, output, signal } from '@angular/core';
import { SessionContext } from './session-context';
import type { ExerciseSnapshot } from './account-database';
import { RoutineStore } from './routine-store';
import { comparable, conventionLabels, totals, type Convention, type Edit, type VisibleSet, type SetDetail, type SetPatch, type SetRecord } from './set-record';
import { RecordValue, WorkInputs } from './work-inputs';

import { Action } from '../ui/atelier/primitives';
import { RoutedSheets } from '../ui/atelier/routed-sheets';

export function previousFor(row:SetRecord, previous:SetRecord[]) {
  if (row.convention === 'machine' && !row.equipment.trim()) return undefined;
  const matches = previous.filter(s => comparable(row,s));
  const last = matches.filter(s => s.sessionId === matches[0]?.sessionId);
  return last.find(s => s.position === row.position) ?? last.at(-1);
}

@Component({
  selector: 'app-set-editor', imports: [DatePipe, WorkInputs, RecordValue, Action],
  templateUrl:'./set-editor.html', styleUrl:'./set-editor.scss'
})
export class SetEditor {
  constructor(){
    effect(()=>{if(this.resetTransition())this.moving.set(false);});
    const stop=()=>this.cancelPress();
    window.addEventListener('blur',stop);
    inject(DestroyRef).onDestroy(()=>window.removeEventListener('blur',stop));
    for(const name of ['scroll','pagehide','visibilitychange'])window.addEventListener(name,stop,true);
    inject(DestroyRef).onDestroy(()=>{
      stop();
      for(const name of ['scroll','pagehide','visibilitychange'])window.removeEventListener(name,stop,true);
    });
    const host=inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const viewport=window.visualViewport;
    const adjust=()=>{
      const bottom=viewport && viewport.scale===1 ? Math.max(0,innerHeight-viewport.height-viewport.offsetTop) : 0;
      host.style.setProperty('--keyboard',bottom+'px');
    };
    adjust();
    viewport?.addEventListener('resize',adjust);
    viewport?.addEventListener('scroll',adjust);
    inject(DestroyRef).onDestroy(()=>{
      viewport?.removeEventListener('resize',adjust);
      viewport?.removeEventListener('scroll',adjust);
    });
  }
  readonly siblings=input.required<SetDetail[]>();
  readonly target=input.required<number>();
  readonly adding=input(false);
  readonly selectRow=output<string>();
  readonly add=output<void>();
  readonly leave=output<void>();
  readonly resetTransition=input(false);
  readonly advance=output<string>();
  protected readonly moving=signal(false);
  protected readonly total=computed(()=>Math.max(this.target(),this.siblings().length));
  protected readonly duration=computed(()=>{
    const seconds=this.row().pauses?.at(-1)?.seconds ?? 0;
    return this.pad(Math.floor(seconds/60))+':'+this.pad(seconds%60);
  });
  protected readonly done=computed(()=>this.siblings().filter(r=>r.completedAt).length);
  protected readonly planned=computed(()=>{
    const next=this.siblings().length+1;
    return Array.from({length:Math.min(5,Math.max(0,this.target()-next+1))},(_,i)=>next+i);
  });
  protected readonly pad=(n:number)=>String(n).padStart(2,'0');
  protected readonly goal=computed(()=>{
    const e=this.entry(), first=e.min_seconds??e.min_reps, last=e.max_seconds??e.max_reps;
    return String(first)+(first===last?'':'–'+last)+(this.timed()?' s':' reps');
  });
  protected readonly layers=inject(RoutedSheets);
  private readonly options=viewChild.required<ElementRef<HTMLDialogElement>>('options');
  private readonly trigger=viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  protected readonly panel=signal<'main'|'drop'|'rest'>('main');
  protected open(event:Event) {
    this.cancelPress();
    this.switchTo('main');
    return this.layers.open(this.options().nativeElement,event);
  }
  protected switchTo(page:'main'|'drop'|'rest'){
    this.panel.set(page);
    const dialog=this.options().nativeElement;
    dialog.scrollTop=0;
    dialog.querySelector('button')?.focus();
  }
  private readonly confirmDialog=viewChild.required<ElementRef<HTMLDialogElement>>('deletion');
  protected readonly victimNumber=signal(0);
  protected readonly victim=signal<SetDetail|null>(null);
  protected readonly deleting=signal(false);
  protected readonly deleteError=signal('');
  private press?:ReturnType<typeof setTimeout>;
  private origin?:{x:number;y:number;id:number};
  private consumed=false;
  protected cancelPress(){
    clearTimeout(this.press);
    this.origin=undefined;
  }
  protected hold(event:PointerEvent,part:SetDetail){
    this.cancelPress();
    this.consumed=false;
    if(event.button!==0||!event.isPrimary)return;
    const target=event.currentTarget as HTMLElement;
    this.origin={x:event.clientX,y:event.clientY,id:event.pointerId};
    this.press=setTimeout(()=>{
      if(!target.isConnected||this.life.destroyed)return;
      this.consumed=true;
      this.cancelPress();
      target.focus({preventScroll:true});
      this.ask(part);
    },550);
  }
  protected move(event:PointerEvent){
    const p=this.origin;
    if(p&&(p.id!==event.pointerId||Math.hypot(event.clientX-p.x,event.clientY-p.y)>10))this.cancelPress();
  }
  protected contextMenu(event:Event,part:SetDetail){
    event.preventDefault();
    this.cancelPress();
    this.consumed=true;
    this.ask(part);
  }
  protected pick(event:MouseEvent,id:string){
    if(!this.consumed||event.detail===0)this.selectRow.emit(id);
    this.consumed=false;
  }
  protected ask(part:SetDetail){
    if(this.confirming()||this.deleting()||this.confirmDialog().nativeElement.open)return;
    this.deleteError.set('');
    this.victimNumber.set(this.siblings().findIndex(s=>s.id===part.id)+1);
    this.victim.set(part);
    this.confirmDialog().nativeElement.showModal();
  }
  protected state(part:SetDetail){
    this.context.revision();
    const weight=this.context.draft(part.id+'grams')??(part.grams===null?'':String(part.grams/1000));
    const qty=this.context.draft(part.id+'amount')??String(part.amount??'');
    const changed=!!['rir','rpe','pause','extra'].some(k=>this.context.draft(part.id+k)!==undefined&&this.check(k,this.context.draft(part.id+k)??''))||weight!==(part.grams===null?'':String(part.grams/1000))||qty!==String(part.amount??'');
    const filled=!!(weight||qty);
    const complete=part.completedAt&&!changed;
    return {icon:complete?'✓':filled?'◐':'○',label:complete?'Completada':filled?'Borrador':'Pendiente',
      values:filled?(weight||'—')+' × '+(qty||'—'):'Pendiente'};
  }
  protected async remove(){
    const part=this.victim();
    if(!part||this.deleting())return;
    this.deleting.set(true);
    try{
      await this.pending;
      if(this.life.destroyed||this.store.view()?.active?.id!==part.sessionId)return;
      const ok=await this.store.record(part.sessionId,{kind:'remove_set',setId:part.id,snapshotId:this.entry().id,expected:part});
      if(!ok){this.deleteError.set(this.store.error()||'No se pudo eliminar la serie.');return;}
      this.context.forget([part.id,...part.drops.map(d=>d.id)]);
      if(!this.life.destroyed){
        this.confirmDialog().nativeElement.close();
        if(this.options().nativeElement.open)this.layers.close();
      }
    }finally{this.deleting.set(false);}
  }
  readonly row = input.required<SetDetail>();
  readonly entry = input.required<ExerciseSnapshot>();
  readonly index = input.required<number>();
  readonly previous = input.required<SetRecord[]>();
  protected readonly store = inject(RoutineStore);

  protected readonly labels = conventionLabels;
  protected readonly conventions = Object.keys(conventionLabels) as Convention[];
  protected readonly categories = ['normal','calentamiento','aproximación'] as const;
  protected readonly timed = computed(() => this.entry().min_seconds !== null);
  protected readonly weightLabel = computed(() => this.row().convention === 'bodyweight' ? 'Lastre (kg)' :
    this.row().convention === 'per_dumbbell' ? 'Kg por mancuerna' : 'Peso (kg)');
  protected readonly sum = computed(() => totals(this.row(),this.timed()));
  protected readonly previousSession = computed(() =>
    this.previous().find(set=>set.exerciseId===this.entry().exercise_id)?.sessionId);
  protected readonly historyOpen = signal(false);
  protected readonly historyDetail = resource({
    params:()=>this.historyOpen() ? this.previousSession() : undefined,
    loader:({params})=>this.store.detail(params),
  });
  protected readonly historyRows = computed(()=>{
    if(!this.historyDetail.hasValue()) return [];
    const detail=this.historyDetail.value();
    if(!detail || detail.session.id!==this.previousSession()) return [];
    return detail.exercises.filter(entry=>entry.exercise_id===this.entry().exercise_id)
      .flatMap(entry=>detail.sets.filter(set=>set.snapshotId===entry.id && set.completedAt)
        .map(set=>({set,unit:entry.min_seconds===null?'reps':'s'})));
  });
  protected readonly reference = computed(()=>previousFor(this.row(),this.previous()));
  protected convention(value: string) { return value as Convention; }
  protected sideValue(value: string) { return value as SetRecord['side']; }
  protected categoryValue(value: string) { return value as SetRecord['category']; }
  protected readonly feedback = signal<{target: string; text: string} | null>(null);
  protected readonly confirming = signal(false);

  private readonly context = inject(SessionContext);
  private readonly inputs = viewChildren(WorkInputs);
  private readonly form = viewChild.required<ElementRef<HTMLFormElement>>('form');
  private readonly life = inject(DestroyRef);
  protected readonly issues = signal<Record<string,string>>({});
  protected readonly technique = signal(0);

  protected value(key:string, fallback:number|null=null) {
    this.technique();
    return this.context.draft(this.row().id+key) ?? fallback;
  }

  private check(key:string,text:string) {
    const n=Number(text.replace(',','.'));
    if(!text.trim())return '';
    if(key==='rir')return /^\d+$/.test(text)&&n<=10?'':'Indica un RIR entero entre 0 y 10.';
    if(key==='rpe')return /^\d+(?:[.,][05])?$/.test(text)&&n>=1&&n<=10?'':'Indica un RPE de 1 a 10 en pasos de 0,5.';
    return /^\d+$/.test(text)&&Number.isSafeInteger(n)&&n>0?'':'Indica un entero mayor que 0.';
  }

  protected change(key:string,text:string) {
    this.context.remember(this.row().id+key,text);
    this.technique.update(n=>n+1);
    const message=this.check(key,text);
    this.issues.update(errors=>({...errors,[key]:message}));
    if(!message&&(key==='rir'||key==='rpe'))
      void this.patch({[key]:text.trim()?Number(text.replace(',','.')):null});
  }

  protected usePrevious(ref:SetRecord) {
    this.inputs()[0].copy(ref.grams,ref.amount);
    void this.patch({grams:ref.grams,amount:ref.amount});
  }

  private focusError() {
    const form=this.form().nativeElement;
    requestAnimationFrame(()=>{
      if(!form.isConnected)return;
      const field=form.querySelector<HTMLElement>(this.issues()['side']?'[name=side]':'[aria-invalid=true]');
      if(!field)return;
      const dialog=this.options().nativeElement;
      if(dialog.contains(field)){
        if(!dialog.open)this.trigger().nativeElement.click();
        this.panel.set(field.closest('.drops')?'drop':field.closest('.pause')?'rest':'main');
        const focus=()=>requestAnimationFrame(()=>field.focus());
        if(dialog.open)focus();
        else {
          const observer=new MutationObserver(()=>{observer.disconnect();focus();});
          observer.observe(dialog,{attributes:true,attributeFilter:['open']});
          this.life.onDestroy(()=>observer.disconnect());
        }
      } else if(dialog.open) {
        dialog.addEventListener('close',()=>field.focus(),{once:true});
        this.layers.close();
      } else field.focus();
    });
  }

  private visible(edit:Extract<Edit,{kind:'toggle_drop'|'toggle_set'}>):VisibleSet|null {
    const row=this.row();
    const form=this.form().nativeElement;
    const convention=this.convention(form.querySelector<HTMLSelectElement>('[name=equipment]')?.value??row.convention);
    const side=this.sideValue(form.querySelector<HTMLSelectElement>('[name=side]')?.value??row.side);
    const issues:Record<string,string>={};

    if(this.entry().per_side&&!side)issues['side']='Elige el lado de esta serie.';
    for(const key of ['rir','rpe','pause','extra']){
      const text=form.querySelector<HTMLInputElement>('[name='+key+']')!.value;
      issues[key]=this.check(key,text);
      if((key==='pause'||key==='extra')&&text&&!issues[key])issues[key]='Añade el tramo o vacía ambos campos.';
    }
    this.issues.set(issues);
    const work:VisibleSet['work']=[];
    const fields=this.inputs();
    const last=edit.kind==='toggle_set'?fields.length-1:fields.findIndex(f=>f.draftKey()===edit.dropId);
    for(const input of fields.slice(0,last+1)){
      const part=input.validate(convention==='bodyweight');
      if(part) work.push({id:input.draftKey(),grams:part.grams,amount:part.amount});
    }
    if(last<0||work.length!==last+1||Object.values(issues).some(Boolean)){
      this.focusError();
      return null;
    }
    return {work,convention,side};
  }

  private pending:Promise<boolean>=Promise.resolve(true);
  protected async edit(edit: Edit) {
    if (this.confirming()||this.deleting()||this.moving()) return false;
    if (edit.kind !== 'toggle_set' && edit.kind !== 'toggle_drop') {
      const session=this.row().sessionId;
      this.pending=this.pending.then(()=>{
        if(this.store.view()?.active?.id!==session)return false;
        return this.store.record(session,edit);
      });
      return this.pending;
    }
    this.confirming.set(true);
    this.feedback.set(null);
    try {
      if(edit.completed) {
        const visible=this.visible(edit);
        if(!visible)return false;
        edit={...edit,visible};
      }
      const ready=await this.pending;
      if(this.life.destroyed)return false;
      const saved=ready && await this.store.record(this.row().sessionId,edit);
      if (!saved && !this.life.destroyed) {
        this.feedback.set({target:edit.kind==='toggle_drop'?edit.dropId:'set',
          text: this.store.error() || 'Revisa y vuelve a introducir el último cambio.'});
      }
      return saved;
    } finally {
      this.confirming.set(false);
    }
  }

  protected patch(patch: SetPatch) {
    this.context.lastCommit=0;
    this.issues.update(e=>({...e,...('convention' in patch?{equipment:''}:{}),...('side' in patch?{side:''}:{})}));
    return this.edit({kind:'edit_set',setId:this.row().id,patch});
  }
  protected async addPause(pause:HTMLInputElement,amount:HTMLInputElement){
    const errors={pause:this.check('pause',pause.value)||(!pause.value?'Indica la pausa.':''),
      extra:this.check('extra',amount.value)||(!amount.value?'Indica el trabajo.':'')};
    this.issues.update(e=>({...e,...errors}));
    if(errors.pause||errors.extra){this.focusError();return;}
    if(await this.patch({pauses:[...(this.row().pauses??[]),{seconds:Number(pause.value),amount:Number(amount.value)}]})&&!this.life.destroyed){
      pause.value=amount.value='';
      this.change('pause','');this.change('extra','');
    }
  }
  protected removePause(index:number){void this.patch({pauses:this.row().pauses?.filter((_,i)=>i!==index)});}
  protected async reopen(){
    if(!this.row().completedAt)return;
    if(await this.edit({kind:'toggle_set',setId:this.row().id,completed:false}) && !this.life.destroyed)
      this.layers.close();
  }
  protected async toggle(event:Event) {
    if(this.moving()||this.confirming()||this.adding()||(event instanceof MouseEvent && event.detail>1)||('repeat' in event&&event.repeat))return;
    // El componente cambia de ID al avanzar. Un segundo toque puede llegar al nuevo botón.
    if(this.context.lastCommit && performance.now()-this.context.lastCommit<450 && event instanceof MouseEvent && event.detail>0)return;
    if(this.row().completedAt){
      if(!await this.pending || this.life.destroyed || !this.row().completedAt)return;
      if(!this.visible({kind:'toggle_set',setId:this.row().id,completed:true}))return;
      const next=this.siblings()[this.index()];
      if(next)this.selectRow.emit(next.id);
      else this.leave.emit();
      return;
    }
    if(await this.edit({kind:'toggle_set',setId:this.row().id,completed:true}) && !this.life.destroyed){
      this.context.lastCommit=performance.now();
      this.moving.set(true);
      this.advance.emit(this.row().id);
    }
  }
}
