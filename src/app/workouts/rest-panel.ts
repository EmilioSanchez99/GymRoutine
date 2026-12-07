import { Component, computed, effect, inject, signal } from '@angular/core';
import { RoutineStore } from './routine-store';
import { remaining } from './rest-clock';
import { DevicePreferences } from '../device-preferences';
import { RestNotifications } from './rest-notifications';
import { RestPush } from './rest-push';
@Component({selector:'app-rest-panel',template:`
 @if(timer();as t){<aside class="panel"><h3>Descanso</h3>
   <strong role="timer">{{ seconds() }} s</strong>
   <p role="status">{{ seconds()===0?'Descanso terminado':t.until===null?'En pausa':'' }}</p>
   @if(notices.model();as model){<p>Siguiente: <strong>{{model.next}}</strong></p>}
   @if(push.active()){<small role="status">{{push.message()}}</small>}
   <div class="rest-actions"><button (click)="store.clock(t.until===null?'resume':'pause')">{{t.until===null?'Reanudar':'Pausar'}}</button>
   <button (click)="store.clock('adjust',-15)">−15 s</button><button (click)="store.clock('adjust',15)">+15 s</button>
   <button (click)="store.clock('restart')">Reiniciar</button><button (click)="store.clock('cancel')">Cancelar descanso</button></div>
   <label>Duración manual (s)<input #manual type="number" min="0" max="86400"></label>
   <button (click)="manual.reportValidity() && store.clock('set',manual.valueAsNumber)">Aplicar duración</button>
 </aside>}`})
export class RestPanel {
 protected readonly store=inject(RoutineStore);
 private readonly prefs=inject(DevicePreferences);
 protected readonly notices=inject(RestNotifications);
 protected readonly push=inject(RestPush);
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
