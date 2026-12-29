import { Injectable, signal, effect, inject } from '@angular/core';
import { RoutineStore } from './routine-store';

/** Estado efímero, separado de los valores confirmados y de la cola. */
@Injectable({providedIn:'root'})
export class SessionContext {
  private readonly store = inject(RoutineStore);
  private readonly opened = new Set<string>();
  readonly revision=signal(0);
  selection = '';
  lastCommit = 0;
  private readonly drafts = new Map<string,string>();
  private session = '';

  constructor() {
    let ids:string[]=[];
    effect(() => {
      this.sync();
      const sets=this.store.view()?.sets??[];
      const current=new Set(sets.flatMap(row=>[row.id,...row.drops.map(d=>d.id)]));
      this.forget(ids.filter(id=>!current.has(id)));
      ids=[...current];
    });
  }

  private sync(): boolean {
    const active = this.store.view()?.active;
    const key = active ? active.userId + '/' + active.id : '';
    if (this.session !== key) {
      this.opened.clear();
      this.selection='';
      this.lastCommit=0;
      this.drafts.clear();
      this.session = key;
    }
    return !!key;
  }

  expanded(id:string): boolean { return this.sync() && this.opened.has(id); }
  toggle(id:string, open:boolean):void {
    if (!this.sync()) return;
    if (open) this.opened.add(id);
    else this.opened.delete(id);
  }

  remember(id:string, text:string | undefined): void {
    if (!this.sync()) return;
    if(this.drafts.get(id)===text)return;
    this.revision.update(n=>n+1);
    if (text === undefined) this.drafts.delete(id);
    else this.drafts.set(id,text);
  }

  forget(ids:string[]) {
    for(const key of this.drafts.keys()) if(ids.some(id=>key.startsWith(id))) this.drafts.delete(key);
  }

  draft(id:string) {
    return this.sync() ? this.drafts.get(id) : undefined;
  }
}
