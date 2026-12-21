export const PUBLIC_SLUG_BY_SOURCE: Record<string, string> = {
  'akzonobel-data-breach-targets-us-operations-supply-chain-cyberattacks-and-zero-trust-security-in-the':
    'akzonobel-data-breach-zero-trust',
  'crimson-collective-steals-570gb-from-red-hat-gitlab-nsa-and-dod-credentials-exposed-in-massive-repos':
    'crimson-collective-red-hat-gitlab',
  'icewarp-rce-vulnerability-cve-2025-14500-over-1200-email-servers-exposed-to-unauthenticated-remote-c':
    'icewarp-rce-cve-2025-14500',
};

export const SOURCE_SLUG_BY_PUBLIC: Record<string, string> = Object.fromEntries(
  Object.entries(PUBLIC_SLUG_BY_SOURCE).map(([source, pub]) => [pub, source]),
);

export function publicArticleSlug(slug: string): string {
  return PUBLIC_SLUG_BY_SOURCE[slug] || slug;
}

export function sourceArticleSlug(slug: string): string {
  return SOURCE_SLUG_BY_PUBLIC[slug] || slug;
}
