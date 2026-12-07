import { Injectable, inject, signal, computed } from '@angular/core';
import { Auth } from '../auth/auth';
import { DevicePreferences } from '../device-preferences';
import { callRestPush, pushDevice, pushOwnerKey, pushRevision, revokeRestPush } from './rest-push-client';
import { type RestClock } from './rest-clock';

export function remoteClockKey(clock: RestClock) {
  return JSON.stringify([clock.session, clock.setId, clock.until]);
}
export function restPushDelay(clock: RestClock | undefined, now = Date.now()) {
  if (!clock || clock.until === null) return null;
  return Math.max(0, Math.min(86400000, clock.until - now));
}
export function restPushIntent(clock: RestClock | undefined, local: boolean, lastRequest?: string, now = Date.now()) {
  const delay = local ? restPushDelay(clock, now) : null;
  if (delay === 0 && clock) {
    // Al despertar no cancelar un aviso vencido que aún puede estar en tránsito.
    // Si el usuario acaba de acortar el reloj hasta cero, sí cancelar la revisión anterior.
    if (!lastRequest || lastRequest === 'cancel' || lastRequest === remoteClockKey(clock)) return undefined;
    return { key: 'cancel', delay: null };
  }
  return { key: delay !== null && clock ? remoteClockKey(clock) : 'cancel', delay };
}

@Injectable({ providedIn: 'root' })
export class RestPush {
  private readonly auth = inject(Auth);
  private readonly prefs = inject(DevicePreferences);
  private readonly owner = signal(localStorage.getItem(pushOwnerKey));
  readonly active = computed(() => !!this.owner() && this.owner() === this.auth.user()?.id);
  readonly available = typeof PushManager !== 'undefined' && 'serviceWorker' in navigator;
  readonly ready = signal(false);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly scheduled = signal<string | undefined>(undefined);
  private registration?: ServiceWorkerRegistration;
  private publicKey?: string;
  private lastRequest?: string;
  private latest?: { clock?: RestClock; loaded: boolean };
  private sequence = 0;
  private queue = Promise.resolve();
  constructor() {
    const retry = () => {
      if (this.latest && this.active()) this.sync(this.latest.clock, this.latest.loaded);
    };
    window.addEventListener('online', retry);
    window.addEventListener('focus', retry);
    window.addEventListener('storage', event => {
      if (event.key === pushOwnerKey) this.owner.set(event.newValue);
    });
  }

  async prepare() {
    if (!this.available || this.ready() || !navigator.onLine || !this.auth.user()) return;
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration?.active) return;
      const result = await callRestPush(await this.auth.client(), { action: 'public-key' });
      if (!result.publicKey || !/^[A-Za-z0-9_-]{87}$/.test(result.publicKey)) return;
      this.registration = registration;
      this.publicKey = result.publicKey;
      this.ready.set(true);
    } catch { this.message.set('Avisos remotos no disponibles. Se mantienen los avisos locales.'); }
  }

  async toggle() {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      if (this.active()) {
        this.owner.set(null);
        this.scheduled.set(undefined);
        ++this.sequence;
        this.lastRequest = undefined;
        await revokeRestPush(await this.auth.client().catch(() => undefined));
        this.message.set('Avisos remotos desactivados.');
        return;
      }
      const user = this.auth.user()?.id;
      if (!user || !this.prefs.lockScreenRest()) {
        this.message.set('Activa primero los avisos locales de pantalla de bloqueo.');
        return;
      }
      if (!this.registration || !this.publicKey) {
        await this.prepare();
        if (this.ready()) this.message.set('Pulsa de nuevo para permitir los avisos remotos.');
        return;
      }
      // La llamada subscribe se inicia desde el gesto del botón, con clave precargada.
      const raw = atob(this.publicKey.replace(/-/g, '+').replace(/_/g, '/') + '=');
      const key = Uint8Array.from(raw, c => c.charCodeAt(0));
      const subscription = await this.registration.pushManager.subscribe({
        userVisibleOnly: true, applicationServerKey: key,
      });
      if (this.auth.user()?.id !== user) { await subscription.unsubscribe(); return; }
      localStorage.setItem(pushOwnerKey, user);
      this.owner.set(user);
      this.lastRequest = undefined;
      this.message.set('Avisos remotos activados en este dispositivo.');
    } catch {
      this.message.set('No se pudieron activar o desactivar los avisos remotos. Revisa permisos y conexión.');
    } finally { this.busy.set(false); }
  }

  sync(clock: RestClock | undefined, loaded: boolean) {
    this.latest = { clock, loaded };
    const active = this.active();
    const local = this.prefs.lockScreenRest();
    if (!active || !loaded) return;
    const owner = this.owner();
    const intent = restPushIntent(clock, local, this.lastRequest);
    if (!intent) return;
    const { delay, key } = intent;
    if (key === this.lastRequest) return;
    this.lastRequest = key;
    this.scheduled.set(undefined);
    const sequence = ++this.sequence;
    const revision = pushRevision();
    if (delay !== null) this.message.set('Programando aviso remoto…');
    this.queue = this.queue.then(async () => {
      if (sequence !== this.sequence || owner !== this.auth.user()?.id) return;
      if (!navigator.onLine) throw new Error('offline');
      const client = await this.auth.client();
      const device = pushDevice();
      if (delay === null) {
        const result = await callRestPush(client, { action: 'cancel', device, revision });
        if (!result.accepted) throw new Error('stale');
      } else {
        const registration = await navigator.serviceWorker.getRegistration();
        const subscription = await registration?.pushManager.getSubscription();
        if (!subscription) throw new Error('subscription');
        const remaining = restPushDelay(clock);
        if (!remaining) throw new Error('expired');
        if (sequence !== this.sequence || owner !== this.auth.user()?.id) return;
        const result = await callRestPush(client, {
          action: 'schedule', device, revision, delayMs: remaining,
          subscription: subscription.toJSON(), sound: this.prefs.sound(),
        });
        if (!result.accepted) throw new Error('stale');
      }
      if (sequence === this.sequence) {
        if (delay !== null) this.scheduled.set(key);
        this.message.set(delay === null ? 'Avisos remotos activados.' : 'Aviso de fin programado.');
      }
    }).catch(() => {
      if (sequence !== this.sequence) return;
      this.lastRequest = undefined;
      this.scheduled.set(undefined);
      this.message.set('No se confirmó el aviso remoto. Se mantiene el temporizador local.');
    });
  }
}
