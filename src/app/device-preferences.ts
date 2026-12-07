import { Injectable, effect, signal } from '@angular/core';
type Theme='system'|'light'|'dark';
@Injectable({providedIn:'root'})
export class DevicePreferences {
  readonly theme=signal<Theme>((localStorage.getItem('gym-theme') as Theme)||'system');
  readonly sound=signal(localStorage.getItem('gym-sound')==='true');
  readonly vibration=signal(localStorage.getItem('gym-vibration')==='true');
  readonly lockScreenRest=signal(localStorage.getItem('gym-lock-screen-rest')==='true');
  readonly notificationMessage=signal('');
  private audio?:AudioContext;
  constructor(){
    effect(()=>{
      document.documentElement.dataset['theme']=this.theme();
      localStorage.setItem('gym-theme',this.theme());
      localStorage.setItem('gym-sound',String(this.sound()));
      localStorage.setItem('gym-vibration',String(this.vibration()));
      localStorage.setItem('gym-lock-screen-rest',String(this.lockScreenRest()));
    });
  }
  setTheme(value:string){if(value==='system'||value==='light'||value==='dark')this.theme.set(value);}
  enableSound(value:boolean){this.sound.set(value); if(value)this.unlockAudio();}
  unlockAudio(){if(this.sound() && typeof AudioContext!=='undefined'){this.audio??=new AudioContext();void this.audio.resume().catch(()=>undefined);}}
  async setLockScreenRest(value:boolean){
    if(!value){this.lockScreenRest.set(false);this.notificationMessage.set('Avisos desactivados.');return;}
    if(typeof Notification==='undefined'||!('serviceWorker' in navigator)){
      this.notificationMessage.set('Notificaciones no disponibles. Instala GymRoutine en tu pantalla de inicio.');return;
    }
    try{
      const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();
      this.lockScreenRest.set(permission==='granted');
      this.notificationMessage.set(permission==='granted'?'Avisos activados en este dispositivo.':'Permite las notificaciones desde los ajustes del dispositivo.');
    }catch{this.notificationMessage.set('No se pudieron activar los avisos en este dispositivo.');}
  }
  notify(){
    if(this.vibration()) navigator.vibrate?.(180);
    if(this.sound() && this.audio?.state==='running'){
      const note=this.audio.createOscillator(), gain=this.audio.createGain();
      gain.gain.value=0.08;note.connect(gain);gain.connect(this.audio.destination);
      note.start();note.stop(this.audio.currentTime+.22);
    }
  }
}
