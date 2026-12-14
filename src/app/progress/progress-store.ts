import { readLibrary } from '../programs/program-repository';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { liveQuery } from 'dexie';
import { Auth } from '../auth/auth';
import { AccountDatabase } from '../workouts/account-database';
import { groupBy, type Sample } from './statistics';
async function read(db: AccountDatabase) {
  return db.transaction(
    'r',
    db.tables,
    async () => {
      const sessions = (await db.sessions.toArray()).filter((s) => s.userId === db.owner && s.status !== 'cancelled');
      const bySession = new Map(sessions.map((s) => [s.id, s]));
      const entries = new Map((await db.snapshots.toArray()).map((e) => [e.id, e]));
      const drops = groupBy(await db.drops.toArray(), (d) => d.setId);
      const samples: Sample[] = [];
      for (const row of await db.sets.toArray()) {
        const session = bySession.get(row.sessionId),
          entry = entries.get(row.snapshotId);
        if (session && entry?.sessionId === session.id)
          samples.push({ session, entry, row: { ...row, drops: drops.get(row.id) ?? [] } });
      }
      const library=await readLibrary(db);
      return { sessions, samples, catalog:[...library.catalog.values()], plan:library.programs.flatMap(p=>p.days.flatMap(d=>d.entries)) };
    },
  );
}
@Injectable({ providedIn: 'root' })
export class ProgressStore {
  private auth = inject(Auth);
  private result = signal<{ owner: string; data: Awaited<ReturnType<typeof read>> } | null>(null);
  readonly data = computed(() =>
    this.result()?.owner === this.auth.ownerId() ? this.result()?.data : undefined,
  );
  readonly error = signal(false);
  constructor() {
    effect((clean) => {
      const owner = this.auth.ownerId();
      this.result.set(null);
      this.error.set(false);
      if (!owner) return;
      const db = new AccountDatabase(owner);
      let active = true;
      const subscription = liveQuery(async () => {
        if (!db.isOpen()) await db.open();
        return read(db);
      }).subscribe({
        next: (data) => {
          if (active) this.result.set({ owner, data });
        },
        error: () => {
          if (active) this.error.set(true);
        },
      });
      clean(() => {
        active = false;
        subscription.unsubscribe();
        db.close();
      });
    });
  }
}
