import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { liveQuery } from 'dexie';
import { Auth } from '../auth/auth';
import { AccountDatabase } from './account-database';
import { RegisterError, type Edit } from './set-record';

type View = Awaited<ReturnType<AccountDatabase['view']>>;

@Injectable({ providedIn: 'root' })
export class RoutineStore {
  private readonly auth = inject(Auth);
  private readonly attempt = signal(0);
  private readonly owner = computed(() => this.auth.ownerId());
  private readonly result = signal<{ owner: string; view: View } | null>(null);
  private readonly failure = signal<{ owner: string; message: string; retry?: () => void } | null>(null);
  readonly canRetry = computed(() => !!this.error() && !!this.failure()?.retry);
  private db?: AccountDatabase;
  readonly view = computed(() => this.result()?.owner === this.owner() ? this.result()?.view : undefined);
  readonly error = computed(() => this.failure()?.owner === this.owner() ? this.failure()?.message : undefined);

  constructor() {
    effect(onCleanup => {
      const owner = this.owner();
      this.attempt();
      this.result.set(null);
      this.failure.set(null);
      if (!owner) return;
      const db = new AccountDatabase(owner);
      this.db = db;
      const controller = new AbortController();
      let subscription: { unsubscribe(): void } | undefined;
      const valid = () => !controller.signal.aborted && this.owner() === owner;
      const failed = () => {
        if (valid()) this.failure.set({ owner, message: 'No se pudo preparar la rutina. Comprueba la conexión y el espacio disponible.', retry: () => this.attempt.update(value => value + 1) });
      };
      onCleanup(() => {
        controller.abort();
        subscription?.unsubscribe();
        db.close();
        this.db = undefined;
      });
      void (async () => {
        await db.open();
        if (!valid()) { db.close(); return; }
        if (!await db.meta.get('ready-v1')) {
          const client = await this.auth.client();
          const abort = controller.signal;
          const [routine, days, entries, catalog, week] = await Promise.all([
            client.from('routines').select('*').eq('user_id', owner).eq('template_key','basicfit-v1').abortSignal(abort).single().throwOnError(),
            client.from('routine_days').select('*').eq('user_id', owner).abortSignal(abort).throwOnError(),
            client.from('routine_exercises').select('*').eq('user_id', owner).abortSignal(abort).throwOnError(),
            client.from('exercises').select('*').abortSignal(abort).throwOnError(),
            client.from('weekly_plan').select('*').eq('user_id', owner).abortSignal(abort).throwOnError(),
          ]);
          if (!valid()) return;
          await db.install({ routine: routine.data, days: days.data, entries: entries.data, catalog: catalog.data, week: week.data });
        }
        if (valid()) subscription = liveQuery(() => db.view()).subscribe({
          next: view => { if (valid()) this.result.set({ owner, view }); },
          error: failed,
        });
      })().catch(failed);
    });
  }

  retry() {
    const failure = this.failure();
    if (!failure?.retry || failure.owner !== this.owner()) return;
    this.failure.set(null);
    failure.retry();
  }

  async detail(id: string) {
    const db = this.db;
    if (!db || db.owner !== this.owner()) return;
    const detail = await db.detail(id);
    return this.db === db && db.owner === this.owner() ? detail : undefined;
  }

  async record(sessionId: string, edit: Edit) {
    const db = this.db;
    if (!db || db.owner !== this.owner()) return false;
    try {
      await db.record(sessionId, edit);
      if (this.db !== db || db.owner !== this.owner()) return false;
      this.failure.set(null);
      return true;
    } catch (error) {
      if (this.db === db && db.owner === this.owner()) this.failure.set({ owner: db.owner,
        message: error instanceof RegisterError ? error.message : 'No se pudo guardar el cambio en este dispositivo. Reintenta antes de salir.',
        retry: error instanceof RegisterError ? undefined : () => void this.record(sessionId, edit) });
      return false;
    }
  }

  async start(dayId: string) {
    const db = this.db;
    if (!db || db.owner !== this.owner()) return;
    try {
      await db.start(dayId);
      if (this.owner() === db.owner) this.failure.set(null);
    } catch {
      if (this.owner() === db.owner) this.failure.set({ owner: db.owner, message: 'No se pudo guardar la sesión en este dispositivo.', retry: () => void this.start(dayId) });
    }
  }
}
