#!/usr/bin/env node
/**
 * SEO Sitemap Generator — The Grid Nexus
 *
 * Generates clean, valid sitemaps that ONLY contain URLs which resolve to
 * real, indexable pages. This fixes the GSC coverage issues:
 *   - "Excluded by noindex" (phantom article URLs that render Article-Not-Found)
 *   - "Not found (404)" (URLs pointing to non-existent pages)
 *   - "Discovered/Crawled - currently not indexed" (SPA pages Google can't render)
 *   - "Duplicate, Google chose different canonical" (route/canonical mismatch)
 *
 * Data source: shared build-time content source (scripts/lib/content-source.mjs)
 * — committed content-snapshot.json first, then live Convex, then mockData.ts.
 *
 * Run: node scripts/generate-seo-sitemaps.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadPublishedContent, canonicalUrlFor, fetchGuidesAndTopics } from './lib/content-source.mjs';
import { authorProfiles } from './lib/author-source.mjs';
import { isOnNicheArticle } from './lib/off-niche-articles.mjs';
import {
  ROUTE_METADATA,
  INDEXABLE_ROUTES,
  NON_INDEXABLE_ROUTES,
  isNonIndexable,
} from './lib/route-metadata.mjs';
import { loadHowToGuides } from './lib/howto-guides-source.mjs';
import { loadAntiCheatMatrixGames } from './lib/anti-cheat-matrix-source.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const BASE_URL = 'https://thegridnexus.com';
const TODAY = new Date().toISOString().split('T')[0];

const PLACEHOLDER_TITLE_PATTERNS = [
  /^Sec\s+\d+(\s*\|.*)?$/i,
  /^Tech\s+\d+(\s*\|.*)?$/i,
  /^Game\s+\d+(\s*\|.*)?$/i,
  /^Rivacy(\s*\|.*)?$/i,
];

function isPlaceholderTitle(title) {
  if (!title) return false;
  return PLACEHOLDER_TITLE_PATTERNS.some((pattern) => pattern.test(title.trim()));
}

// ── Guides & topics come from the shared content-source lib ────────────────
// (best-effort Convex fetch; all failures degrade to empty arrays)

// ── XML helpers ─────────────────────────────────────────────────────────────
function escapeXml(str) {
  if (!str) return '';
  const amp = String.fromCharCode(38);
  return String(str)
    .replace(/&/g, amp + 'amp;')
    .replace(/</g, amp + 'lt;')
    .replace(/>/g, amp + 'gt;')
    .replace(/"/g, amp + 'quot;')
    .replace(/'/g, amp + 'apos;');
}

function urlEntry(loc, lastmod, image = '') {
  // P1-T2: actually USE the declared image namespace for entries that have one.
  const imageXml = image
    ? `\n    <image:image>\n      <image:loc>${escapeXml(image)}</image:loc>\n    </image:image>`
    : '';
  return `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}${imageXml}\n  </url>`;
}

// ── Static pages: DERIVED from ROUTE_METADATA (single source of truth) ─────
// INDEXABLE_ROUTES + author profiles (excluding the editorial-team aggregate).
// The old hand-maintained list drifted: it shipped /security-profile,
// /api, /sitemap, /seo-checklist, /keyword-gap-analysis (all noindex or
// robots-blocked → "Submitted URL blocked by robots.txt") plus
// /notifications and /settings (private). Those are now impossible —
// generateMainSitemap() also filters via isNonIndexable() as a second net.
function getStaticPages() {
  const pages = INDEXABLE_ROUTES.map((route) => ({
    loc: route.path === '/' ? `${BASE_URL}/` : `${BASE_URL}${route.path}`,
    lastmod: '',
  }));
  // Real author profiles only (authorData.ts). Fabricated personas were
  // removed; remaining bylines are E-E-A-T signals and ship indexable shells.
  for (const slug of Object.keys(authorProfiles)) {
    if (!slug || slug === 'the-grid-nexus-editorial-team') continue;
    pages.push({ loc: `${BASE_URL}/author/${slug}`, lastmod: '' });
  }
  return pages;
}

// ── Nexus Security Grade pages (from src/data/game-library.json) ───────────
function getGamePages() {
  const libPath = path.join(projectRoot, 'src', 'data', 'game-library.json');
  if (!fs.existsSync(libPath)) return [];
  try {
    const lib = JSON.parse(fs.readFileSync(libPath, 'utf8'));
    const games = Array.isArray(lib.games) ? lib.games : [];
    const pages = [
      { loc: `${BASE_URL}/games`, lastmod: '' },
      { loc: `${BASE_URL}/threats`, lastmod: '' },
    ];
    for (const g of games) {
      if (!g.slug) continue;
      pages.push({
        loc: `${BASE_URL}/games/${g.slug}`,
        lastmod: g.updatedAt ? new Date(g.updatedAt).toISOString().slice(0, 10) : '',
      });
    }
    return pages;
  } catch {
    return [];
  }
}

// ── Recovery navigator pages (from src/data/recovery-playbooks.json) ──────
// Crawl-budget trim (2026-11-28): submit hubs only (`/recover` +
// `/recover/{platform}`). Scenario guides (`/recover/{platform}/{scenario}`)
// remain live with `noindex, follow` and are linked from hubs — listing all
// 56 near-duplicates in the sitemap produced GSC "Discovered — currently
// not indexed" at scale on a young domain.
function getRecoveryPages() {
  const libPath = path.join(projectRoot, 'src', 'data', 'recovery-playbooks.json');
  if (!fs.existsSync(libPath)) return [];
  try {
    const lib = JSON.parse(fs.readFileSync(libPath, 'utf8'));
    const pages = Array.isArray(lib.pages) ? lib.pages : [];
    const out = [{ loc: `${BASE_URL}/recover`, lastmod: '' }];
    const hubSlugs = new Set();
    for (const p of pages) {
      if (!p.platform?.slug) continue;
      if (hubSlugs.has(p.platform.slug)) continue;
      hubSlugs.add(p.platform.slug);
      out.push({ loc: `${BASE_URL}/recover/${p.platform.slug}`, lastmod: '' });
    }
    return out;
  } catch {
    return [];
  }
}

// ── Platform security hub pages (from src/data/platform-security.json) ─────
function getPlatformHubPages() {
  const libPath = path.join(projectRoot, 'src', 'data', 'platform-security.json');
  if (!fs.existsSync(libPath)) return [];
  try {
    const lib = JSON.parse(fs.readFileSync(libPath, 'utf8'));
    const platforms = Array.isArray(lib.platforms) ? lib.platforms : [];
    const out = [{ loc: `${BASE_URL}/platforms`, lastmod: '' }];
    for (const p of platforms) {
      if (!p.slug) continue;
      out.push({ loc: `${BASE_URL}/platforms/${p.slug}/security`, lastmod: '' });
    }
    return out;
  } catch {
    return [];
  }
}

// ── "Is it safe?" safety verdict pages (from src/data/safety-verdicts.json) ──
// Crawl-budget trim: advertise the hub only. Individual verdicts stay
// indexable and linked from /safety; sitemap discovery is reserved for
// money pages until domain authority catches up.
function getSafetyPages() {
  return [{ loc: `${BASE_URL}/safety`, lastmod: '' }];
}

// ── Trust-center pages (static, generated by generate-trust-pages.mjs) ─────
// NOTE: /tools/scam-check is an interactive React route AND an INDEXABLE_ROUTES
// entry (static shell via generate-static-route-shells.mjs). Do not also list
// it here or it would appear twice. Trust pages below are shell-generated by
// generate-trust-pages.mjs.
//
// Crawl-budget trim: keep the E-E-A-T money pages; drop low-demand trust
// satellites from the sitemap (they remain linked from footer / about).
function getTrustPages() {
  // /methodology is already in INDEXABLE_ROUTES — do not list it here.
  return [
    { loc: `${BASE_URL}/editorial-standards`, lastmod: '' },
    { loc: `${BASE_URL}/security-disclosure`, lastmod: '' },
    { loc: `${BASE_URL}/anti-cheat`, lastmod: '' },
    { loc: `${BASE_URL}/tools/download-check`, lastmod: '' },
    { loc: `${BASE_URL}/data`, lastmod: '' },
  ];
}

// ── Generate sitemap.xml (STATIC pages + guides/topics only) ──────────────
// P1-5 fix: article URLs must NOT appear here (they live in
// sitemap-articles.xml). Listing articles in both sitemaps caused
// "pages listed in multiple sitemaps" (38 URLs in the audit).
//
// 2026-09-28 fix: a sitemap may only list URLs that (a) return 200 with their
// OWN indexable HTML and (b) are not blocked in robots.txt. The old list shipped
// /notifications, /settings, /api and /security-profile (all Disallow-ed in
// robots.txt → "Submitted URL blocked by robots.txt") plus /sitemap,
// /seo-checklist and /keyword-gap-analysis, which are internal tooling with no
// search demand. Those are now filtered out via the shared route registry.
function getNewSEOPages() {
  return [
    { loc: `${BASE_URL}/recovery`, lastmod: '' },
    { loc: `${BASE_URL}/recovery/steam`, lastmod: '' },
    { loc: `${BASE_URL}/recovery/discord`, lastmod: '' },
    { loc: `${BASE_URL}/recovery/xbox`, lastmod: '' },
    { loc: `${BASE_URL}/recovery/playstation`, lastmod: '' },
    { loc: `${BASE_URL}/recovery/epic-games`, lastmod: '' },
    { loc: `${BASE_URL}/recovery/ea`, lastmod: '' },
    { loc: `${BASE_URL}/recovery/riot-games`, lastmod: '' },
    { loc: `${BASE_URL}/recovery/nintendo`, lastmod: '' },
    { loc: `${BASE_URL}/security-grades`, lastmod: '' },
    { loc: `${BASE_URL}/security-grades/steam`, lastmod: '' },
    { loc: `${BASE_URL}/security-grades/discord`, lastmod: '' },
    { loc: `${BASE_URL}/security-grades/fortnite`, lastmod: '' },
    { loc: `${BASE_URL}/security-grades/valorant`, lastmod: '' },
    { loc: `${BASE_URL}/security-grades/minecraft`, lastmod: '' },
    { loc: `${BASE_URL}/security-grades/roblox`, lastmod: '' },
    { loc: `${BASE_URL}/security-grades/call-of-duty`, lastmod: '' },
    { loc: `${BASE_URL}/security-grades/gta-online`, lastmod: '' },
    { loc: `${BASE_URL}/security-grades/apex-legends`, lastmod: '' },
    { loc: `${BASE_URL}/security-grades/league-of-legends`, lastmod: '' },
    { loc: `${BASE_URL}/security-grades/genshin-impact`, lastmod: '' },
    { loc: `${BASE_URL}/security-grades/nintendo-switch-online`, lastmod: '' },
    { loc: `${BASE_URL}/security-grades/playstation-network`, lastmod: '' },
    { loc: `${BASE_URL}/gamer-threat-report`, lastmod: '' },
    { loc: `${BASE_URL}/threat/cve-2026-0001`, lastmod: '' },
    { loc: `${BASE_URL}/threat/cve-2026-0002`, lastmod: '' },
    { loc: `${BASE_URL}/threat/cve-2026-0003`, lastmod: '' },
    { loc: `${BASE_URL}/best/password-managers`, lastmod: '' },
    { loc: `${BASE_URL}/best/vpn-gaming`, lastmod: '' },
    { loc: `${BASE_URL}/best/authenticator-apps`, lastmod: '' },
    { loc: `${BASE_URL}/best/hardware-keys`, lastmod: '' },
    { loc: `${BASE_URL}/compare/nordvpn-vs-expressvpn`, lastmod: '' },
    { loc: `${BASE_URL}/compare/bitdefender-vs-norton`, lastmod: '' },
    { loc: `${BASE_URL}/compare/steam-guard-vs-authenticator`, lastmod: '' },
  ];
}

function getGuidePages() {
  // Static shells are now emitted for every how-to guide (/guides/:slug).
  return loadHowToGuides().map((guide) => ({
    loc: `${BASE_URL}/guides/${guide.id}`,
    lastmod: TODAY,
  }));
}

function getReadinessCardPages() {
  return loadAntiCheatMatrixGames().map((game) => ({
    loc: `${BASE_URL}/readiness/${game.id}`,
    lastmod: game.lastUpdated || TODAY,
  }));
}

function generateMainSitemap() {
  const urls = [
    ...getStaticPages(),
    ...getGuidePages(),
    ...getReadinessCardPages(),
    ...getGamePages(),
    ...getRecoveryPages(),
    ...getPlatformHubPages(),
    ...getSafetyPages(),
    ...getTrustPages(),
    ...getNewSEOPages(),
  ].filter((u) => {
    const pathname = new URL(u.loc).pathname.replace(/\/+$/, '') || '/';
    return !isNonIndexable(pathname) && !NON_INDEXABLE_ROUTES.includes(pathname);
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map((u) => urlEntry(u.loc, u.lastmod)).join('\n')}
</urlset>`;
  return xml;
}

// ── Generate sitemap-articles.xml (ALL valid article URLs) ──────────────────
function generateArticlesSitemap(articles) {
  const articleUrls = articles
    .filter((a) => a.niche !== 'guides' && a.niche !== 'topics' && !isPlaceholderTitle(a.title))
    .filter(isOnNicheArticle)
    .map((a) => ({
      loc: a.loc,
      // V-04 fix: real per-item lastmod (lastModifiedAt ?? publishedAt),
      // NOT a shared build timestamp — Google uses lastmod as a freshness
      // and recrawl signal, so uniform values defeat its purpose.
      lastmod: a.lastModified || a.publishedAt || TODAY,
      image: a.featuredImageUrl || '',
    }));

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${articleUrls.map((u) => urlEntry(u.loc, u.lastmod, u.image)).join('\n')}
</urlset>`;
  return xml;
}

// ── Generate sitemap-news.xml (Google News, last 48 hours only) ────────────
//
// 2026-09-28 fixes:
//   1. NAMESPACE was `http://www.google.com/schemas/news/sitemap/2.0`, which is
//      not a namespace Google supports for news sitemaps — the whole file was
//      rejected. The supported value is
//      `http://www.google.com/schemas/sitemap-news/0.9`.
//   2. Google only accepts articles from the LAST 48 HOURS in a news sitemap.
//      The file shipped 101 entries dated back to July, which invalidates it.
//   3. Entries must be the canonical /article/<slug> URL. Hand-set aliases
//      (www. host, /gaming/<slug>) redirect and are rejected as non-canonical.
//   4. An empty news sitemap is a valid, empty <urlset> — and when it is empty
//      the index no longer advertises it.
const NEWS_WINDOW_HOURS = 48;

function isWithinNewsWindow(dateValue) {
  if (!dateValue) return false;
  const ms = typeof dateValue === 'number' ? dateValue : Date.parse(String(dateValue));
  if (Number.isNaN(ms)) return false;
  return Date.now() - ms <= NEWS_WINDOW_HOURS * 60 * 60 * 1000;
}

function generateNewsSitemap(articles) {
  const articleEntries = articles
    .filter((a) => a.niche !== 'guides' && a.niche !== 'topics')
    .filter(isOnNicheArticle)
    .filter((a) => isWithinNewsWindow(a.publishedAt) || isWithinNewsWindow(a.lastModified))
    .filter((a) => !isPlaceholderTitle(a.title))
    .sort((a, b) => String(b.publishedAt || '').localeCompare(String(a.publishedAt || '')))
    .slice(0, 1000);

  const entries = articleEntries.map((a) => {
    const title = escapeXml(a.title || a.slug);
    // Always the canonical article URL — never an alias that redirects.
    const loc = `${BASE_URL}/article/${a.slug}`;
    const publicationDate = a.publishedAt || a.lastModified || TODAY;
    return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <news:news>
      <news:publication>
        <news:name>The Grid Nexus</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${publicationDate}</news:publication_date>
      <news:title>${title}</news:title>
    </news:news>
  </url>`;
  }).join('\n');

  return {
    xml: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${entries}
</urlset>`,
    count: articleEntries.length,
  };
}

// ── Generate sitemap-index.xml ──────────────────────────────────────────────
function generateIndexSitemap(includeNews) {
  const newsEntry = includeNews
    ? `  <sitemap>
    <loc>${BASE_URL}/sitemap-news.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
`
    : '';
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>${BASE_URL}/sitemap.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
  <sitemap>
    <loc>${BASE_URL}/sitemap-articles.xml</loc>
    <lastmod>${TODAY}</lastmod>
  </sitemap>
${newsEntry}</sitemapindex>`;
}

// ── Main ────────────────────────────────────────────────────────────────────
async function main() {
  const { items, source } = await loadPublishedContent();
  console.log(`📄 Content source: ${source} (${items.length} published articles)`);

  // Normalize shared items into sitemap rows. Sitemap locs must MATCH the
  // rendered canonical (www/apex included) or Google reports "duplicate,
  // Google chose different canonical". Only genuinely off-domain canonicals
  // are skipped — submitting another site's URLs is pointless.
  const ALLOWED_HOSTS = new Set(['thegridnexus.com', 'www.thegridnexus.com']);
  let skippedCrossDomain = 0;
  let skippedNoindex = 0;
  const articles = [];
  for (const item of items) {
    if (!item.slug || item.slug.length <= 3) continue;
    // P0-05: never list a URL that the page itself marks noindex — that is the
    // "incorrect pages found in sitemap.xml" error class.
    if (item.noindex === true) {
      skippedNoindex++;
      continue;
    }
    const loc = canonicalUrlFor(item);
    let host = '';
    try {
      host = new URL(loc).hostname;
    } catch {
      skippedCrossDomain++;
      continue;
    }
    if (!ALLOWED_HOSTS.has(host)) {
      skippedCrossDomain++;
      continue;
    }
    articles.push({
      slug: item.slug,
      title: item.metaTitle || item.title,
      loc,
      publishedAt: item.publishedAt || TODAY,
      lastModified: item.lastModified || item.publishedAt || TODAY,
      niche: item.contentType ?? 'tech',
      featuredImageUrl: item.featuredImageUrl || '',
    });
  }
  if (skippedCrossDomain) {
    console.log(`↩︎  Skipped ${skippedCrossDomain} article(s) with cross-domain canonicals`);
  }

  const { guides, topics } = await fetchGuidesAndTopics();
  const allUrls = [...articles, ...guides, ...topics];

  console.log(`📄 Found ${allUrls.length} indexable URLs (${articles.length} articles)`);

  const publicDir = path.join(projectRoot, 'public');
  // Docker build order: vite build copies public/ → dist/ BEFORE this script
  // runs (Dockerfile: build:frontend && generate-seo-sitemaps.mjs). Writing
  // only to public/ therefore leaves the STALE committed sitemap.xml in dist/,
  // which is what nginx actually serves. Write to both so dist/ always gets
  // the freshly generated, deduped sitemaps.
  const distDir = path.join(projectRoot, 'dist');

  const news = generateNewsSitemap(articles);

  const files = {
    'sitemap.xml': generateMainSitemap(),
    'sitemap-articles.xml': generateArticlesSitemap(articles),
    'sitemap-news.xml': news.xml,
    'sitemap-index.xml': generateIndexSitemap(news.count > 0),
  };

  if (news.count === 0) {
    console.log(
      'ℹ︎  0 articles published in the last 48h — sitemap-news.xml is empty ' +
        '(valid) and is no longer advertised in sitemap-index.xml.'
    );
  }

  for (const [filename, content] of Object.entries(files)) {
    const outPath = path.join(publicDir, filename);
    fs.writeFileSync(outPath, content, 'utf-8');
    console.log(`[OK] ${filename} → ${outPath}`);
    // Overwrite the vite-copied stale copy in dist/ (if dist exists, i.e.
    // script runs after vite build — the Docker production path).
    if (fs.existsSync(path.join(distDir, 'index.html'))) {
      const distPath = path.join(distDir, filename);
      fs.writeFileSync(distPath, content, 'utf-8');
      console.log(`[OK] ${filename} → ${distPath}`);
    }
  }

  console.log(`\n✅ Sitemaps regenerated: ${articles.length} article URLs, ${news.count} news URLs.`);
}

main().catch((error) => {
  console.error('❌ generate-seo-sitemaps failed:', error);
  process.exit(0);
});
