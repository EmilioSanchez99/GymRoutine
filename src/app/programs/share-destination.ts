export const validLink = (token: string | null): token is string => !!token && /^[0-9a-f]{64}$/.test(token);
const pendingKey = 'gymroutine-return-share';
export const hasPendingShare = () => validLink(sessionStorage.getItem(pendingKey));
export function rememberShare(token: string | null) {
  if (validLink(token)) sessionStorage.setItem(pendingKey, token);
}
export function shareDestination() {
  const token = sessionStorage.getItem(pendingKey);
  sessionStorage.removeItem(pendingKey);
  return validLink(token) ? '/r#' + token : '/inicio';
}

