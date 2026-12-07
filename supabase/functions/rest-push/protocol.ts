export type Subscription = { endpoint: string; keys: { p256dh: string; auth: string } };
export function subscription(value: unknown): Subscription | undefined {
  if (!value || typeof value !== 'object') return;
  const s = value as Partial<Subscription>;
  if (typeof s.endpoint !== 'string' || s.endpoint.length > 2048 || !s.keys ||
      !/^[A-Za-z0-9_-]{87}$/.test(s.keys.p256dh ?? '') ||
      !/^[A-Za-z0-9_-]{22}$/.test(s.keys.auth ?? '')) return;
  try {
    const url = new URL(s.endpoint);
    const host = url.hostname;
    const allowed = host === 'fcm.googleapis.com' || host === 'updates.push.services.mozilla.com' ||
      host === 'web.push.apple.com' || host.endsWith('.push.apple.com') ||
      host.endsWith('.notify.windows.com');
    if (!allowed || url.protocol !== 'https:' || url.port || url.username || url.password || url.hash) return;
    return { endpoint: url.href, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } };
  } catch { return; }
}
export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function payload(sound: boolean) {
  return JSON.stringify({ notification: {
    title: 'Descanso terminado', body: 'Ya puedes continuar tu entrenamiento.',
    tag: 'gym-rest', silent: !sound,
    data: { onActionClick: { default: { operation: 'navigateLastFocusedOrOpen', url: '/entrenamientos' } } },
  } });
}
