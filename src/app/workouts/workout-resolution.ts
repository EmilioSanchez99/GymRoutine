import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../auth/database.types';
import type {
  AccountDatabase,
  StartOperation,
  EditOperation,
} from './account-database';
import type { SetDetail } from './set-record';

type Operation = StartOperation | EditOperation;
const sessionId = (op: Operation) =>
  op.kind === 'start_session' ? op.entityId : op.payload.sessionId;
async function putSet(db: AccountDatabase, set: SetDetail) {
  const { drops, ...row } = set;
  await db.sets.put(row);
  await db.drops.bulkPut(drops);
}

async function copySession(db: AccountDatabase, id: string) {
  const local = await db.detail(id);
  if (!local) throw Error('Sesión no disponible.');
  const sid = crypto.randomUUID();
  const snapshots = new Map(
    local.exercises.map((e) => [e.id, crypto.randomUUID()]),
  );
  const exercises = local.exercises.map((e) => ({
    ...e,
    id: snapshots.get(e.id)!,
    sessionId: sid,
  }));
  const startId = crypto.randomUUID();
  const session = {
    ...local.session,
    id: sid,
    status: 'active' as const,
    lastOperationId: startId,
  };
  delete session.finishedAt;
  delete session.durationSeconds;
  const common = {
    userId: db.owner,
    protocol: 1 as const,
    baseVersion: 0 as const,
    status: 'pending' as const,
    attempts: 0,
    createdAt: new Date().toISOString(),
  };
  await db.sessions.add(session);
  await db.snapshots.bulkAdd(exercises);
  await db.outbox.add({
    ...common,
    id: startId,
    kind: 'start_session',
    entityId: sid,
    payload: { session, exercises },
  });
  let head = startId;
  for (const original of local.sets) {
    const setId = crypto.randomUUID();
    const set = {
      ...original,
      id: setId,
      sessionId: sid,
      snapshotId: snapshots.get(original.snapshotId)!,
      partner: original.partner
        ? snapshots.get(original.partner)
        : original.partner,
      drops: original.drops.map((d) => ({
        ...d,
        id: crypto.randomUUID(),
        setId,
      })),
    };
    await putSet(db, set);
    const next = crypto.randomUUID();
    await db.outbox.add({
      ...common,
      id: next,
      entityId: setId,
      dependsOn: head,
      kind: 'add_set',
      payload: { sessionId: sid, set },
    });
    head = next;
    const timer = (await db.meta.get('rest-clock'))?.timer;
    if (timer?.session === id && timer.setId === original.id)
      await db.meta.put({
        key: 'rest-clock',
        timer: { ...timer, session: sid, setId },
      });
  }
  if (local.session.status !== 'active') {
    const finished = { ...local.session, id: sid, lastOperationId: head };
    const next = crypto.randomUUID();
    await db.outbox.add({
      ...common,
      id: next,
      entityId: sid,
      kind: 'finish_session',
      dependsOn: head,
      payload: { sessionId: sid, session: finished },
    });
    await db.sessions.put({ ...finished, lastOperationId: next });
  } else await db.sessions.update(sid, { lastOperationId: head });
}

export async function resolveWorkout(
  db: AccountDatabase,
  client: SupabaseClient<Database>,
  id: string,
  localHead: string,
  keepCopy: boolean,
) {
  const ops: Operation[] = [];
  let cursor = 0;
  for (;;) {
    const { data } = await client
      .from('workout_feed')
      .select('seq,operation')
      .eq('owner', db.owner)
      .eq('session_id', id)
      .gt('seq', cursor)
      .order('seq')
      .limit(50)
      .throwOnError();
    for (const row of data) {
      ops.push(row.operation as unknown as Operation);
      cursor = row.seq;
    }
    if (data.length < 50) break;
  }
  const start = ops[0];
  if (
    start?.kind !== 'start_session' ||
    ops.some((op) => op.userId !== db.owner || sessionId(op) !== id)
  )
    throw Error('Historial remoto incompleto.');
  await db.transaction('rw', db.tables, async () => {
    if (!(await db.meta.get('blocked-' + id))) return;
    const markers = (
      await db.meta.where('key').startsWith('conflict-').toArray()
    ).filter((m) => m.conflict && sessionId(m.conflict) === id);
    const applied = (await db.meta.get('sync'))?.cursor ?? 0;
    if (
      cursor > applied ||
      markers.some((m) => Number(m.key.slice(9)) > cursor) ||
      (await db.sessions.get(id))?.lastOperationId !== localHead
    )
      throw Error('La sesión ha cambiado. Sincroniza y revisa las versiones.');
    if (keepCopy) await copySession(db, id);
    const sets = await db.sets.where('sessionId').equals(id).primaryKeys();
    await db.drops.where('setId').anyOf(sets).delete();
    await db.sets.bulkDelete(sets);
    await db.outbox.filter((op) => sessionId(op) === id).delete();
    await db.sessions.put({
      ...start.payload.session,
      lastOperationId: start.id,
    });
    for (const op of ops.slice(1)) {
      if (op.kind === 'start_session')
        throw Error('Historial remoto incompatible.');
      if (op.payload.set || op.payload.removedId) {
        await db.drops.where('setId').equals(op.entityId).delete();
        if (op.payload.set) await putSet(db, op.payload.set);
        else await db.sets.delete(op.entityId);
      }
      await db.sessions.update(id, {
        ...op.payload.session,
        lastOperationId: op.id,
      });
    }
    await db.meta.bulkDelete([...markers.map((m) => m.key), 'blocked-' + id]);
  });
}
