// ─────────────────────────────────────────────────────────────────────────────
// Clerk authentication configuration
// ─────────────────────────────────────────────────────────────────────────────
// Publishable key only (safe in the browser). Never put CLERK_SECRET_KEY here.
//
// Coolify / Vite: set build-time VITE_CLERK_PUBLISHABLE_KEY (preferred).
// NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is accepted as an alias and mapped in Docker.
//
// Development instance (pk_test_) works but Clerk will warn in production and
// enforce usage limits. Prefer pk_live_ from a Clerk Production instance for
// thegridnexus.com: https://clerk.com/docs/deployments/overview
// ─────────────────────────────────────────────────────────────────────────────

const fromVite = (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined)?.trim() || '';
// Alias some hosts still set with the Next.js name.
const fromNextPublic =
  (import.meta.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY as string | undefined)?.trim() || '';

/** Current Clerk frontend API instance: mature-bison-725 (publishable only). */
const EMBEDDED_PUBLISHABLE_KEY =
  'pk_test_bWF0dXJlLWJpc29uLTcyNS5jbGVyay5hY2NvdW50cy5kZXYk';

function pickPublishableKey(): string {
  for (const candidate of [fromVite, fromNextPublic, EMBEDDED_PUBLISHABLE_KEY]) {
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
