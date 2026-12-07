import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../auth/database.types';

const deviceKey = 'gym-rest-push-device';
export const pushOwnerKey = 'gym-rest-push-owner';
export function pushDevice() {
  let id = localStorage.getItem(deviceKey);
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(deviceKey, id); }
  return id;
}
export function pushRevision() {
  const key = 'gym-rest-push-revision';
  const next = Math.max(Date.now(), Number(localStorage.getItem(key) || 0) + 1);
  localStorage.setItem(key, String(next));
  return next;
}
export async function callRestPush(client: SupabaseClient<Database>, body: Record<string, unknown>) {
  const result = await client.functions.invoke<{ publicKey?: string; accepted?: boolean }>('rest-push', { body });
  if (result.error || !result.data) throw new Error('No se pudo contactar con los avisos remotos.');
  return result.data;
}
/** Un cierre de sesión no debe esperar indefinidamente una conexión fallida. */
export async function revokeRestPush(client?: SupabaseClient<Database>) {
  if (!localStorage.getItem(pushOwnerKey)) return;
  localStorage.removeItem(pushOwnerKey);
  const cancel = async () => {
    if (client && navigator.onLine) await callRestPush(client, {
      action: 'cancel', device: pushDevice(), revision: pushRevision(),
    });
  };
  const unsubscribe = async () => {
    const registration = await navigator.serviceWorker?.getRegistration();
    const subscription = await registration?.pushManager.getSubscription();
    await subscription?.unsubscribe();
  };
  await Promise.race([
    Promise.allSettled([cancel(), unsubscribe()]),
    new Promise<void>(resolve => setTimeout(resolve, 1500)),
  ]);
}
