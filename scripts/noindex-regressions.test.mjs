/**
 * Noindex regression tests — The Grid Nexus
 *
 * Pins the 2026-12-26 CSV findings:
 *   - Six manually re-reviewed guides are indexable and listed in the article
 *     sitemap; they are absent from the fabricated/noindex lists.
 *   - The rest of the fabricated batch stays noindex and out of every sitemap.
 *   - /tools is an indexable hub; /tools/gaming-copilot stays intentionally
 *     noindex and out of the sitemap.
 *   - Recovery hubs and account-stolen scenarios are indexable; every other
 *     recovery scenario stays noindex and out of the main sitemap.
 *
 * Run: npm run test:seo
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

import { DEMOTE_SLUGS, KEEP_SLUGS, isOnNicheArticle } from './lib/off-niche-articles.mjs';

const root = new URL('../', import.meta.url);
const read = (relative) => fs.readFileSync(new URL(relative, root), 'utf8');
const readIfExists = (relative) => {
  const url = new URL(relative, root);
  return fs.existsSync(url) ? fs.readFileSync(url, 'utf8') : null;
};

const robotsOf = (html) => {
  const match = html.match(/<meta name="robots" content="([^"]*)"/i);
  return match ? match[1].trim().toLowerCase() : 'MISSING';
};

const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const snapshotRaw = read('src/data/content-snapshot.json');
const snapshot = JSON.parse(snapshotRaw);
const docs = Array.isArray(snapshot)
  ? snapshot
  : snapshot.docs ?? snapshot.documents ?? snapshot.items ?? [];
const docsBySlug = new Map(docs.map((doc) => [doc.slug, doc]));

const sitemapMain = readIfExists('public/sitemap.xml');
const sitemapArticles = readIfExists('public/sitemap-articles.xml');

// Re-reviewed after the April 2026 batch: these contain supportable analysis
// (gray-market economics, generic hardening, platform account recovery, real
// Bluetooth attack research, and a "new breach" debunk) rather than the fake
// stats/CVEs/"we tested" claims that demoted the rest of the batch.
const RESTORED_SLUGS = [
  'game-key-reseller-scams-g2a-cdkeys',
  'minecraft-server-security-guide',
  'nintendo-switch-2-security-guide',
  'steam-controller-security-risks-gamers',
  'twitch-accounts-hacked-breach-guide-2026',
  'gaming-headset-malware-privacy-guide',
];

const FABRICATED_EXPLICIT_SLUGS = [
  'gmail-hack-attacks-surge-gamers-2fa-2026',
  'bitwarden-security-incident-gaming-password-manager',
  'steam-account-takeover-protection-guide-2026',
  'xbox-rebrand-security-changes-gamers',
  'razer-synapse-security-vulnerability-fix',
  'gaming-pc-antivirus-best-2026',
  'fortnite-valorant-updates-2026-security-patches',
  'windows-11-anti-cheat-broken-fix-guide',
  'vpn-gaming-security-latency-test-2026',
  'ai-enhanced-game-security-anti-cheat-machine-learning-2026',
  'game-cheating-exploit-detection-analytics-cheat-intelligence-2026',
  'game-monetization-anti-fraud-intelligence-2026-in-app-purchases',
];

const FABRICATED_UNPUBLISHED_SLUGS = [
  'discord-malware-gamers-how-to-stay-safe',
  'fake-game-cheats-malware-account-stealer',
  'sim-swapping-gaming-accounts-protection',
  'roblox-parents-guide-account-security-safety',
  'twitch-streamer-security-guide-doxxing-swatting',
  'game-account-security-anti-phishing-2026-gaming-platforms',
];

const DEMOTED_SLUGS = [...FABRICATED_EXPLICIT_SLUGS, ...FABRICATED_UNPUBLISHED_SLUGS];

test('the six re-reviewed guides are on-niche, un-noindexed, and sitemapped', () => {
  for (const slug of RESTORED_SLUGS) {
    assert.ok(KEEP_SLUGS.has(slug), `${slug} missing from kept-article-slugs.json`);
    assert.ok(!DEMOTE_SLUGS.has(slug), `${slug} still in the demote list`);
    assert.ok(isOnNicheArticle({ slug, contentType: 'gaming' }), `${slug} is classified off-niche`);

    const doc = docsBySlug.get(slug);
    assert.ok(doc, `${slug} missing from content-snapshot.json`);
    assert.equal(doc.noindex, false, `${slug} should not be noindex`);
    assert.equal(doc.noindexReason, undefined, `${slug} still has a noindexReason`);

    assert.ok(
      locs(sitemapArticles).some((loc) => loc === `https://thegridnexus.com/article/${slug}`),
      `${slug} missing from sitemap-articles.xml`
    );
    assert.ok(
      !locs(sitemapMain).some((loc) => loc === `https://thegridnexus.com/article/${slug}`),
      `${slug} must live in the article sitemap, not the main sitemap`
    );

    const html = readIfExists(`dist/article/${slug}/index.html`);
    if (html) {
      assert.match(robotsOf(html), /\bindex\b/, `${slug} dist HTML is not indexable: ${robotsOf(html)}`);
      assert.match(
        html,
        new RegExp(`<link rel="canonical" href="https://thegridnexus.com/article/${slug}"`),
        `${slug} dist HTML is not self-canonical`
      );
    }
  }
});

test('the fabricated batch stays noindex and out of every sitemap', () => {
  for (const slug of DEMOTED_SLUGS) {
    assert.ok(DEMOTE_SLUGS.has(slug), `${slug} missing from the demote list`);
    assert.ok(!KEEP_SLUGS.has(slug), `${slug} unexpectedly restored`);
    assert.ok(!isOnNicheArticle({ slug, contentType: 'gaming' }), `${slug} classified on-niche`);

    const doc = docsBySlug.get(slug);
    if (doc) {
      assert.equal(doc.noindex, true, `${slug} should be noindex in the snapshot`);
      assert.match(String(doc.noindexReason), /Fabricated\/unverifiable/, `${slug} lost its demotion reason`);
    }

    assert.ok(
      !locs(sitemapArticles).some((loc) => loc === `https://thegridnexus.com/article/${slug}`),
      `${slug} unexpectedly listed in sitemap-articles.xml`
    );
    assert.ok(
      !locs(sitemapMain).some((loc) => loc === `https://thegridnexus.com/article/${slug}`),
      `${slug} unexpectedly listed in sitemap.xml`
    );

    const html = readIfExists(`dist/article/${slug}/index.html`);
    if (html) {
      assert.match(robotsOf(html), /\bnoindex\b/, `${slug} dist HTML is not noindex: ${robotsOf(html)}`);
    }
  }
});

test('Convex fabricated list matches the source of truth and can restore the six', () => {
  const convex = read('convex/noindexFabricatedArticles.ts');
  const start = convex.indexOf('const FABRICATED_SLUGS = [');
  assert.ok(start >= 0, 'FABRICATED_SLUGS array missing');
  const end = convex.indexOf('];', start);
  const fabricated = new Set([...convex.slice(start, end).matchAll(/'([^']+)'/g)].map((m) => m[1]));

  for (const slug of RESTORED_SLUGS) {
    assert.ok(!fabricated.has(slug), `${slug} still in the Convex fabricated list`);
  }
  for (const slug of DEMOTED_SLUGS) {
    assert.ok(fabricated.has(slug), `${slug} missing from the Convex fabricated list`);
  }
  assert.match(convex, /export const restoreLegitimateArticles/, 'restoreLegitimateArticles mutation missing');
});

test('/tools is an indexable sitemapped hub and gaming-copilot stays noindex', () => {
  assert.ok(locs(sitemapMain).includes('https://thegridnexus.com/tools'), '/tools missing from sitemap.xml');
  assert.ok(
    !locs(sitemapMain).includes('https://thegridnexus.com/tools/gaming-copilot'),
    '/tools/gaming-copilot is noindex but listed in sitemap.xml'
  );

  const toolsHtml = readIfExists('dist/tools/index.html');
  if (toolsHtml) {
    assert.match(robotsOf(toolsHtml), /\bindex\b/, `/tools dist HTML is not indexable: ${robotsOf(toolsHtml)}`);
    assert.match(
      toolsHtml,
      /<link rel="canonical" href="https:\/\/thegridnexus\.com\/tools" \/>/,
      '/tools dist HTML is not self-canonical'
    );
  }

  const copilotHtml = readIfExists('dist/tools/gaming-copilot/index.html');
  if (copilotHtml) {
    assert.match(robotsOf(copilotHtml), /\bnoindex\b/, `/tools/gaming-copilot dist HTML is not noindex: ${robotsOf(copilotHtml)}`);
    assert.match(
      copilotHtml,
      /<link rel="canonical" href="https:\/\/thegridnexus\.com\/tools\/gaming-copilot" \/>/,
      '/tools/gaming-copilot dist HTML is not self-canonical'
    );
  }
});

test('recovery pages follow the account-stolen-only indexability rule', (t) => {
  const recoverRoot = fileURLToPath(new URL('../dist/recover/', import.meta.url));
  if (!fs.existsSync(recoverRoot)) return t.skip('dist/recover not generated by the build');

  const pages = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        const index = path.join(full, 'index.html');
        if (fs.existsSync(index)) pages.push(index);
        walk(full);
      }
    }
  };
  walk(recoverRoot);
  assert.ok(pages.length > 0, 'no recovery HTML pages found');

  for (const full of pages) {
    const relative = path.relative(recoverRoot, full).split(path.sep).join('/');
    const parts = relative.split('/');
    const isHub = parts.length <= 2; // index.html or <platform>/index.html
    const scenario = parts.length === 3 ? parts[1] : null;
    const shouldBeIndexed = isHub || scenario === 'account-stolen';
    const robots = robotsOf(fs.readFileSync(full, 'utf8'));
    assert.ok(
      shouldBeIndexed ? robots.includes('index') : robots.includes('noindex'),
      `${relative} should be ${shouldBeIndexed ? 'index' : 'noindex'} but is ${robots}`
    );
  }
});

test('the recovery sitemap lists hubs and account-stolen only', () => {
  assert.ok(sitemapMain, 'public/sitemap.xml is missing');
  const recoveryUrls = locs(sitemapMain).filter((loc) => new URL(loc).pathname.startsWith('/recover'));
  assert.ok(recoveryUrls.includes('https://thegridnexus.com/recover'), '/recover hub missing from sitemap');

  for (const loc of recoveryUrls) {
    const parts = new URL(loc).pathname.replace(/\/+$/, '').split('/').filter(Boolean);
    const isHub = parts.length <= 2;
    const isAccountStolen = parts[parts.length - 1] === 'account-stolen';
    assert.ok(isHub || isAccountStolen, `${loc} is a non-account-stolen recovery scenario in the sitemap`);
  }

  assert.ok(
    recoveryUrls.some((loc) => new URL(loc).pathname.endsWith('/steam/account-stolen')),
    'steam account-stolen page missing from sitemap.xml'
  );
});