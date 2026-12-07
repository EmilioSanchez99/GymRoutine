import { computed, effect, inject, Injectable } from '@angular/core';
import { DevicePreferences } from '../device-preferences';
import { RoutineStore } from './routine-store';
import { nextRestExercise, restNotice, type RestNotice } from './rest-notice';
import { targetReached } from './set-record';
import { RestPush, remoteClockKey } from './rest-push';

const tag = 'gym-rest';

/** Avisos locales de mejor esfuerzo. El reloj persistido sigue siendo la fuente de verdad. */
@Injectable({ providedIn: 'root' })
export class RestNotifications {
  private readonly store = inject(RoutineStore);
  private readonly prefs = inject(DevicePreferences);
  private readonly push = inject(RestPush);
  private queue = Promise.resolve();
  private revision = 0;
  private lastKey: string | undefined;
  readonly model = computed(() => {
    const view = this.store.view();
    const clock = view?.timer;
    if (!view || !clock || view.active?.id !== clock.session) return;
    const set = view.sets.find(row => row.id === clock.setId && row.completedAt);
    if (!set) return;
    const next = nextRestExercise(view.exercises.map(entry => ({
      id: entry.id, name: entry.exercise.name, complete: targetReached(entry, view.sets),
    })), set.snapshotId);
    return { clock, next };
  }, { equal: (a, b) => JSON.stringify(a) === JSON.stringify(b) });

  constructor() {
    effect(clean => {
      const model = this.model();
      const enabled = this.prefs.lockScreenRest();
      this.push.sync(model?.clock, !!this.store.view());
      if (!enabled || !model) {
        this.lastKey = undefined;
        this.enqueue();
        return;
      }
      const { clock, next } = model;
      const update = () => {
        const notice = restNotice(clock, next);
        if (!notice) { this.enqueue(); return; }
        if (notice.phase === 'finished' && this.push.scheduled() === remoteClockKey(clock)) return;
        const key = JSON.stringify([clock.session, clock.setId, clock.until, clock.seconds, notice]);
        if (key !== this.lastKey) this.enqueue(notice, key);
      };
      update();
      const id = clock.until !== null && clock.until > Date.now()
        ? setTimeout(update, clock.until - Date.now() + 50) : undefined;
      document.addEventListener('visibilitychange', update);
      window.addEventListener('focus', update);
      clean(() => {
        if (id !== undefined) clearTimeout(id);
        document.removeEventListener('visibilitychange', update);
        window.removeEventListener('focus', update);
      });
    });
  }

  private enqueue(notice?: RestNotice, key?: string) {
    const revision = ++this.revision;
    this.queue = this.queue.then(async () => {
      if (revision !== this.revision || !('serviceWorker' in navigator)) return;
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration || revision !== this.revision) return;
      const existing = await registration.getNotifications({ tag });
      if (revision !== this.revision) return;
      if (!notice || !this.prefs.lockScreenRest() || typeof Notification === 'undefined'
        || Notification.permission !== 'granted') {
        existing.forEach(item => item.close());
        return;
      }
      if (!existing.some(item => item.title === notice.title && item.body === notice.body)) {
        await registration.showNotification(notice.title, {
          tag, body: notice.body, silent: notice.phase !== 'finished' || !this.prefs.sound(),
          data: { onActionClick: { default: { operation: 'navigateLastFocusedOrOpen', url: '/entrenamientos' } } },
        });
      }
      if (revision === this.revision) this.lastKey = key;
    }).catch(() => undefined);
  }
}
