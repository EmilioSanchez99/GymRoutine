import { computed, inject, Injectable, signal } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';
import { RoutineStore } from './workouts/routine-store';
import { Auth } from './auth/auth';

interface Release {
  version: string;
  notes: string[];
  releaseDate?: string;
  bundle?: string;
}
declare const GYM_RELEASE: Release;
const installed = typeof GYM_RELEASE === 'undefined' ? null : GYM_RELEASE;
const key = 'gymroutine-update-expected';
@Injectable({ providedIn: 'root' })
export class Updates {
  private readonly sw = inject(SwUpdate, { optional: true });
  private readonly routines = inject(RoutineStore);
  private readonly auth = inject(Auth);
  readonly installed = installed;
  readonly supported = !!this.sw?.isEnabled;
  readonly ready = signal<{ hash: string; release: Release } | null>(null);
  readonly busy = signal(false);
  readonly message = signal('');
  readonly completed = signal(false);
  readonly problem = signal<
    '' | 'Sin conexión' | 'Actualización pendiente de verificar'
  >('');
  private report(message: string, offline = false) {
    this.message.set(message);
    this.problem.set(
      offline ? 'Sin conexión' : 'Actualización pendiente de verificar',
    );
  }
  readonly postponed = signal('');
  readonly active = computed(() => !!this.routines.view()?.active);
  readonly safe = computed(() => !!this.routines.view() && !this.active());
  private last = 0;
  private currentConfirmed = false;
  constructor() {
    if (!this.supported) return;
    const expected = sessionStorage.getItem(key);
    const entry = Array.from(document.scripts)
      .find((s) => /\/main-[\w-]+\.js$/.test(s.src))
      ?.src.split('/')
      .pop();
    if (expected) {
      sessionStorage.removeItem(key);
      if (expected === entry) this.completed.set(true);
      else
        this.report(
          'Sigue en uso la versión anterior. Vuelve a buscar actualizaciones.',
        );
    }
    this.sw!.versionUpdates.subscribe((event) => {
      if (event.type === 'NO_NEW_VERSION_DETECTED') {
        this.currentConfirmed = true;
      }
      if (event.type === 'VERSION_READY') {
        const meta = event.latestVersion.appData as
          | Partial<Release>
          | undefined;
        this.ready.set({
          hash: event.latestVersion.hash,
          release: {
            version: meta?.version ?? '',
            bundle: meta?.bundle,
            releaseDate: meta?.releaseDate,
            notes: Array.isArray(meta?.notes) ? meta.notes : [],
          },
        });
        this.problem.set('');
        this.message.set('');
      } else if (event.type === 'VERSION_INSTALLATION_FAILED')
        this.report(
          'No se pudo preparar la actualización. Comprueba la conexión y reintenta.',
        );
    });
    this.sw!.unrecoverable.subscribe(() =>
      this.report(
        'Hay recursos de esta versión que ya no están disponibles. Guarda tu trabajo y busca una actualización.',
      ),
    );
    for (const event of ['online', 'focus'])
      window.addEventListener(event, () => void this.check(false));
    void this.check(false);
  }
  async check(manual = true) {
    if (
      !this.supported ||
      this.busy() ||
      (!manual && Date.now() - this.last < 60000)
    )
      return;
    if (!navigator.onLine) {
      this.report(
        'Sin conexión. Puedes seguir utilizando tus registros locales.',
        true,
      );
      return;
    }
    this.last = Date.now();
    this.busy.set(true);
    this.currentConfirmed = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const found = await Promise.race([
        this.sw!.checkForUpdate(),
        new Promise<never>((_, reject) => {
          timer = setTimeout(
            () => reject(new Error('Tiempo de espera agotado')),
            20000,
          );
        }),
      ]);
      if (manual && !found && !this.ready()) {
        if (this.currentConfirmed) {
          this.problem.set('');
          this.message.set('Tienes la última versión disponible.');
        } else
          this.report(
            'No se pudo confirmar la versión. Reintenta con conexión.',
          );
      }
    } catch {
      this.report('No se pudo comprobar la versión. Puedes reintentarlo.');
    } finally {
      clearTimeout(timer);
      this.busy.set(false);
    }
  }
  postpone() {
    const hash = this.ready()?.hash ?? '';
    this.postponed.set(hash);
    sessionStorage.setItem('gymroutine-update-later', hash);
  }
  showNotice() {
    const hash = this.ready()?.hash;
    return (
      !!hash &&
      hash !== this.postponed() &&
      hash !== sessionStorage.getItem('gymroutine-update-later')
    );
  }
  async apply() {
    const target = this.ready(),
      db = this.routines.accountForTraining();
    if (!target || !db || !this.safe() || this.busy()) return;
    this.busy.set(true);
    try {
      // Barrera tras las transacciones abiertas. Una cola durable puede sincronizarse al volver.
      const safe = await db.transaction('rw', db.tables, async () => {
        return (
          (await db.sessions.where('status').equals('active').count()) === 0
        );
      });
      if (
        !safe ||
        db.owner !== this.auth.ownerId() ||
        db !== this.routines.accountForTraining() ||
        !this.safe()
      )
        return;
      if (target.release.bundle)
        sessionStorage.setItem(key, target.release.bundle);
      location.reload();
    } catch {
      this.report(
        'No se pudo confirmar el guardado local. Reintenta antes de actualizar.',
      );
    } finally {
      this.busy.set(false);
    }
  }
}
