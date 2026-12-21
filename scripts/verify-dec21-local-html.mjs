#!/usr/bin/env node
import fs from 'node:fs';

function words(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean).length;
}

function hrefs(html) {
  return [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
}

const files = [
  'dist/terms/index.html',
  'dist/privacy/index.html',
  'dist/about/index.html',
  'dist/contact/index.html',
  'dist/games/index.html',
  'dist/recover/index.html',
  'dist/recover/nintendo/index.html',
  'dist/recover/steam/index.html',
  'dist/recover/steam/account-stolen/index.html',
  'dist/guides/valorant-van-9005-fix/index.html',
  'dist/guides/does-rainbow-six-siege-require-secure-boot/index.html',
  'dist/article/passkeys-for-gamers-platform-support/index.html',
  'dist/games/valorant/index.html',
  'dist/readiness/valorant/index.html',
  'dist/explore/index.html',
  'dist/platforms/index.html',
  'dist/tools/index.html',
  'dist/index.html',
  'dist/security-score/index.html',
  'dist/live-threat-dashboard/index.html',
  'dist/readiness/rainbow-six-siege/index.html',
  'dist/recover/discord/account-stolen/index.html',
  'dist/platforms/ea/security/index.html',
  'dist/platforms/discord/security/index.html',
];

for (const f of files) {
  if (!fs.existsSync(f)) {
    console.log('MISSING', f);
    continue;
  }
  const html = fs.readFileSync(f, 'utf8');
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '';
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '';
  const robots = (html.match(/name="robots" content="([^"]+)"/) || [])[1] || '';
  const gameHrefs = hrefs(html).filter((h) => h.includes('/games/'));
  const recoverHrefs = hrefs(html).filter((h) => h.includes('/recover/'));
  const readinessHrefs = hrefs(html).filter((h) => h.includes('/readiness/'));
  console.log(
    JSON.stringify({
      f,
      words: words(html),
      title,
      h1: h1.replace(/<[^>]+>/g, '').slice(0, 90),
      robots,
      ellipsis: title.includes('\u2026') || /title>[^<]*\.\.\./.test(html),
      where: html.includes('Where to go next'),
      games: new Set(gameHrefs).size,
      recover: new Set(recoverHrefs).size,
      readiness: new Set(readinessHrefs).size,
      discordWrong: html.includes('216679607'),
      eaLogin: html.includes('ea.com/login'),
      bitskins: html.includes('bitskins.com'),
      softwareApp: html.includes('SoftwareApplication'),
      offers: html.includes('"price"'),
      tomClancyBug: html.includes('Tom Clancy#39'),
      hasSteps: html.includes('>Steps<') || html.includes('>Windows gates<'),
      platformTitle: title,
    }),
  );
}

const sitemap = fs.readFileSync('public/sitemap.xml', 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const dupes = locs.filter((u, i) => locs.indexOf(u) !== i);
console.log(
  JSON.stringify({
    sitemapCount: locs.length,
    unique: new Set(locs).size,
    duplicateLocs: [...new Set(dupes)],
    threatScanner: locs.some((u) => u.includes('threat-scanner')),
    nintendo: locs.some((u) => u.endsWith('/recover/nintendo')),
    liveThreat: locs.some((u) => u.includes('live-threat-dashboard')),
    securityScore: locs.some((u) => u.includes('security-score')),
  }),
);
