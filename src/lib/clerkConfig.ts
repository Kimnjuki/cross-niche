// ─────────────────────────────────────────────────────────────────────────────
// Clerk authentication configuration
// ─────────────────────────────────────────────────────────────────────────────
// Publishable key only (safe in the browser). Never put CLERK_SECRET_KEY here.
//
// Coolify / Vite: set build-time VITE_CLERK_PUBLISHABLE_KEY (preferred).
// NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is accepted as an alias and mapped in Docker.
//
// Prefer pk_live_ from a Clerk Production instance for thegridnexus.com.
// Development instances (pk_test_) warn in production and enforce usage limits:
// https://clerk.com/docs/deployments/overview
//
// No hardcoded fallback — missing env disables Clerk UI instead of silently
// shipping a development key to production.
// ─────────────────────────────────────────────────────────────────────────────

const fromVite = (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined)?.trim() || '';
// Alias some hosts still set with the Next.js name.
const fromNextPublic =
  (import.meta.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY as string | undefined)?.trim() || '';

function pickPublishableKey(): string {
  for (const candidate of [fromVite, fromNextPublic]) {
    if (candidate.startsWith('pk_live_') || candidate.startsWith('pk_test_')) {
      return candidate;
    }
  }
  return '';
}

export const CLERK_PUBLISHABLE_KEY = pickPublishableKey();
export const clerkPublishableKey = CLERK_PUBLISHABLE_KEY;
export const isClerkEnabled = Boolean(CLERK_PUBLISHABLE_KEY);
export const isClerkDevelopmentInstance = CLERK_PUBLISHABLE_KEY.startsWith('pk_test_');
