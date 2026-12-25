#!/usr/bin/env node
/**
 * Static Safety Verdict Page Generator — The Grid Nexus
 *
 * Generates static, crawlable HTML pages for every safety verdict in
 * src/data/safety-verdicts.json at dist/safety/<slug>/index.html, plus the
 * /safety hub. Run AFTER `vite build`:
 *
 *   node scripts/generate-static-safety-pages.mjs
 *
 * Before this generator, only the /safety hub was in the sitemap. Individual
 * verdict pages were crawled but not indexed because nginx served the SPA
 * homepage clone with a homepage canonical, so Google collapsed them into the
 * homepage.
 *
 * Each verdict page gets:
 *   - Unique <title> / meta description (SERP-optimized, length-safe)
 *   - Self-referencing canonical and index,follow robots directive
 *   - JSON-LD: Organization + WebSite + WebPage + BreadcrumbList + FAQPage
 *     (+ ItemList for the linked recovery playbooks)
 *   - Crawlable copy: what it is, scam patterns, protections, incident response
 *   - A visible FAQ section that matches the FAQPage schema exactly
 *   - Internal links to matching recovery playbooks (platform + scenario),
 *     related safety verdicts, and game security grades
 *   - "Is X safe?" long-tail targeting
 *
 * The /safety hub links to every verdict and every recovery platform hub.
 *
 * Coverage is enforced: every verdict slug must have a key in
 * VERDICT_TO_PLATFORMS (an empty array is valid when no platform-specific
 * playbook exists yet). Missing mappings fail the build instead of silently
 * producing unlinked pages.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { staticShell } from './lib/static-chrome.mjs';
import {
  assertVerdictCoverage,
  gameLinksForVerdict,
  recoveryLinksForVerdict,
  relatedVerdicts,
} from './lib/safety-recovery-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const BASE_URL = 'https://thegridnexus.com';
const SITE_NAME = 'The Grid Nexus';
const DIST_DIR = path.join(projectRoot, 'dist');
const SAFETY_DIR = path.join(DIST_DIR, 'safety');
const VERDICTS_PATH = path.join(projectRoot, 'src', 'data', 'safety-verdicts.json');
const RECOVERY_PATH = path.join(projectRoot, 'src', 'data', 'recovery-playbooks.json');
const GAME_LIB_PATH = path.join(projectRoot, 'src', 'data', 'game-library.json');

function esc(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clampDescription(text, max = 155) {
  let out = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (out.length <= max) return out;
  const window = out.slice(0, max);
  const sentence = Math.max(
    window.lastIndexOf('. '),
    window.lastIndexOf('? '),
    window.lastIndexOf('! '),
  );
  if (sentence >= 110) return window.slice(0, sentence + 1);
  out = out.slice(0, max - 1);
  const cut = out.lastIndexOf(' ');
  if (cut > 100) out = out.slice(0, cut);
  out = out.replace(/\b(and|or|the|a|an|to|for|of|with|in)$/i, '').trim();
  return out.replace(/[.,;:]+$/, '') + '.';
}

function fitTitle(assetName, label) {
  const suffix = ` | ${SITE_NAME}`;
  const full = `Is ${assetName} safe? — ${label}${suffix}`;
  if (full.length <= 60) return full;
  const short = `${assetName}: ${label}${suffix}`;
  if (short.length <= 60) return short;
  const room = 60 - suffix.length;
  const clipped = `${assetName} safety`
    .slice(0, room)
    .replace(/\s+\S*$/, '')
    .replace(/[\s:;,&-]+$/, '');
  return `${clipped}${suffix}`;
}

function riskDots(level) {
  const n = Math.max(0, Math.min(4, Number(level) || 0));
  const full = '●'.repeat(n);
  const empty = '○'.repeat(4 - n);
  return `<span style="color:#f59e0b;letter-spacing:0.15em">${full}</span><span style="color:#475569;letter-spacing:0.15em">${empty}</span> <span style="color:#94a3b8;font-size:0.85rem">Risk ${n}/4</span>`;
}

const VERDICT_STYLE = {
  safe: { label: 'Safe', color: '#34d399', blurb: 'Established or official, with no known indicators.' },
  cautious: { label: 'Cautious', color: '#f59e0b', blurb: 'Legitimate, but with real, documented risks.' },
  avoid: { label: 'Avoid', color: '#ef4444', blurb: 'A documented scam or malware category.' },
};

const PAGE_CSS = `
  .safety-grid { display: grid; gap: 0.9rem; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); margin: 1rem 0 1.5rem; }
  .safety-card { display: block; padding: 1rem; border: 1px solid rgba(148, 163, 184, 0.18); border-radius: 0.85rem; background: rgba(15, 23, 42, 0.35); color: inherit; text-decoration: none; }
  .safety-card:hover { border-color: rgba(0, 240, 255, 0.5); text-decoration: none; }
  .safety-card h3 { font-size: 1rem; margin: 0.45rem 0 0.25rem; }
  .safety-card p { margin: 0; color: #94a3b8; font-size: 0.88rem; }
  .verdict-badge { display: inline-block; padding: 0.25rem 0.65rem; border-radius: 999px; font-weight: 700; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; }
  .faq { border-top: 1px solid rgba(148, 163, 184, 0.16); padding: 1rem 0; }
  .faq h3 { font-size: 1rem; margin: 0 0 0.35rem; }
  .faq p { margin: 0; color: #cbd5e1; }
  .kicker { color: #00F0FF; font-size: 0.8rem; letter-spacing: 0.12em; text-transform: uppercase; margin: 0 0 0.4rem; }
  .lede { color: #cbd5e1; font-size: 1.05rem; max-width: 68ch; margin: 0 0 1rem; }
  .muted { color: #94a3b8; }
  .panel { border: 1px solid rgba(148, 163, 184, 0.18); border-radius: 0.85rem; padding: 1rem 1.1rem; background: rgba(15, 23, 42, 0.35); }
  .warn { border-color: rgba(255, 92, 122, 0.4); background: rgba(255, 92, 122, 0.08); }
  .warn strong { color: #FF5C7A; }
  .recovery-link { display: block; padding: 0.9rem 1rem; border: 1px solid rgba(120, 160, 255, 0.2); border-radius: 0.8rem; background: rgba(18, 28, 48, 0.45); color: inherit; text-decoration: none; }
  .recovery-link:hover { border-color: rgba(77, 227, 255, 0.55); text-decoration: none; }
  .recovery-link strong { color: #EAF1FF; }
  .breadcrumb { font-size: 0.85rem; color: #64748b; margin: 0 0 1rem; }
  .breadcrumb a { color: #94a3b8; }
`;

function readJson(filePath, fallbackLabel) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    throw new Error(`Unable to read ${fallbackLabel} at ${filePath}: ${error.message}`);
  }
}

const safetyData = readJson(VERDICTS_PATH, 'safety-verdicts.json');
const verdicts = Array.isArray(safetyData.verdicts) ? safetyData.verdicts : [];

let recoveryPages = [];
try {
  const recoveryData = JSON.parse(fs.readFileSync(RECOVERY_PATH, 'utf8'));
  recoveryPages = Array.isArray(recoveryData.pages) ? recoveryData.pages : [];
} catch (error) {
  console.warn(`[safety] recovery playbooks unavailable (${error.message}); recovery links will fall back to /recover`);
}

let games = [];
try {
  const gameData = JSON.parse(fs.readFileSync(GAME_LIB_PATH, 'utf8'));
  games = Array.isArray(gameData.games) ? gameData.games : [];
} catch (error) {
  console.warn(`[safety] game library unavailable (${error.message}); game-grade links will be omitted`);
}

assertVerdictCoverage(verdicts);

function verdictStyle(verdict) {
  return VERDICT_STYLE[verdict.verdict] ?? VERDICT_STYLE.cautious;
}

function isExternal(url) {
  return /^https?:\/\//i.test(String(url ?? ''));
}

function sourceLink(source) {
  const url = String(source?.url ?? '');
  const label = String(source?.label ?? url);
  if (!url) return '';
  const target = isExternal(url) ? ' target="_blank" rel="noopener noreferrer"' : '';
  return `<a href="${esc(url)}"${target} style="display:inline-block;margin:0.25rem 0.5rem 0.25rem 0;font-size:0.9rem">${esc(label)}${isExternal(url) ? ' ↗' : ''}</a>`;
}

function buildFaqs(verdict) {
  const style = verdictStyle(verdict);
  const faqs = [
    {
      q: `Is ${verdict.assetName} safe?`,
      a: `${style.label}. ${verdict.summary}`,
    },
  ];

  if (verdict.scamPatterns?.length) {
    faqs.push({
      q: `What are the main scam patterns involving ${verdict.assetName}?`,
      a: verdict.scamPatterns.join(' '),
    });
  }

  if (verdict.protectionsRequired?.length) {
    faqs.push({
      q: `How can I protect myself from ${verdict.assetName}?`,
      a: verdict.protectionsRequired.join(' '),
    });
  }

  faqs.push({
    q: `What should I do if I already interacted with ${verdict.assetName}?`,
    a: verdict.whatToDoIfCompromised,
  });

  const recovery = recoveryLinksForVerdict(verdict, recoveryPages);
  faqs.push({
    q: `Where can I get help if my account was compromised involving ${verdict.assetName}?`,
    a: recovery.length
      ? `Use the official, free recovery playbooks: ${recovery
          .slice(0, 3)
          .map((link) => `${link.platform.name} — ${link.label}`)
          .join('; ')}. Recovery never requires your password, 2FA codes, or a fee.`
      : 'Start at the general recovery hub (/recover), which links to each platform\'s official, free process. Never pay a third party or share codes.',
  });

  faqs.push({
    q: 'How are these safety verdicts verified?',
    a: 'Verdicts are evidence-based assessments built from documented scam patterns, official sources, and public incident reporting — not review sentiment or affiliate relationships. They are re-dated when new information emerges.',
  });

  return faqs.slice(0, 6);
}

function buildJsonLd(verdict, canonical, faqs, recoveryLinks) {
  const graph = [
    {
      '@type': 'Organization',
      '@id': `${BASE_URL}/#organization`,
      name: SITE_NAME,
      url: BASE_URL,
      logo: { '@type': 'ImageObject', url: `${BASE_URL}/logo.png`, width: 512, height: 512 },
    },
    {
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      url: BASE_URL,
      name: SITE_NAME,
      publisher: { '@id': `${BASE_URL}/#organization` },
      inLanguage: 'en-US',
    },
    {
      '@type': 'WebPage',
      '@id': `${canonical}#webpage`,
      url: canonical,
      name: verdict.assetName,
      description: verdict.summary,
      isPartOf: { '@id': `${BASE_URL}/#website` },
      inLanguage: 'en-US',
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonical}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Is it safe?', item: `${BASE_URL}/safety` },
        { '@type': 'ListItem', position: 3, name: verdict.assetName, item: canonical },
      ],
    },
  ];

  if (faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonical}#faq`,
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    });
  }

  if (recoveryLinks.length) {
    graph.push({
      '@type': 'ItemList',
      '@id': `${canonical}#recovery`,
      name: `Recovery playbooks for ${verdict.assetName}`,
      numberOfItems: recoveryLinks.length,
      itemListElement: recoveryLinks.slice(0, 10).map((link, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: `${link.platform.name} — ${link.label}`,
        url: `${BASE_URL}${link.url}`,
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

function verdictCard(verdict, { dense = false } = {}) {
  const style = verdictStyle(verdict);
  return `
    <a class="safety-card" href="/safety/${esc(verdict.slug)}">
      <span class="verdict-badge" style="background:${style.color}22;color:${style.color};border:1px solid ${style.color}55">${style.label}</span>
      <h3 style="font-size:${dense ? '0.95rem' : '1.05rem'};margin:0.5rem 0 0.3rem">${esc(verdict.assetName)}</h3>
      <p style="margin:0">${riskDots(verdict.riskLevel)}</p>
      ${dense ? '' : `<p style="margin:0.5rem 0 0">${esc(verdict.summary)}</p>`}
    </a>`;
}

function renderVerdict(verdict) {
  const style = verdictStyle(verdict);
  const canonical = `${BASE_URL}/safety/${verdict.slug}`;
  const title = fitTitle(verdict.assetName, style.label);
  const description = clampDescription(`${style.label}: ${verdict.summary}`);
  const faqs = buildFaqs(verdict);
  const recovery = recoveryLinksForVerdict(verdict, recoveryPages, { maxPlatforms: 6, maxScenariosPerPlatform: 2 });
  const related = relatedVerdicts(verdict, verdicts, { limit: 4 });
  const gameLinks = gameLinksForVerdict(verdict, games, { limit: 6 });

  const patterns = (verdict.scamPatterns ?? [])
    .map((item) => `<li style="margin-bottom:0.4rem">${esc(item)}</li>`)
    .join('');
  const protections = (verdict.protectionsRequired ?? [])
    .map((item) => `<li style="margin-bottom:0.4rem">${esc(item)}</li>`)
    .join('');
  const sources = (verdict.sources ?? []).map(sourceLink).join('');

  const official = verdict.officialSource
    ? `<p style="color:#e2e8f0;margin:0.75rem 0 0"><strong style="color:#34d399">Official source:</strong> <code style="color:#e2e8f0;background:rgba(148,163,184,0.1);padding:0.1rem 0.4rem;border-radius:0.25rem">${esc(verdict.officialSource)}</code></p>`
    : `<p style="color:#94a3b8;margin:0.75rem 0 0"><em>No legitimate official source — this is a third-party or scam category.</em></p>`;

  const recoverySection = recovery.length
    ? `<div class="safety-grid">${recovery
        .slice(0, 8)
        .map(
          (link) => `
        <a class="recovery-link" href="${link.url}">
          <span style="color:#7C9BC8;font-size:0.78rem;text-transform:uppercase;letter-spacing:0.08em">${esc(link.platform.name)} recovery</span>
          <strong style="display:block;margin:0.2rem 0">${esc(link.label)}</strong>
          <span class="muted" style="font-size:0.88rem">Official, free, step-by-step — no fees, no credential requests.</span>
        </a>`,
        )
        .join('')}</div>`
    : `<p class="muted">No platform-specific playbook is published for this category yet. <a href="/recover">Browse all recovery guides</a> or <a href="/tools/scam-check">run a link through the Scam Checker</a>.</p>`;

  const relatedSection = related.length
    ? `<div class="safety-grid">${related.map((item) => verdictCard(item, { dense: true })).join('')}</div>`
    : '';

  const gameSection = gameLinks.length
    ? `<ul style="margin:0;padding-left:1.25rem;color:#cbd5e1">${gameLinks
        .map(
          (game) => `<li style="margin-bottom:0.35rem"><a href="${game.url}">${esc(game.name)}</a> <span style="color:${game.grade === 'A' ? '#34d399' : game.grade === 'B' ? '#f59e0b' : '#ef4444'};font-weight:600">Grade ${esc(game.grade)}</span></li>`,
        )
        .join('')}</ul>`
    : '<p class="muted">No specific game grade is mapped to this category.</p>';

  const faqSection = faqs
    .map(
      (item) => `
      <div class="faq">
        <h3>${esc(item.q)}</h3>
        <p>${esc(item.a)}</p>
      </div>`,
    )
    .join('');

  const body = `
    <style>${PAGE_CSS}</style>
    <article>
      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/safety">Is it safe?</a> › ${esc(verdict.assetName)}</nav>
      <p class="kicker">Safety verdict</p>
      <h1 style="font-size:clamp(1.8rem,4vw,2.6rem);margin:0 0 0.6rem;line-height:1.1">Is ${esc(verdict.assetName)} safe?</h1>
      <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;margin:0.75rem 0">
        <span class="verdict-badge" style="background:${style.color};color:#0A0A0B">${style.label}</span>
        <span>${riskDots(verdict.riskLevel)}</span>
      </div>
      <p style="color:#94a3b8;margin:0 0 0.75rem">${esc(style.blurb)}</p>
      <p class="lede">${esc(verdict.summary)}</p>
      <p style="color:#cbd5e1;max-width:68ch;margin:0 0 1rem">In short: <strong style="color:#e2e8f0">${esc(verdict.assetName)}</strong> is <strong style="color:${style.color}">${style.label.toLowerCase()}</strong> to use. This is a document-based verdict built from recorded scam patterns and known exploitation — not a live scan of a specific page or download. Always verify the source yourself before downloading or entering an account.</p>

      <h2 style="font-size:1.25rem;margin:1.75rem 0 0.5rem">What this is</h2>
      <p style="color:#cbd5e1;margin:0;max-width:65ch">${esc(verdict.whatItIs)}</p>
      ${official}

      <h2 style="font-size:1.25rem;margin:1.75rem 0 0.5rem">Known scam patterns</h2>
      <ul style="margin:0;padding-left:1.25rem;color:#cbd5e1">${patterns}</ul>

      <h2 style="font-size:1.25rem;margin:1.75rem 0 0.5rem">Required protections</h2>
      <ul style="margin:0;padding-left:1.25rem;color:#cbd5e1">${protections}</ul>

      <h2 style="font-size:1.25rem;margin:1.75rem 0 0.5rem">What to do if you are already affected</h2>
      <p style="color:#cbd5e1;margin:0;max-width:65ch">${esc(verdict.whatToDoIfCompromised)}</p>

      <h2 style="font-size:1.25rem;margin:1.75rem 0 0.5rem">Recovery playbooks</h2>
      ${recoverySection}

      <h2 style="font-size:1.25rem;margin:1.75rem 0 0.5rem">Security grades</h2>
      ${gameSection}

      <h2 style="font-size:1.25rem;margin:1.75rem 0 0.5rem">Related safety guides</h2>
      ${relatedSection || '<p class="muted">No other verdicts share this category yet. <a href="/safety">Browse all safety verdicts</a>.</p>'}

      <h2 style="font-size:1.25rem;margin:1.75rem 0 0.5rem">Frequently asked questions</h2>
      ${faqSection}

      <h2 style="font-size:1.25rem;margin:1.75rem 0 0.5rem">Sources &amp; last verified</h2>
      <div style="margin-bottom:0.5rem">${sources || '<span class="muted">No sources listed.</span>'}</div>
      <p class="muted" style="font-size:0.9rem;margin:0">Last verified ${esc(verdict.lastVerified)} · Verdicts are reassessed as new information emerges.</p>

      <div class="panel warn" style="margin-top:1.75rem">
        <strong style="color:#FF5C7A">Stay in control.</strong>
        <p style="color:#9FB0D0;margin:0.4rem 0 0">Never pay a third party to recover an account, and never share your password, 2FA codes, or recovery codes. <a href="/tools/scam-check">Run a suspicious link or message through the Scam Checker</a> or <a href="/safety">browse every verdict</a>.</p>
      </div>
    </article>`;

  const jsonLd = buildJsonLd(verdict, canonical, faqs, recovery);
  return staticShell(title, description, canonical, body, jsonLd, '/safety', { noindex: false });
}

function renderIndex() {
  const url = `${BASE_URL}/safety`;
  const title = `Gamer Safety Console — is it safe? | ${SITE_NAME}`;
  const description =
    `Check whether a game, mod, download or message is safe — then act in minutes. ${verdicts.length} evidence-based verdicts, scenario triage, recovery pathways and a 60-second checkup.`;
  const ordered = [...verdicts].sort(
    (a, b) => (b.riskLevel ?? 0) - (a.riskLevel ?? 0) || String(a.assetName).localeCompare(String(b.assetName)),
  );
  const groups = ['avoid', 'cautious', 'safe'].map((level) => {
    const items = ordered.filter((verdict) => (verdict.verdict ?? 'cautious') === level);
    if (!items.length) return '';
    const style = VERDICT_STYLE[level];
    return `<h2 style="font-size:1.3rem;margin:2rem 0 0.5rem;color:${style.color}">${style.label} (${items.length})</h2>
      <div class="safety-grid">${items.map((verdict) => verdictCard(verdict)).join('')}</div>`;
  }).join('');

  const platformMap = new Map();
  for (const page of recoveryPages) {
    const slug = page.platform?.slug;
    if (!slug || platformMap.has(slug)) continue;
    platformMap.set(slug, { platform: page.platform, count: 0 });
  }
  for (const page of recoveryPages) platformMap.get(page.platform.slug).count += 1;

  const recoveryCards = [...platformMap.values()]
    .sort((a, b) => String(a.platform.name).localeCompare(String(b.platform.name)))
    .map(
      ({ platform, count }) => `
      <a class="safety-card" href="/recover/${esc(platform.slug)}">
        <h3 style="font-size:1rem;margin:0.4rem 0 0.25rem">${esc(platform.name)} account recovery</h3>
        <p style="margin:0">${count} official playbook${count === 1 ? '' : 's'} · free, step-by-step</p>
      </a>`,
    )
    .join('');

  const faqs = [
    {
      q: 'What should I do if my gaming account may be hacked?',
      a: 'Secure your email first, change the password from a clean device, enable two-factor authentication, and follow the official recovery flow for your platform. Never pay a third party to recover an account.',
    },
    {
      q: 'How do I know if a game download or message is a scam?',
      a: 'Look for promises of free currency or skins, requests for your password or login code, urgency pressure, and look-alike domains. Paste the link or message into the Scam Checker for a verdict.',
    },
    {
      q: 'Are the safety verdicts based on live scans?',
      a: 'No. Verdicts are category-level assessments built from documented scam patterns, official sources, and public incident reporting. Always verify the specific source before downloading or entering an account.',
    },
    {
      q: 'Where can I recover a compromised account?',
      a: 'Use the recovery pathways linked from each verdict and the /recover hub. All playbooks use official, free processes and never ask for your password or 2FA codes.',
    },
  ];

  const body = `
    <style>${PAGE_CSS}</style>
    <article>
      <p class="kicker">Gamer Safety Console</p>
      <h1 style="font-size:clamp(2rem,4.5vw,3.2rem);margin:0 0 0.6rem;line-height:1.05">Check gaming safety.<br />Act in minutes.</h1>
      <p class="lede">Before you download, trade, log in or recover an account, tell us what happened and we route you to the exact next step — a verdict, a recovery guide, or a checkup.</p>

      <div class="safety-grid">
        <a class="safety-card" href="/recover"><div style="font-size:1.5rem">🔓</div><h3>My account may be hacked</h3><p class="muted">Recover it now, platform by platform, before the attacker locks you out.</p><span style="color:#FF5C7A;font-weight:600;font-size:0.9rem">Start recovery →</span></a>
        <a class="safety-card" href="/tools/scam-check"><div style="font-size:1.5rem">🔗</div><h3>I clicked a suspicious link</h3><p class="muted">Check whether that Discord, Steam or giveaway link is a scam.</p><span style="color:#FFC857;font-weight:600;font-size:0.9rem">Run the Scam Checker →</span></a>
        <a class="safety-card" href="/safety/free-game-cheats-aimbot"><div style="font-size:1.5rem">📦</div><h3>I installed a mod, APK, or unknown file</h3><p class="muted">Find out if that download carries malware and what to do if it did.</p><span style="color:#FFC857;font-weight:600;font-size:0.9rem">Check downloads →</span></a>
        <a class="safety-card" href="/safety/discord-verify-qr-scams"><div style="font-size:1.5rem">🔑</div><h3>Someone asked for my login code</h3><p class="muted">Legitimate support never asks for these. This is a scam — do not share.</p><span style="color:#FF5C7A;font-weight:600;font-size:0.9rem">Learn the scam →</span></a>
        <a class="safety-card" href="/tools/gaming-security-checkup"><div style="font-size:1.5rem">🛡️</div><h3>I want to prevent problems</h3><p class="muted">Harden your accounts in minutes with a guided checkup.</p><span style="color:#00F0FF;font-weight:600;font-size:0.9rem">Run the 60-second checkup →</span></a>
      </div>

      <h2 style="font-size:1.4rem;margin:2rem 0 0.5rem">All safety verdicts (${verdicts.length})</h2>
      <p class="muted" style="margin:0 0 0.75rem">Evidence-based verdicts on the things gamers download, trade and log into. Tap any node for the full assessment.</p>
      ${groups}

      <h2 style="font-size:1.4rem;margin:2rem 0 0.5rem">Account compromised? Recovery pathways</h2>
      <p class="muted" style="margin:0 0 0.75rem">Official, free, step-by-step recovery for each platform. We never recover accounts for you or charge a fee.</p>
      <div class="safety-grid">${recoveryCards}</div>

      <h2 style="font-size:1.4rem;margin:2rem 0 0.5rem">Prevent problems</h2>
      <div class="panel" style="border-color:rgba(0,240,255,0.4)">
        <a href="/tools/gaming-security-checkup" style="color:inherit;text-decoration:none">
          <h3 style="font-size:1.1rem;margin:0 0 0.35rem">🛡️ Run the 60-second security checkup</h3>
          <p style="color:#94a3b8;font-size:0.9rem;margin:0">Score your accounts against real attack patterns — 2FA, recovery codes, unique passwords, and session hygiene.</p>
        </a>
      </div>

      <h2 style="font-size:1.4rem;margin:2rem 0 0.5rem">How we judge</h2>
      <p style="color:#cbd5e1;max-width:65ch;margin:0">Verdicts are category-level assessments backed by documented sources, reviewed ${esc(safetyData.meta?.generatedAt ?? '2026-10-20')}, and reassessed as new information emerges. We never call an unknown file "clean", never rank safety from review sentiment, and never ask for your password, 2FA codes, recovery codes, or payment details. <a href="/methodology">Read the full methodology</a>.</p>

      <h2 style="font-size:1.4rem;margin:2rem 0 0.5rem">Frequently asked questions</h2>
      ${faqs.map((item) => `<div class="faq"><h3>${esc(item.q)}</h3><p>${esc(item.a)}</p></div>`).join('')}
    </article>`;

  const graph = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: title,
      description,
      isPartOf: { '@id': `${BASE_URL}/#website` },
      inLanguage: 'en-US',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Gamer safety verdicts',
      description,
      numberOfItems: verdicts.length,
      itemListElement: ordered.map((verdict, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: verdict.assetName,
        url: `${BASE_URL}/safety/${verdict.slug}`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ];

  return staticShell(title, description, url, body, { '@context': 'https://schema.org', '@graph': graph }, '/safety', {
    noindex: false,
  });
}

function main() {
  fs.mkdirSync(SAFETY_DIR, { recursive: true });
  fs.writeFileSync(path.join(SAFETY_DIR, 'index.html'), renderIndex(), 'utf-8');

  const urls = [`${BASE_URL}/safety`];
  let linkedPages = 0;
  const unlinked = [];

  for (const verdict of verdicts) {
    const dir = path.join(SAFETY_DIR, verdict.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), renderVerdict(verdict), 'utf-8');
    urls.push(`${BASE_URL}/safety/${verdict.slug}`);

    const links = recoveryLinksForVerdict(verdict, recoveryPages);
    if (links.length) linkedPages += 1;
    else unlinked.push(verdict.slug);
  }

  fs.writeFileSync(path.join(SAFETY_DIR, 'urls.json'), JSON.stringify(urls, null, 2), 'utf-8');

  console.log(`Generated ${verdicts.length + 1} safety pages (hub + ${verdicts.length} verdicts).`);
  console.log(`Verdicts with recovery playbook links: ${linkedPages}/${verdicts.length}.`);
  if (unlinked.length) {
    console.log(`No platform-specific playbook (links to /recover hub instead): ${unlinked.join(', ')}`);
  }
  console.log(urls.join('\n'));
}

main();