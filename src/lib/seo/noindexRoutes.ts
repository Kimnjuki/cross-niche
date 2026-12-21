/**
 * Paths that must stay `noindex, follow` after SPA hydration.
 * Keep in sync with NON_INDEXABLE_ROUTES in scripts/lib/route-metadata.mjs.
 */
export const NOINDEX_PATHS = new Set([
  '/signin',
  '/signup',
  '/search',
  '/notifications',
  '/settings',
  '/bookmarks',
  '/profile',
  '/security-profile',
  '/subscription',
  '/subscription/management',
  '/newsletter/verify',
  '/simple',
  '/enhanced',
  '/enhanced-simple',
  '/original-index',
  '/tools-old',
  '/seo-checklist',
  '/keyword-gap-analysis',
  '/sitemap',
  '/api',
  '/forums',
  '/podcasts',
  '/mobile',
  '/videos',
  '/community-threats',
  '/nexus-studio',
  '/live-threat-dashboard',
  '/security-score',
  '/tools/security-hub',
]);

export function isNoindexPath(pathname: string): boolean {
  const path = (pathname.replace(/\/$/, '') || '/').toLowerCase();
  return NOINDEX_PATHS.has(path);
}
