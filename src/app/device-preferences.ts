import { Injectable, effect, inject, signal } from '@angular/core';
import { DeviceTheme } from './device-theme';

function deviceFlag(key: string) {
  let saved = false;
  try {
    saved = localStorage.getItem(key) === 'true';
  } catch {
    // Modo temporal.
  }
  const value = signal(saved);
  effect(() => {
    const next = value();
    if (saved === next) return;
    try {
      localStorage.setItem(key, String(next));
      saved = next;
    } catch {
      // Mantener la preferencia en memoria.
    }
  });
  return value;
}

@Injectable({providedIn:'root'})
export class DevicePreferences {
  private readonly appearance = inject(DeviceTheme);
  readonly theme = this.appearance.theme;

  setTheme(value: string) {
    this.appearance.setTheme(value);
  }

  readonly sound = deviceFlag('gym-sound');
  readonly vibration = deviceFlag('gym-vibration');
  readonly lockScreenRest = deviceFlag('gym-lock-screen-rest');
  readonly notificationMessage=signal('');
  private audio?:AudioContext;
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
