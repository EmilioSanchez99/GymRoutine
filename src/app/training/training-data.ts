import type { AccountDatabase } from "../workouts/account-database";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "../auth/database.types";

export const modalities = ["Búlder", "Deportiva", "Técnica", "Otra"] as const;
export const intensities = ["Suave", "Moderada", "Intensa"] as const;
export const areas = [
  "Dedos",
  "Antebrazos",
  "Bíceps",
  "Codos",
  "Hombros",
  "Espalda",
  "Pecho",
  "Piernas",
  "Otras",
];
interface Entry {
  date: string;
  notes: string;
  zones: string[];
}
export type TrainingData =
  | { kind: "module"; enabled: boolean }
  | (Entry & {
      kind: "climb";
      time: string;
      mode: (typeof modalities)[number];
      minutes: number;
      intensity: (typeof intensities)[number];
      rpe: number | null;
      fatigue: number | null;
    })
  | (Entry & {
      kind: "recovery";
      fatigue: number | null;
      recovery: number | null;
    })
  | { kind: "body"; date: string; kg: number; cm: number; fat: number | null };
export interface TrainingRow {
  id: string;
  owner: string;
  version: number;
  updated: string;
  deleted: boolean;
  data: TrainingData;
}
export interface Mutation {
  id: string;
  row: TrainingRow;
}
export const bmi = (kg: number, cm: number) => kg / (cm / 100) ** 2;
export function validate(data: TrainingData) {
  if (data.kind === "module") return;
  const date = new Date(data.date + "T12:00:00Z");
  if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== data.date)
    throw Error("Revisa la fecha.");
  const score = (n: number | null, min: number) =>
    n === null || (Number.isInteger(n) && n >= min && n <= 10);
  if (data.kind === "body") {
    if (
      ![data.kg, data.cm].every((x) => Number.isFinite(x) && x > 0) ||
      (data.fat !== null &&
        (!Number.isFinite(data.fat) || data.fat < 0 || data.fat > 100))
    )
      throw Error("Revisa el peso, la altura y el porcentaje de grasa.");
    return;
  }
  if (
    data.zones.some((z) => !areas.includes(z)) ||
    data.notes.length > 2000 ||
    !score(data.fatigue, 0)
  )
    throw Error("Revisa las sensaciones y observaciones.");
  if (data.kind === "recovery") {
    if (
      !score(data.recovery, 0) ||
      (data.recovery === null &&
        data.fatigue === null &&
        !data.zones.length &&
        !data.notes.trim())
    )
      throw Error("Indica al menos una sensación.");
  } else if (
    !modalities.includes(data.mode) ||
    !intensities.includes(data.intensity) ||
    !Number.isInteger(data.minutes) ||
    data.minutes < 1 ||
    data.minutes > 1440 ||
    !score(data.rpe, 1) ||
    (data.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(data.time))
  )
    throw Error("Revisa la modalidad, la hora, la duración y el esfuerzo.");
}
export async function saveTraining(
  db: AccountDatabase,
  data: TrainingData,
  id: string,
  expected: number,
  deleted = false,
  draftKey?:string,
) {
  validate(data);
  await db.transaction("rw", [db.training, db.meta], async () => {
    const old = await db.training.get(id);
    if ((old?.version ?? 0) !== expected || old?.deleted)
      throw Error(
        "Este registro ha cambiado. Vuelve a abrirlo antes de guardar.",
      );
    if (
      (old && old.data.kind !== data.kind) ||
      (data.kind === "module") !== (id === db.owner)
    )
      throw Error("Tipo de registro incompatible.");
    const preference = (await db.training.get(db.owner))?.data;
    if (
      data.kind !== "module" &&
      !(preference?.kind === "module" && preference.enabled)
    )
      throw Error("Activa el módulo en Perfil.");
    const row = {
      id,
      owner: db.owner,
      data,
      deleted,
      updated: new Date().toISOString(),
      version: expected + 1,
    };
    const queue = (await db.meta.get("training-queue"))?.trainingQueue ?? [];
    await db.training.put(row);
    if(draftKey)await db.meta.delete(draftKey);
    await db.meta.put({
      key: "training-queue",
      trainingQueue: [...queue, { id: crypto.randomUUID(), row }],
    });
  });
}
export async function syncTraining(
  db: AccountDatabase,
  client: SupabaseClient<Database>,
  signal: AbortSignal,
) {
  const { data: preferences, error: unitError } = await client
    .from("user_preferences")
    .select("weight_unit")
    .eq("user_id", db.owner)
    .abortSignal(signal)
    .maybeSingle();
  if (unitError) throw unitError;
  if (preferences && (await db.meta.get("training-unit"))?.weightUnit !== preferences.weight_unit)
    await db.meta.put({
      key: "training-unit",
      weightUnit: preferences.weight_unit,
    });
  const queue = (await db.meta.get("training-queue"))?.trainingQueue ?? [];
  let clean = true;
  const blocked = new Set<string>();
  for (const mutation of queue) {
    if (blocked.has(mutation.row.id)) continue;
    const { error } = await client
      .rpc("write_training", {
        operation: mutation.id,
        record: mutation.row as unknown as Json,
      })
      .abortSignal(signal);
    if (error?.code === "40001") {
      const {data:head}=await client.from('training_changes').select('record').eq('owner',db.owner)
        .eq('entity',mutation.row.id).order('version',{ascending:false}).limit(1).abortSignal(signal).single().throwOnError();
      const remote=head.record as unknown as TrainingRow;
      if(remote.owner!==db.owner || remote.id!==mutation.row.id)throw Error('Registro incompatible');
      await db.transaction('rw',db.meta,async()=>{
        const current=(await db.meta.get('training-queue'))?.trainingQueue??[];
        if(current.some(m=>m.id===mutation.id))await db.meta.put({key:'training-conflict:'+remote.id,trainingConflict:remote});
      });
      clean = false;
      blocked.add(mutation.row.id);
      continue;
    }
    if (error) throw error;
    await db.transaction("rw", db.meta, async () => {
      const latest = (await db.meta.get("training-queue"))?.trainingQueue ?? [];
      await db.meta.put({
        key: "training-queue",
        trainingQueue: latest.filter((x) => x.id !== mutation.id),
      });
    });
  }
  let cursor = (await db.meta.get("training-cursor"))?.cursor ?? 0;
  for (;;) {
    const { data } = await client
      .from("training_changes")
      .select("seq,record")
      .eq("owner", db.owner)
      .gt("seq", cursor)
      .order("seq")
      .limit(50)
      .abortSignal(signal)
      .throwOnError();
    if (!data.length) break;
    await db.transaction("rw", [db.training, db.meta], async () => {
      const pending =
        (await db.meta.get("training-queue"))?.trainingQueue ?? [];
      for (const item of data) {
        const row = item.record as unknown as TrainingRow;
        if (row.owner !== db.owner) throw Error("Propietario incompatible.");
        if (
          !pending.some((m) => m.row.id === row.id) &&
          ((await db.training.get(row.id))?.version ?? 0) <= row.version
        )
          await db.training.put(row);

        cursor = item.seq;
      }
      await db.meta.put({ key: "training-cursor", cursor });
    });
    if (data.length < 50) break;
  }
  return clean;
}

export async function resolveTraining(db: AccountDatabase, id: string, localVersion: number, remoteVersion: number, keepLocal: boolean) {
  await db.transaction('rw', [db.meta, db.training], async () => {
    const key = 'training-conflict:' + id;
    const remote = (await db.meta.get(key))?.trainingConflict;
    if (!remote) return;
    const local = await db.training.get(id);
    if (!local || local.version !== localVersion || remote.version !== remoteVersion || remote.owner !== db.owner || local.owner !== db.owner)
      throw Error('El registro ha cambiado. Revisa las versiones de nuevo.');
    const queue = (await db.meta.get('training-queue'))?.trainingQueue ?? [];
    const remaining = queue.filter(m => m.row.id !== id);
    await db.training.put(remote);
    if (keepLocal && !(local.deleted && remote.deleted)) {
      const row = {...local, id: remote.deleted ? crypto.randomUUID() : id,
        version: remote.deleted ? 1 : remote.version + 1, updated: new Date().toISOString()};
      remaining.push({id: crypto.randomUUID(), row});
      await db.training.put(row);
    }
    await db.meta.put({key:'training-queue',trainingQueue:remaining});
    await db.meta.delete(key);
  });
}
