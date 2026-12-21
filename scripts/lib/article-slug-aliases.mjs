/**
 * Public article URL aliases for ISS-12.
 * Convex still stores the original clipped slugs; the site serves short,
 * word-boundary slugs and 301s the old paths.
 */
export const PUBLIC_SLUG_BY_SOURCE = {
  'akzonobel-data-breach-targets-us-operations-supply-chain-cyberattacks-and-zero-trust-security-in-the':
    'akzonobel-data-breach-zero-trust',
  'crimson-collective-steals-570gb-from-red-hat-gitlab-nsa-and-dod-credentials-exposed-in-massive-repos':
    'crimson-collective-red-hat-gitlab',
  'icewarp-rce-vulnerability-cve-2025-14500-over-1200-email-servers-exposed-to-unauthenticated-remote-c':
    'icewarp-rce-cve-2025-14500',
};

export const SOURCE_SLUG_BY_PUBLIC = Object.fromEntries(
  Object.entries(PUBLIC_SLUG_BY_SOURCE).map(([source, pub]) => [pub, source]),
);

export function publicArticleSlug(slug) {
  const value = String(slug ?? '');
  return PUBLIC_SLUG_BY_SOURCE[value] || value;
}

export function sourceArticleSlug(slug) {
  const value = String(slug ?? '');
  return SOURCE_SLUG_BY_PUBLIC[value] || value;
}

/** Cut a slug at a word boundary; never mid-word. */
export function slugify(input, max = 80) {
  const base = String(input ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (base.length <= max) return base;
  return base.slice(0, max).replace(/-[^-]*$/, '');
}
