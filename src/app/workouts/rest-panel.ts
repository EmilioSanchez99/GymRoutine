import { input, ElementRef, viewChild, Component, computed, effect, inject, signal } from '@angular/core';
import { RoutineStore } from './routine-store';
import { remaining } from './rest-clock';
import { DevicePreferences } from '../device-preferences';
import { RestNotifications } from './rest-notifications';
import { RoutedSheets } from '../ui/atelier/routed-sheets';
import { Action } from '../ui/atelier/primitives';

@Component({selector:'app-rest-panel',imports:[Action],styles:`
 :host{display:block}
 :host(.compact) aside{margin:0;padding:2px 0}
 :host(.compact) .clock b{font-size:1.15rem}
 :host(.compact) aside p,:host(.compact) .clock span{display:none}
 :host(.compact) .clock small{font-size:.68rem}
 aside{display:flex;align-items:center;justify-content:space-between;gap:4px;flex-wrap:wrap;border-block:var(--rule);padding:10px 0;margin:13px 0}
 .controls button{text-align:center}
 .controls{display:flex;gap:5px}
 button{background:transparent;color:inherit;border:var(--rule);border-radius:0;min-width:48px;min-height:48px;padding:4px}
 button.clock{border:0;text-align:left;padding:0}
 .clock span,.clock small{display:block;font-size:.73rem;color:var(--at-muted)}
 .clock span{text-transform:uppercase;letter-spacing:.12em;font-weight:700}
 .clock b{font:800 1.65rem var(--at-font-functional-family)}
 aside p{width:100%;margin:0;font-size:.8rem}
 input{width:100%;font-size:1rem;margin:10px 0;min-height:48px}
 dialog.session-menu[open] [data-action=primary]{background:var(--at-accent);color:var(--at-on-accent);text-align:center}
 `,template:`
 @if(timer();as t){
 <aside>
   @let status = seconds()===0?'Descanso terminado':t.until===null?'En pausa':notices.model()?.next===exercise()?'Siguiente · serie '+position():'Ajustar duración';
   <button class="clock" [attr.aria-label]="'Descanso '+time()+' '+status" aria-description="Ajustar duración" (click)="settings($event)">
     <span>Descanso</span>&ngsp;<b role="timer">{{time()}}</b>&ngsp;<small role="status">{{status}}</small>
   </button>
   <div class="controls">
     <button (click)="store.clock('adjust',-15)" aria-label="−15 segundos">−15</button>
     <button (click)="store.clock(t.until===null?'resume':'pause')" [attr.aria-label]="t.until===null?'Reanudar':'Pausar'">{{t.until===null?'▶':'Ⅱ'}}</button>
     <button (click)="store.clock('adjust',15)" aria-label="+15 segundos">+15</button>
   </div>
   @if(notices.model()?.next!==exercise() && notices.model();as model){<p>Siguiente: {{model.next}}</p>}
 </aside>}
 <dialog #sheet class="session-menu" aria-label="Duración del descanso" (cancel)="$event.preventDefault();layers.close()">
   <header><h2>Duración del descanso</h2><button aria-label="Cerrar" (click)="layers.close()">×</button></header>
   <label>Segundos<input #manual type="number" required inputmode="numeric" min="0" max="86400"></label>
   <button grButton="primary" (click)="manual.reportValidity() && apply('set',manual.valueAsNumber)">Aplicar y reiniciar</button>
   <button (click)="apply('restart')">Reiniciar</button>
   <button (click)="apply('cancel')">Cancelar descanso</button>
 </dialog>`})
export class RestPanel {
 readonly exercise=input<string>();
 readonly position=input<number>();
 protected readonly layers=inject(RoutedSheets);
 private readonly dialog=viewChild.required<ElementRef<HTMLDialogElement>>('sheet');
 settings(event:Event){void this.layers.open(this.dialog().nativeElement,event);}
 protected apply(action:'set'|'restart'|'cancel',value?:number){
   void this.store.clock(action,value);
   this.layers.close();
 }
 protected readonly time=computed(()=>[Math.floor(this.seconds()/60),this.seconds()%60].map(n=>String(n).padStart(2,'0')).join(':'));

 protected readonly store=inject(RoutineStore);
 private readonly prefs=inject(DevicePreferences);
 protected readonly notices=inject(RestNotifications);
 protected readonly timer=computed(()=>{const view=this.store.view();return view?.active?.id===view?.timer?.session?view?.timer:undefined;});
 private readonly now=signal(Date.now());
 protected readonly seconds=computed(()=>{const t=this.timer();return t?remaining(t,this.now()):0;});
 constructor(){
   effect(clean=>{
     const t=this.timer();
     if(!t || t.until===null)return;
     const tick=()=>{
       this.now.set(Date.now());
       if(!remaining(t) && sessionStorage.getItem('gym-last-bell')!==t.setId+t.until){
         sessionStorage.setItem('gym-last-bell',t.setId+t.until);
         this.prefs.notify();
       }
     };
     tick(); const id=setInterval(tick,500);document.addEventListener('visibilitychange',tick);
     clean(()=>{clearInterval(id);document.removeEventListener('visibilitychange',tick);});
   });
 }
}
