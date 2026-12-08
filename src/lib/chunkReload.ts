/** Session key for Vite chunk-miss recovery after a deploy. */
export const CHUNK_RELOAD_KEY = '__gnx_chunk_reload__';

/** Allow another hard-reload after this window (mid-deploy races). */
export const CHUNK_RELOAD_TTL_MS = 45_000;

/**
 * Returns true once when a chunk-load failure should trigger a hard reload.
 * Uses a timestamp so a failed reload during rollout can retry after the TTL.
 */
export function shouldReloadForChunkError(): boolean {
  if (typeof sessionStorage === 'undefined') return false;
  const now = Date.now();
  const raw = sessionStorage.getItem(CHUNK_RELOAD_KEY);
  if (raw) {
    const last = Number(raw);
    if (Number.isFinite(last) && now - last < CHUNK_RELOAD_TTL_MS) {
      return false;
    }
  }
  sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
  return true;
}

export function isChunkLoadErrorMessage(message: string | undefined): boolean {
  if (!message) return false;
  return (
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('error loading dynamically imported module')
  );
}
