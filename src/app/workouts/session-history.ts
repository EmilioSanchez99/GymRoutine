import { Component, computed, inject, signal } from '@angular/core';
import { trashOutline } from 'ionicons/icons';
import type { SessionSnapshot } from './account-database';
import { RouterLink } from '@angular/router';
import { IonIcon } from '@ionic/angular';
import { ProgressStore } from '../progress/progress-store';
import { groupBy } from '../progress/statistics';
import type { AccountDatabase } from './account-database';
import { RoutineStore } from './routine-store';
import { conventionLabels, statusLabels, totals } from './set-record';
import { elapsed } from './session-detail';
export { elapsed };

@Component({
  host: {'(document:pointerdown)':'outside($event)', '(document:keydown.escape)':'closeActions()'},
  selector: 'app-session-history', imports: [RouterLink, IonIcon],
  templateUrl: './session-history.html', styleUrl: './session-history.scss',
})
export class SessionHistory {
  protected readonly candidate = signal<SessionSnapshot|undefined>(undefined);
  protected readonly message = signal('');
  protected readonly trash = trashOutline;
  protected readonly revealed = signal('');
  protected readonly busy = signal('');
  protected readonly offset = signal(0);
  protected readonly moving = signal('');
  private drag?: {id:string; pointer:number; x:number; y:number; base:number};
  private suppress = '';
  protected closeActions() {
    this.drag=undefined;
    this.moving.set('');
    this.revealed.set('');
  }
  protected outside(event:PointerEvent) {
    if (this.drag?.pointer===event.pointerId) return;
    if (!(event.target instanceof Element) || event.target.closest('[data-session]')?.getAttribute('data-session')!==this.revealed()) this.closeActions();
  }
  protected startDrag(e:PointerEvent,id:string) {
    this.suppress='';
    if(!e.isPrimary || e.button!==0 || e.clientX<24 || this.busy()) return;
    if(this.revealed()!==id)this.closeActions();
    this.drag={id,pointer:e.pointerId,x:e.clientX,y:e.clientY,base:this.revealed()===id?94:0};
  }
  protected moveDrag(e:PointerEvent) {
    const d=this.drag;
    if(!d || d.pointer!==e.pointerId) return;
    const dx=e.clientX-d.x, dy=e.clientY-d.y;
    if(!this.moving()){
      if(Math.abs(dy)>9 && Math.abs(dy)>=Math.abs(dx)){this.drag=undefined;return;}
      if(Math.abs(dx)<10 || Math.abs(dx)<1.4*Math.abs(dy))return;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      this.moving.set(d.id);
      this.suppress=d.id;
    }
    this.offset.set(Math.max(0,Math.min(94,d.base+dx)));
  }
  protected endDrag(e:PointerEvent) {
    if(this.drag?.pointer!==e.pointerId)return;
    if(this.moving())this.revealed.set(this.offset()>=46?this.moving():'');
    this.drag=undefined;
    this.moving.set('');
  }
  protected toggle(event:MouseEvent,id:string) {
    if(event.detail && this.suppress===id){this.suppress='';return;}
    if(this.revealed()){this.closeActions();return;}
    void this.open(id);
  }
  protected ask(item:SessionSnapshot,dialog:HTMLDialogElement) {
    this.closeActions();
    this.message.set('');
    this.error.set('');
    this.candidate.set(item);
    dialog.showModal();
  }
  protected async confirm(dialog:HTMLDialogElement) {
    const item=this.candidate();
    if(!item || this.busy())return;
    this.busy.set(item.id);
    try {
      await this.store.removeHistory(item.id,item.userId);
      if(this.selected()===item.id){this.selected.set('');this.detail.set(undefined);}
    } catch {
      this.error.set('No se pudo eliminar. Comprueba la sesión y los conflictos pendientes e inténtalo de nuevo.');
      return;
    } finally { this.busy.set(''); dialog.close(); }
    this.message.set('Entrenamiento eliminado en este dispositivo.');
    requestAnimationFrame(()=>document.getElementById('history-title')?.focus());
  }
  protected readonly store = inject(RoutineStore);
  protected readonly detail = signal<Awaited<ReturnType<AccountDatabase['detail']>> | undefined>(undefined);
  protected readonly selected = signal('');
  protected readonly error = signal('');
  protected readonly labels = statusLabels;
  protected readonly photos = this.store.photos;
  private readonly progress = inject(ProgressStore);
  protected readonly counts = computed(() => {
    const data = this.progress.data();
    if (!data) return;
    return new Map([...groupBy(data.samples.filter(s => s.row.completedAt), s => s.session.id)]
      .map(([id, samples]) => [id, new Set(samples.map(s => s.entry.id)).size]));
  });
  protected readonly groups = computed(() => {
    const record = this.detail();
    if (!record) return [];
    const sets = groupBy(record.sets, s => s.snapshotId);
    return record.exercises.map(entry => {
      const rows = (sets.get(entry.id) ?? []).map(row => ({
        row, volume: row.completedAt ? totals(row, entry.min_seconds !== null).kg : null,
        equipment: [row.convention && conventionLabels[row.convention], row.equipment,
          row.convention === 'per_dumbbell' && row.dumbbells + ' unidades'].filter(Boolean).join(' · '),
      }));
      return {entry, rows, equipment: [...new Set(rows.map(r => r.equipment))].join(' / '),
        volume: this.sum(rows.map(r => r.volume))};
    });
  });
  protected readonly volume = computed(() => this.sum(this.groups().map(g => g.volume)));
  protected readonly completed = computed(() => this.detail()?.sets.filter(s => s.completedAt).length ?? 0);
  protected readonly num = new Intl.NumberFormat('es-ES', {useGrouping:true, maximumFractionDigits: 3});
  protected readonly elapsed = elapsed;
  private sum(values: (number|null)[]) {
    const known = values.filter(v => v !== null);
    return known.length ? known.reduce((a,b) => a+b, 0) : null;
  }
  protected load(grams: number|null) { return grams === null ? '—' : this.num.format(grams/1000) + ' kg'; }
  protected day(value:string,timeZone:string) {
    return new Date(value).toLocaleDateString('es-ES',{timeZone,day:'numeric',month:'short',year:'numeric'});
  }
  protected time(value:string,timeZone:string) {
    return new Date(value).toLocaleTimeString('es-ES',{timeZone,hour:'2-digit',minute:'2-digit'});
  }
  protected exact(value:string,timeZone:string) { return new Date(value).toLocaleTimeString('es-ES',{timeZone}); }
  protected duration(seconds:number) {
    const h=Math.floor(seconds/3600), m=Math.floor(seconds/60)%60;
    return h ? h+' h '+m+' min' : m ? m+' min' : seconds+' s';
  }
  protected partner(id:string) { return this.groups().find(g=>g.entry.id===id)?.entry.exercise.name; }
  protected readonly menuItem=signal<SessionSnapshot|undefined>(undefined);
  protected readonly newest=signal(true);
  protected readonly history=computed(()=>{
    const rows=(this.store.view()?.history??[]).filter(s=>s.status==='completed'||s.status==='incomplete');
    return rows.sort((a,b)=>(this.newest()?1:-1)*b.startedAt.localeCompare(a.startedAt));
  });
  readonly expanded=computed(()=>!!this.detail()&&this.history().some(s=>s.id===this.selected()));
  protected readonly visible=computed(()=>this.expanded()?this.history().filter(s=>s.id===this.selected()):this.history());
  protected back(){
    const id=this.selected();
    this.selected.set('');
    this.detail.set(undefined);
    requestAnimationFrame(()=>document.querySelector<HTMLElement>('[data-session="'+CSS.escape(id)+'"] .toggle')?.focus());
  }
  async open(id: string) {
    this.error.set('');
    this.detail.set(undefined);
    if (this.selected() === id) { this.selected.set(''); return; }
    this.selected.set(id);
    try {
      const details = await this.store.detail(id);
      if (this.selected() === id && details && this.history().some(s=>s.id===id)) {
        this.detail.set(details);
        requestAnimationFrame(()=>document.getElementById('history-back')?.focus());
      }
    } catch {
      if (this.selected() === id) this.error.set('No se pudo leer el detalle de esta sesión.');
    }
  }
}
