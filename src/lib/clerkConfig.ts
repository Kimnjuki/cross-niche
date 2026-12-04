// ─────────────────────────────────────────────────────────────────────────────
// Clerk authentication configuration
// ─────────────────────────────────────────────────────────────────────────────
// Prefer a production publishable key from the build env. Never ship pk_test_
// to production — Clerk enforces strict usage limits on development instances.
// Set VITE_CLERK_PUBLISHABLE_KEY=pk_live_… in Coolify build-time variables.
// ─────────────────────────────────────────────────────────────────────────────

const ENV_KEY = (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined)?.trim() || '';
const DEV_FALLBACK_KEY =
  'pk_test_aW5ub2NlbnQtbWFtbW90aC05NzkwLmNsZXJrLmFjY291bnRzLmRldiQ';

/** Publishable key used by ClerkProvider (empty when production would get a test key). */
export const CLERK_PUBLISHABLE_KEY = (() => {
  if (ENV_KEY.startsWith('pk_live_') || ENV_KEY.startsWith('pk_test_')) {
    return ENV_KEY;
  }
  // Local/dev only — production builds must supply pk_live_ via env.
  if (import.meta.env.DEV) return DEV_FALLBACK_KEY;
  return '';
})();

export const clerkPublishableKey = CLERK_PUBLISHABLE_KEY;

/** True only when a usable key is present and safe for this environment. */
export const isClerkEnabled = (() => {
  if (!CLERK_PUBLISHABLE_KEY) return false;
  if (CLERK_PUBLISHABLE_KEY.startsWith('pk_live_')) return true;
  // Allow test keys in Vite dev only — never in production builds.
  return import.meta.env.DEV && CLERK_PUBLISHABLE_KEY.startsWith('pk_test_');
})();
