import type { AccountDatabase, Exercise } from '../workouts/account-database';
import {
  orderedProgram,
  validateProgram,
  type LibraryRow,
  type LibraryValue,
  type Program,
  type ProgramDraft,
} from './program';
import type { Database, Json } from '../auth/database.types';
import type { SupabaseClient } from '@supabase/supabase-js';

export async function readLibrary(db: AccountDatabase) {
  const [base, days, entries, week, official, records] = await Promise.all([
    db.routines.toArray(),
    db.days.orderBy('position').toArray(),
    db.entries.toArray(),
    db.week.orderBy('[weekday+position]').toArray(),
    db.catalog.toArray(),
    db.library.toArray(),
  ]);
  const programs = new Map<string, Program>(
    base.map((r) => [
      r.id,
      {
        id: r.id,
        name: r.name,
        description: '',
        goal: '',
        days: days
          .filter((d) => d.routine_id === r.id)
          .map((d) => ({
            ...d,
            entries: entries.filter((e) => e.day_id === d.id).sort((a, b) => a.position - b.position),
          })),
        week,
      },
    ]),
  );
  const catalog = new Map(official.map((e) => [e.id, e]));
  const archived = new Set<string>();
  let selected: string | null = null;
  for (const { id, value } of records) {
    if (value.kind === 'program') {
      if (value.archived) programs.delete(id);
      else if (!value.inherited || !programs.has(id)) programs.set(id, value.program);
    } else if (value.kind === 'exercise') {
      catalog.set(id, value.exercise);
      if (value.archived) archived.add(id);
    } else selected = value.selected;
  }
  return {
    programs: [...programs.values()],
    selected: selected && programs.has(selected) ? selected : null,
    catalog,
    available: [...catalog.values()].filter((e) => !archived.has(e.id)),
    records,
  };
}
function draftKey(db: AccountDatabase) {
  return 'gymroutine-program-draft-' + db.owner;
}
export async function loadProgramDraft(db: AccountDatabase): Promise<ProgramDraft | null> {
  const serialized = localStorage.getItem(draftKey(db));
  if (!serialized) return null;
  const draft: ProgramDraft = JSON.parse(serialized);
  if (draft.stamp && (await db.meta.get('program-draft-receipt'))?.savedDraftStamp === draft.stamp) {
    clearProgramDraft(db, draft.stamp);
    return null;
  }
  return draft;
}
// Un cierre inmediato de WebKit puede cancelar una transacción IndexedDB aún pendiente.
export function saveProgramDraft(db: AccountDatabase, draft: ProgramDraft) {
  const key = draftKey(db);
  const old = localStorage.getItem(key);
  if (old && JSON.parse(old).stamp !== draft.stamp) throw Error('El borrador ha cambiado en otra pestaña.');
  const stamp = crypto.randomUUID();
  localStorage.setItem(key, JSON.stringify({ ...draft, stamp }));
  draft.stamp = stamp;
}
export function clearProgramDraft(db: AccountDatabase, stamp?: string) {
  const key = draftKey(db),
    old = localStorage.getItem(key);
  if (old && JSON.parse(old).stamp === stamp) localStorage.removeItem(key);
}
export async function writeLibrary(db: AccountDatabase, changes: LibraryRow[], draftStamp?: string) {
  await db.transaction('rw', db.tables, async () => {
    const lib = await readLibrary(db);
    const catalog = new Set(lib.catalog.keys());
    const availablePrograms = new Set(lib.programs.map((p) => p.id));
    const batch = crypto.randomUUID();
    for (const change of changes) {
      const current = await db.library.get(change.id);
      if ((current?.version ?? 0) !== change.version)
        throw Error('Hay una edición más reciente. Conserva el borrador y revisa los cambios.');
      const v = change.value;
      if (v.kind === 'program') {
        v.program = orderedProgram(v.program);
        if (v.program.id !== change.id) throw Error('Identificador de rutina incompatible.');
        validateProgram(v.program, db.owner, catalog);
        if (v.archived) availablePrograms.delete(change.id);
        else availablePrograms.add(change.id);
      } else if (v.kind === 'exercise') {
        if (!v.exercise.name.trim() || !v.exercise.catalog_details?.muscle_group.trim())
          throw Error('Indica el nombre y el grupo muscular.');
        if (
          v.exercise.id !== change.id ||
          !v.exercise.catalog_details.personal ||
          (await db.catalog.get(change.id))
        )
          throw Error('Ejercicio personal incompatible.');
        catalog.add(change.id);
      } else if (change.id !== db.owner || (v.selected !== null && !availablePrograms.has(v.selected)))
        throw Error('Rutina no disponible para activar.');
      const row = { ...change, version: change.version + 1 };
      await db.library.put(row);
      await db.libraryQueue.add({ ...row, owner: db.owner, batch, operation: crypto.randomUUID() });
    }
    if (draftStamp) await db.meta.put({ key: 'program-draft-receipt', savedDraftStamp: draftStamp });
  });
}
export async function rebaseLibrary(db: AccountDatabase, remote: LibraryRow, useRemote: boolean) {
  await db.transaction('rw', [db.libraryQueue, db.library, db.libraryConflicts], async () => {
    const conflict = await db.libraryConflicts.get(remote.id);
    if (conflict?.version !== remote.version) throw Error('La versión remota ha cambiado.');
    const pending = await db.libraryQueue.where('id').equals(remote.id).sortBy('sequence');
    let version = remote.version;
    for (const op of pending)
      await db.libraryQueue.update(op.sequence!, { version: ++version, operation: crypto.randomUUID() });
    if (pending.length) {
      if (useRemote) {
        // Primero se acreditan los IDs usados por entrenamientos offline y después se recupera la versión elegida.
        const row = { ...remote, version: ++version };
        await db.library.put(row);
        await db.libraryQueue.add({
          ...row,
          owner: db.owner,
          batch: crypto.randomUUID(),
          operation: crypto.randomUUID(),
        });
      } else await db.library.update(remote.id, { version });
    }
    await db.libraryConflicts.delete(remote.id);
  });
}
export async function syncLibrary(
  db: AccountDatabase,
  client: SupabaseClient<Database>,
  signal: AbortSignal,
) {
  let cursor = (await db.meta.get('library-cursor'))?.cursor ?? 0;
  while (true) {
    const { data } = await client
      .from('routine_changes')
      .select('*')
      .eq('owner', db.owner)
      .gt('seq', cursor)
      .order('seq')
      .limit(50)
      .abortSignal(signal)
      .throwOnError();
    if (!data.length) break;
    await db.transaction('rw', [db.library, db.libraryQueue, db.libraryConflicts, db.meta], async () => {
      for (const row of data) {
        const value = row.value as unknown as LibraryValue;
        const received = { id: row.entity, version: row.version, value };
        const pending = await db.libraryQueue.where('id').equals(row.entity).toArray();
        const match = pending.find((op) => op.operation === row.operation);
        if (match) await db.libraryQueue.delete(match.sequence!);
        else if (pending.length && row.version >= Math.min(...pending.map((op) => op.version)))
          await db.libraryConflicts.put(received);
        else if (!pending.length) await db.library.put(received);
        cursor = row.seq;
      }
      await db.meta.put({ key: 'library-cursor', cursor });
    });
  }
  const pending = await db.libraryQueue.orderBy('sequence').toArray();
  const batches = new Map<string, typeof pending>();
  for (const op of pending) {
    const group = batches.get(op.batch) ?? [];
    group.push(op);
    batches.set(op.batch, group);
  }
  const blocked = new Set(await db.libraryConflicts.toCollection().primaryKeys());
  for (const ops of batches.values()) {
    const dependsOnConflict = ops.some(
      ({ id, value }) =>
        blocked.has(id) ||
        (value.kind === 'active' && value.selected !== null && blocked.has(value.selected)) ||
        (value.kind === 'program' &&
          value.program.days.some((d) => d.entries.some((e) => blocked.has(e.exercise_id)))),
    );
    if (dependsOnConflict) {
      for (const op of ops) blocked.add(op.id);
      continue;
    }
    const { error } = await client
      .rpc('write_routine_batch', {
        changes: ops.map(({ id, operation, version, value }) => ({
          id,
          operation,
          version,
          value,
        })) as unknown as Json,
      })
      .abortSignal(signal);
    if (error?.code === '40001') return false;
    if (error) throw error;
  }
  return !blocked.size;
}
export function privateExercise(
  name: string,
  group: string,
  secondary: string,
  equipment: string,
  measure: 'seconds' | 'reps',
  instructions: string,
  convention: string,
  id = crypto.randomUUID() as string,
): Exercise {
  return {
    id,
    name: name.trim(),
    muscles: [group, secondary].filter(Boolean).join(', '),
    technique: instructions,
    common_errors: '',
    source_page: null,
    source_position: null,
    weight_convention: convention,
    catalog_details: {
      english_name: '',
      muscle_group: group,
      equipment,
      primary_muscles: [group.trim()],
      secondary_muscles: secondary
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      measure,
      personal: true,
    },
  };
}
