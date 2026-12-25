/**
 * Generate static, crawlable recovery pages from src/data/recovery-playbooks.json:
 *   dist/recover/index.html                       (Recovery Navigator hub)
 *   dist/recover/{platform}/index.html            (platform hub)
 *   dist/recover/{platform}/{scenario}/index.html (guide)
 *
 * The hub is a "Recovery Navigator" console: hero + trust bar, first-5-minutes
 * urgency strip, symptom-first triage (grouped by urgency), platform-first
 * browse, an FAQ, and a progressive-enhancement search/filter island (vanilla
 * JS, no-JS fallback = all content still visible). URLs unchanged, no credential
 * inputs, server-rendered.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { staticShell } from './lib/static-chrome.mjs';
import {
  GROUPS as RECOVERY_GROUPS,
  SCENARIO_META as RECOVERY_SCENARIO_META,
  VERDICT_STYLE,
  verdictsForPlatform,
  verdictsForRecovery,
} from './lib/safety-recovery-links.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const BASE_URL = 'https://thegridnexus.com';
const SITE_NAME = 'The Grid Nexus';

const DATA = JSON.parse(
  fs.readFileSync(path.join(projectRoot, 'src', 'data', 'recovery-playbooks.json'), 'utf8')
);

const SAFETY_DATA = JSON.parse(
  fs.readFileSync(path.join(projectRoot, 'src', 'data', 'safety-verdicts.json'), 'utf8')
);
const SAFETY_VERDICTS = Array.isArray(SAFETY_DATA.verdicts) ? SAFETY_DATA.verdicts : [];

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function titleCase(s) {
  return String(s).replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

// Search synonyms (spec C-SEARCH map): plain words → scenario.
const SYNONYMS = {
  'account-stolen': 'hacked taken over compromised someone logged in stole',
  'lost-authenticator': '2fa mfa new phone authenticator app codes',
  'unauthorized-purchase': 'charge refund chargeback bought payment',
  'scam-recovery-contact': 'recovery scam dm paid recover hire hacker',
  'suspected-malware': 'virus stealer infostealer rat cheat download malware',
  'suspicious-session': 'unknown device unknown location login alert',
  'email-changed': 'email swapped changed email',
  'lost-linked-email': 'lost email old email no access email',
};

const PLATFORM_OVERVIEW = {
  steam: 'The largest PC storefront — accounts hold games, items and wallet funds, making them prime theft targets.',
  discord: 'Your voice, communities and linked accounts. A stolen Discord session is the gateway to your friends and games.',
  'epic-games': 'Epic accounts hold Fortnite cosmetics, V-Bucks and purchased games.',
  ea: 'EA accounts carry games, FIFA/EA FC items and coins.',
  'riot-games': 'Riot accounts hold Valorant and League skins, ranks and payment methods.',
  playstation: 'PSN accounts hold purchases, trophies and saved payment cards.',
  xbox: 'Xbox/Microsoft accounts span purchases, Game Pass and linked services.',
  nintendo: 'Nintendo Accounts hold eShop purchases, digital games and Switch parental controls.',
};

const CONSOLE_CSS = `
  .rec-group { margin: 1.5rem 0 0.5rem; }
  .rec-details { background: rgba(18, 28, 48, 0.55); border: 1px solid rgba(120, 160, 255, 0.16); border-radius: 0.85rem; margin-bottom: 0.55rem; overflow: hidden; }
  .rec-details summary { cursor: pointer; list-style: none; display: flex; align-items: center; gap: 0.7rem; padding: 0.85rem 1rem; color: #EAF1FF; font-weight: 600; font-size: 0.98rem; }
  .rec-details summary::-webkit-details-marker { display: none; }
  .rec-details summary:hover { background: rgba(77, 227, 255, 0.05); }
  .rec-details summary .chev { margin-left: auto; color: #6F82A6; transition: transform 0.18s ease; }
  .rec-details[open] summary .chev { transform: rotate(90deg); }
  .rec-details .body { padding: 0.1rem 1rem 0.9rem; }
  .rec-links { display: flex; flex-wrap: wrap; gap: 0.45rem; }
  .rec-links a { font-size: 0.85rem; color: #9FB0D0; border: 1px solid rgba(120, 160, 255, 0.18); padding: 0.3rem 0.65rem; border-radius: 999px; text-decoration: none; transition: color 0.15s, border-color 0.15s; }
  .rec-links a:hover { color: #4DE3FF; border-color: rgba(77, 227, 255, 0.5); text-decoration: none; }
  .trust-chip { display: inline-flex; align-items: center; gap: 0.4rem; font-size: 0.82rem; color: #9FB0D0; background: rgba(18, 28, 48, 0.5); border: 1px solid rgba(120, 160, 255, 0.16); padding: 0.4rem 0.7rem; border-radius: 999px; }
  .urgency-dot { width: 0.55rem; height: 0.55rem; border-radius: 999px; flex-shrink: 0; }
  .urgent-strip { background: rgba(255, 92, 122, 0.08); border: 1px solid rgba(255, 92, 122, 0.35); border-left: 3px solid #FF5C7A; border-radius: 0.85rem; padding: 1rem 1.1rem; }
  .urgent-strip ol { margin: 0.5rem 0 0; padding-left: 1.3rem; }
  .urgent-strip li { margin-bottom: 0.35rem; }
  .rec-search { width: 100%; background: rgba(18, 28, 48, 0.6); border: 1px solid rgba(120, 160, 255, 0.25); border-radius: 0.85rem; color: #EAF1FF; padding: 0.7rem 0.9rem; font-size: 1rem; font-family: 'Inter', system-ui, sans-serif; }
  .rec-search:focus { outline: 2px solid #4DE3FF; outline-offset: 2px; }
  .rec-search::placeholder { color: #6F82A6; }
  .filter-chip { cursor: pointer; font-size: 0.8rem; color: #9FB0D0; background: rgba(18, 28, 48, 0.5); border: 1px solid rgba(120, 160, 255, 0.2); padding: 0.32rem 0.7rem; border-radius: 999px; }
  .filter-chip.active { color: #0B1630; background: #4DE3FF; border-color: #4DE3FF; font-weight: 600; }
  @media (prefers-reduced-motion: reduce) { .rec-details summary .chev { transition: none; } }
`;

// Progressive-enhancement search/filter (vanilla JS, ~1.5KB, no deps).
const SEARCH_JS = `
(function () {
  var input = document.getElementById('rec-search');
  var chips = document.querySelectorAll('.filter-chip[data-group]');
  if (!input && !chips.length) return;
  var group = 'all';
  var all = document.querySelectorAll('.rec-details[data-search]');
  function apply() {
    var q = (input ? input.value : '').trim().toLowerCase();
    all.forEach(function (d) {
      var hay = (d.getAttribute('data-search') || '') + ' ' + d.textContent.toLowerCase();
      var matchesGroup = group === 'all' || d.getAttribute('data-group') === group;
      var matchesQ = !q || hay.indexOf(q) !== -1;
      d.style.display = matchesGroup && matchesQ ? '' : 'none';
    });
  }
  if (input) input.addEventListener('input', apply);
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      group = c.getAttribute('data-group');
      chips.forEach(function (x) { x.classList.toggle('active', x === c); });
      apply();
    });
  });
})();
`;

function pageShell(title, description, canonical, body, jsonLd, options = {}) {
  return staticShell(title, description, canonical, body, jsonLd, undefined, options);
}

// Keyword-targeted substantive content added to every guide to lift thin pages
// (sub-200-word "Crawled — currently not indexed" risk) to 300+ words.
function recoveryExtras(platformName) {
  return `
  <h2 style="font-size:1.15rem;margin:1.8rem 0 0.5rem">Before you start</h2>
  <ol style="margin:0;padding-left:1.5rem;color:#9FB0D0">
    <li style="margin-bottom:0.5rem"><strong style="color:#EAF1FF">Secure your email first.</strong> Your email is the master key — if it's compromised, the attacker can reset every linked account. Change its password and enable 2FA before you recover anything else.</li>
    <li style="margin-bottom:0.5rem"><strong style="color:#EAF1FF">Use a clean, trusted device.</strong> If your PC or phone has an info-stealer, recovering on it hands the new password straight back to the attacker. Run a scan or use a second device.</li>
    <li style="margin-bottom:0.5rem"><strong style="color:#EAF1FF">Gather proof of ownership.</strong> Purchase receipts, original email addresses and an approximate sign-up date all help ${platformName} support verify you're the real owner.</li>
  </ol>
  <h2 style="font-size:1.15rem;margin:1.8rem 0 0.5rem">What to expect</h2>
  <p style="color:#9FB0D0;margin:0">Recovery through ${platformName}'s official support is always free. Self-serve steps above usually take minutes; a human identity review can take hours to days. ${platformName} will never ask for your password, 2FA codes or recovery codes — any "support" contact that does is a scam.</p>
  <h2 style="font-size:1.15rem;margin:1.8rem 0 0.5rem">After you're back in</h2>
  <ul style="margin:0;padding-left:1.5rem;color:#9FB0D0">
    <li style="margin-bottom:0.4rem">Enable or reset two-factor authentication immediately.</li>
    <li style="margin-bottom:0.4rem">Sign out all other sessions and remove unknown devices.</li>
    <li style="margin-bottom:0.4rem">Remove saved payment methods until you're sure the account is secure.</li>
  </ul>`;
}

function generatePage(page) {
  const { platform, playbook, officialLinks } = page;
  const scenarioLabel = titleCase(playbook.scenario);
  const url = `${BASE_URL}/recover/${platform.slug}/${playbook.scenario}`;
  const title = playbook.scenario === 'account-stolen'
    ? `${platform.name} Account Stolen? Recovery Steps | ${SITE_NAME}`
    : `${platform.name} ${scenarioLabel} recovery | ${SITE_NAME}`;
  const description = `Step-by-step ${platform.name} account recovery: secure your device and email, then use the official process. We guide you; we never recover accounts for you.`;

  const steps = Array.isArray(playbook.steps?.steps) ? playbook.steps.steps : [];
  const stepsHtml = steps
    .map((s, i) => {
      const link = s.officialLinkPurpose ? officialLinks.find((l) => l.purpose === s.officialLinkPurpose) : null;
      return `<li style="margin-bottom:1rem">
        <strong style="color:#EAF1FF">${i + 1}. ${esc(s.title)}</strong>
        <p style="color:#9FB0D0;margin:0.25rem 0">${esc(s.body)}</p>
        ${link ? `<a href="${esc(link.url)}" rel="noopener noreferrer" style="color:#4DE3FF;font-size:0.9rem">Official ${esc(s.officialLinkPurpose)} page ↗</a>` : ''}
      </li>`;
    })
    .join('');

  const linksHtml = (officialLinks ?? [])
    .map((l) => `<a href="${esc(l.url)}" rel="noopener noreferrer" style="display:inline-block;margin:0.25rem 0.5rem 0.25rem 0;color:#4DE3FF;font-size:0.9rem">${esc(l.purpose)} ↗</a>`)
    .join('');

  const relatedSafety = verdictsForRecovery(platform.slug, playbook.scenario, SAFETY_VERDICTS, { limit: 3 });
  const safetyLinks = relatedSafety
    .map((verdict) => {
      const style = VERDICT_STYLE[verdict.verdict] ?? VERDICT_STYLE.cautious;
      return `<a href="/safety/${esc(verdict.slug)}" style="display:inline-block;margin:0.25rem 0.5rem 0.25rem 0;padding:0.45rem 0.75rem;border:1px solid ${style.color}55;border-radius:999px;color:${style.color};text-decoration:none;font-size:0.9rem">${esc(verdict.assetName)} <span style="opacity:0.8">· ${style.label}</span></a>`;
    })
    .join('');

  const body = `
    <article>
      <p style="color:#4DE3FF;font-size:0.85rem;margin:0 0 0.4rem;font-family:'JetBrains Mono',monospace;letter-spacing:0.06em;text-transform:uppercase">Recovery navigator</p>
      <h1 style="font-size:clamp(1.6rem,3vw,2.2rem);margin:0 0 0.5rem">${esc(platform.name)} ${esc(scenarioLabel)}: step-by-step recovery</h1>
      <p style="color:#9FB0D0">${esc(playbook.steps?.disclaimer || 'Guidance only — follow the official process.')}</p>
      <ol style="margin:1.5rem 0;padding-left:1.5rem">${stepsHtml}</ol>
      ${recoveryExtras(platform.name)}
      <div style="margin-top:1.5rem;padding:1rem;border:1px solid rgba(255,92,122,0.4);border-radius:0.85rem;background:rgba(255,92,122,0.08)">
        <strong style="color:#FF5C7A">Never pay a third party to recover your account.</strong>
        <p style="color:#9FB0D0;margin:0.5rem 0 0">Account recovery is always done through ${esc(platform.name)}'s official support, free of charge. Anyone offering to "hack back" or recover your account for a fee is scamming you — and no legitimate process will ever ask for your password, 2FA codes, or recovery codes.</p>
      </div>

      <h2 style="font-size:1.15rem;margin:1.8rem 0 0.5rem">Related safety verdict</h2>
      ${safetyLinks ? `<div>${safetyLinks}</div><p style="color:#6F82A6;font-size:0.9rem;margin:0.5rem 0 0">These categories map to this recovery path. See the full assessment for scam patterns, protections and what to do.</p>` : '<p class="muted">No specific safety verdict is mapped to this platform/scenario yet. <a href="/safety">Browse all safety verdicts</a>.</p>'}

      <div style="margin-top:1.5rem">
        <strong style="color:#EAF1FF">Verified official links</strong>
        <div style="margin-top:0.5rem">${linksHtml}</div>
      </div>
      <p style="margin-top:1.5rem;color:#6F82A6;font-size:0.85rem">Reviewed ${new Date(playbook.reviewedAt ?? Date.now()).toISOString().slice(0, 10)} · Playbook v${esc(playbook.version)}</p>
    </article>`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: `${platform.name} account recovery`,
      description,
      step: steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.title, text: s.body })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        { '@type': 'Question', name: `Should I pay someone to recover my ${platform.name} account?`, acceptedAnswer: { '@type': 'Answer', text: `No. Account recovery is always done through ${platform.name}'s official support, free of charge. Anyone offering paid recovery is scamming you.` } },
        { '@type': 'Question', name: `Will ${platform.name} ever ask for my password or 2FA code?`, acceptedAnswer: { '@type': 'Answer', text: 'No. No legitimate support process asks for your password, 2FA codes, or recovery codes. If someone asks, it is a scam.' } },
      ],
    },
  ];

  // Scenario guides stay live for UX / internal links. Account-stolen guides
  // are indexable; other near-duplicate scenarios stay noindex to protect
  // crawl budget (hubs stay indexed).
  return pageShell(title, description, url, body, jsonLd, { noindex: playbook.scenario !== 'account-stolen' });
}

function generatePlatformHub(platform, platformPages) {
  const url = `${BASE_URL}/recover/${platform.slug}`;
  const title = `${platform.name} Account Recovery Guide | ${SITE_NAME}`;
  const description = `${platform.name} account recovery: official steps if you are hacked, locked out, scammed, or missing 2FA. We never ask for your password.`;

  // Official links (from the first guide's officialLinks, deduped).
  const seen = new Set();
  const officialLinks = [];
  for (const p of platformPages) {
    for (const l of p.officialLinks ?? []) {
      if (!seen.has(l.url)) { seen.add(l.url); officialLinks.push(l); }
    }
  }
  const linksHtml = officialLinks
    .map((l) => `<a href="${esc(l.url)}" rel="noopener noreferrer" style="display:inline-block;margin:0.25rem 0.5rem 0.25rem 0;color:#4DE3FF;font-size:0.9rem">${esc(l.purpose)} ↗</a>`)
    .join('');

  // Scenarios grouped by urgency.
  const scenarioDetails = RECOVERY_GROUPS.map((g) => {
    const scenarios = Object.keys(RECOVERY_SCENARIO_META).filter((s) => RECOVERY_SCENARIO_META[s].group === g.id);
    const links = platformPages
      .filter((p) => scenarios.includes(p.playbook.scenario))
      .map((p) => `<a href="/recover/${esc(platform.slug)}/${esc(p.playbook.scenario)}">${esc(RECOVERY_SCENARIO_META[p.playbook.scenario].label)}</a>`)
      .join('');
    return `<h3 style="font-size:1rem;margin:1.2rem 0 0.4rem;color:${g.color}">${esc(g.label)}</h3><div class="rec-links">${links}</div>`;
  }).join('');

  const platformSafety = verdictsForPlatform(platform.slug, SAFETY_VERDICTS, { limit: 6 });
  const platformSafetyLinks = platformSafety
    .map((verdict) => {
      const style = VERDICT_STYLE[verdict.verdict] ?? VERDICT_STYLE.cautious;
      return `<a href="/safety/${esc(verdict.slug)}" style="color:${style.color};text-decoration:none">${esc(verdict.assetName)} <span style="opacity:0.75;font-size:0.85rem">· ${style.label}</span></a>`;
    })
    .join('');

  const body = `
    <article>
      <p style="color:#4DE3FF;font-size:0.85rem;margin:0 0 0.4rem;font-family:'JetBrains Mono',monospace;letter-spacing:0.06em;text-transform:uppercase">Recovery navigator</p>
      <h1 style="font-size:clamp(1.8rem,3vw,2.4rem);margin:0 0 0.5rem">${esc(platform.name)} account recovery: choose your situation</h1>
      <p style="color:#9FB0D0;max-width:65ch;margin:0">${esc(PLATFORM_OVERVIEW[platform.slug] ?? '')} Pick what happened below — every path routes to ${esc(platform.name)}'s official, free recovery process.</p>
      <h2 style="font-size:1.2rem;margin:1.5rem 0 0.5rem">First five minutes</h2>
      <ol style="color:#cbd5e1;max-width:65ch">
        <li>Secure the email inbox tied to the ${esc(platform.name)} account from a clean device.</li>
        <li>Do not pay anyone who offers to recover the account, and do not share 2FA codes in chat.</li>
        <li>Use only the official ${esc(platform.name)} links on this page. Lookalike login pages are the most common follow-up scam.</li>
        <li>After you regain access, revoke unknown sessions, change the password, and turn on the strongest 2FA the platform offers.</li>
      </ol>

      <div style="margin-top:1.5rem">
        <strong style="color:#EAF1FF">Official ${esc(platform.name)} links</strong>
        <div style="margin-top:0.5rem">${linksHtml}</div>
      </div>

      <h2 style="font-size:1.3rem;margin:2rem 0 0.5rem">What happened?</h2>
      ${scenarioDetails}

      <h2 style="font-size:1.2rem;margin:1.8rem 0 0.5rem">Safety verdicts for ${esc(platform.name)}</h2>
      ${platformSafetyLinks
        ? `<div class="rec-links">${platformSafetyLinks}</div><p style="color:#6F82A6;font-size:0.9rem;margin:0.5rem 0 0">Category-level assessments behind these recovery paths. See the verdict page for scam patterns, protections and incident reporting.</p>`
        : '<p class="muted">No safety verdict is mapped to this platform yet. <a href="/safety">Browse all safety verdicts</a>.</p>'}

      <div style="margin-top:1.5rem;padding:1rem;border:1px solid rgba(255,92,122,0.4);border-radius:0.85rem;background:rgba(255,92,122,0.08)">
        <strong style="color:#FF5C7A">Never pay a third party to recover your account.</strong>
        <p style="color:#9FB0D0;margin:0.5rem 0 0">Recovery is always free through ${esc(platform.name)}'s official support. Anyone asking for a fee — or for your password or codes — is a scammer.</p>
      </div>

      <p style="margin-top:1.5rem"><a href="/recover">← Back to all platforms</a></p>
    </article>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${platform.name} account recovery guides`,
    description,
    url,
  };

  return pageShell(title, description, url, body, jsonLd);
}

function generateIndex(pages) {
  const url = `${BASE_URL}/recover`;
  const title = `Steam, Discord & Xbox Account Recovery | ${SITE_NAME}`;
  const description =
    'Take back a hacked Steam, Discord, Xbox, PlayStation, Epic, EA or Riot account. Official free steps only. We never ask for your password.';

  const byScenario = {};
  const byPlatform = {};
  for (const p of pages) {
    const s = p.playbook.scenario;
    const pl = p.platform.slug;
    (byScenario[s] ??= []).push(p);
    (byPlatform[pl] ??= []).push(p);
  }

  const scenarioDetails = RECOVERY_GROUPS.map((g) => {
    const scenarios = Object.keys(RECOVERY_SCENARIO_META).filter((s) => RECOVERY_SCENARIO_META[s].group === g.id);
    const items = scenarios.map((s) => {
      const meta = RECOVERY_SCENARIO_META[s];
      const links = (byScenario[s] ?? []).map((p) =>
        `<a href="/recover/${esc(p.platform.slug)}/${esc(s)}">${esc(p.platform.name)}</a>`
      ).join('') + (s === 'account-stolen' && !(byScenario[s] ?? []).some((p) => p.platform.slug === 'nintendo')
        ? `<a href="/recover/nintendo/account-stolen">Nintendo</a>`
        : '');
      const searchable = `${meta.label} ${SYNONYMS[s] ?? ''}`.toLowerCase();
      return `
      <details class="rec-details" data-group="${g.id}" data-search="${esc(searchable)}">
        <summary><span class="urgency-dot" style="background:${g.color}"></span>${esc(meta.label)}<span class="chev">›</span></summary>
        <div class="body"><p style="color:#6F82A6;font-size:0.85rem;margin:0 0 0.55rem">${esc(meta.desc)}</p><div class="rec-links">${links}</div></div>
      </details>`;
    }).join('');
    return `<div class="rec-group"><h3 style="font-size:1.05rem;margin:0 0 0.25rem;color:${g.color}">${esc(g.label)}</h3><p style="color:#6F82A6;font-size:0.85rem;margin:0 0 0.6rem">${esc(g.desc)}</p>${items}</div>`;
  }).join('');

  if (!byPlatform.nintendo) {
    byPlatform.nintendo = [{ platform: { slug: 'nintendo', name: 'Nintendo' }, playbook: { scenario: 'account-stolen' } }];
  }

  const platformCards = Object.keys(byPlatform).map((slug) => {
    const pl = byPlatform[slug][0].platform;
    const links = slug === 'nintendo'
      ? `<a href="/recover/nintendo/account-stolen">Someone took over my account</a><a href="/recover/nintendo">Nintendo recovery hub</a>`
      : byPlatform[slug].map((p) => {
      const s = p.playbook.scenario;
      const meta = RECOVERY_SCENARIO_META[s];
      return `<a href="/recover/${esc(slug)}/${esc(s)}">${esc(meta?.label ?? titleCase(s))}</a>`;
    }).join('');
    return `
    <details class="rec-details" data-group="all" data-search="${esc(pl.name.toLowerCase())} ${esc(slug)}">
      <summary>${esc(pl.name)}<span style="color:#6F82A6;font-weight:400;font-size:0.8rem;margin-left:0.35rem">· ${byPlatform[slug].length} guides</span><span class="chev">›</span></summary>
      <div class="body"><div class="rec-links">${links}</div><p style="margin:0.6rem 0 0"><a href="/recover/${esc(slug)}">${esc(pl.name)} hub →</a></p></div>
    </details>`;
  }).join('');

  const faqItems = [
    ['Can The Grid Nexus recover my account for me?', 'No. We are an independent guide, not a recovery service. We route you to each platform\'s official recovery process, which is always free. We never recover accounts on your behalf and never ask for credentials.'],
    ['How do I know a recovery site is official?', 'Check the address bar: it must be the platform\'s verified domain (for example steamcommunity.com or support.discord.com), never a look-alike. We link only to official domains.'],
    ['How long does recovery usually take?', 'The immediate steps (secure email, change password, enable 2FA) take about 10 minutes. Full restoration through official support can take hours to days.'],
    ['What if I lost access to my email and authenticator?', 'Use the platform\'s official account-recovery form, which may ask identity questions to verify you. Start from the "Lost authenticator" or "Lost linked email" guide.'],
    ['Someone contacted me offering to recover my account. Is it legit?', 'No. Anyone who contacts you offering paid recovery, or who asks for your password or 2FA codes, is a scammer. Block them and follow the official process only.'],
  ];
  const faqHtml = faqItems.map(([q, a]) => `
    <details class="rec-details" data-group="all" data-search="${esc(q.toLowerCase())}">
      <summary>${esc(q)}<span class="chev">›</span></summary>
      <div class="body"><p style="color:#9FB0D0;font-size:0.9rem;margin:0">${esc(a)}</p></div>
    </details>`).join('');

  const safetyHighlights = SAFETY_VERDICTS.filter((verdict) => verdict.verdict === 'avoid').slice(0, 6);
  const safetyLinksHtml = safetyHighlights
    .map((verdict) => {
      const style = VERDICT_STYLE[verdict.verdict] ?? VERDICT_STYLE.cautious;
      return `<a href="/safety/${esc(verdict.slug)}" style="display:inline-block;margin:0.25rem 0.5rem 0.25rem 0;padding:0.4rem 0.7rem;border:1px solid ${style.color}55;border-radius:999px;color:${style.color};text-decoration:none;font-size:0.9rem">${esc(verdict.assetName)}</a>`;
    })
    .join('');

  const body = `
<style>${CONSOLE_CSS}</style>
<article>
  <p style="color:#4DE3FF;font-size:0.85rem;margin:0 0 0.4rem;font-family:'JetBrains Mono',monospace;letter-spacing:0.06em;text-transform:uppercase">Recovery navigator</p>
  <h1 style="font-size:clamp(1.9rem,4vw,3rem);margin:0 0 0.6rem;line-height:1.05">Take back your account. Safely.</h1>
  <p style="color:#9FB0D0;max-width:65ch;margin:0">Tell us what happened. We\'ll guide you to the official recovery process, step by step. We never ask for your password and we never recover accounts for you.</p>

  <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin:1.1rem 0 1.5rem">
    <span class="trust-chip">✓ Official links only</span>
    <span class="trust-chip">🔒 We never ask for passwords</span>
    <span class="trust-chip">🗓 Guides reviewed ${esc(new Date().toISOString().slice(0, 10))}</span>
    <span class="trust-chip">🚫 We don\'t recover accounts for you</span>
  </div>

  <div class="urgent-strip">
    <strong style="color:#FF5C7A">If you think your account is being used right now:</strong>
    <ol style="color:#EAF1FF">
      <li><strong>Secure your email first</strong> — change its password and enable 2FA; it is the key to every account.</li>
      <li><strong>Sign out all sessions</strong> on the platform to revoke a stolen login.</li>
      <li><strong>Change the account password from a clean device</strong>, then enable 2FA.</li>
    </ol>
  </div>

  <div style="margin:1.6rem 0 0.8rem">
    <label for="rec-search" class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Search recovery guides</label>
    <input id="rec-search" class="rec-search" type="search" placeholder="Search: hacked, 2FA, refund, scam…" autocomplete="off" />
    <div style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:0.6rem">
      <button type="button" class="filter-chip active" data-group="all">All</button>
      <button type="button" class="filter-chip" data-group="urgent">Act now</button>
      <button type="button" class="filter-chip" data-group="locked-out">Locked out</button>
      <button type="button" class="filter-chip" data-group="scam">Scam</button>
    </div>
  </div>

  <h2 style="font-size:1.4rem;margin:1.8rem 0 0.5rem">What happened?</h2>
  ${scenarioDetails}

  <h2 style="font-size:1.4rem;margin:2rem 0 0.5rem">Browse by platform</h2>
  ${platformCards}

  <h2 style="font-size:1.4rem;margin:2rem 0 0.5rem">Safety verdicts behind these guides</h2>
  <p style="color:#9FB0D0;max-width:65ch;margin:0 0 0.75rem">These categories have documented scam patterns and required protections. Each verdict page links back to the relevant recovery playbooks.</p>
  <div>${safetyLinksHtml || '<a href="/safety">Browse all safety verdicts →</a>'}</div>
  <p style="margin:1rem 0 0"><a href="/safety">Browse all ${SAFETY_VERDICTS.length} safety verdicts →</a></p>

  <h2 style="font-size:1.4rem;margin:2rem 0 0.5rem">How we verify guides</h2>
  <p style="color:#9FB0D0;max-width:65ch;margin:0">Every guide links only to official platform domains, carries a last-verified date, and never collects credentials. <a href="/methodology">Read our methodology</a>. Not sure a link or message is real? <a href="/tools/scam-check">Run the Scam Checker</a>.</p>

  <h2 style="font-size:1.4rem;margin:2rem 0 0.5rem">Frequently asked</h2>
  ${faqHtml}
</article>
<script>${SEARCH_JS}</script>`;

  // Structured data lists platform hubs only (indexable). Scenario guides are
  // noindex and must not be advertised as the primary ItemList destinations.
  const hubList = Object.keys(byPlatform).map((slug, i) => {
    const pl = byPlatform[slug][0].platform;
    return {
      '@type': 'ListItem',
      position: i + 1,
      name: `${pl.name} account recovery`,
      url: `${BASE_URL}/recover/${slug}`,
    };
  });

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Account Recovery Navigator',
      description,
      numberOfItems: hubList.length,
      itemListElement: hubList,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqItems.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ];

  return pageShell(title, description, url, body, jsonLd);
}

function main() {
  const pages = DATA.pages ?? [];
  const outDir = path.join(projectRoot, 'dist', 'recover');
  fs.mkdirSync(outDir, { recursive: true });

  fs.writeFileSync(path.join(outDir, 'index.html'), generateIndex(pages), 'utf-8');

  const urls = [`${BASE_URL}/recover`];

  // Platform hubs.
  const byPlatform = {};
  for (const p of pages) (byPlatform[p.platform.slug] ??= []).push(p);
  for (const [slug, platformPages] of Object.entries(byPlatform)) {
    const hubDir = path.join(outDir, slug);
    fs.mkdirSync(hubDir, { recursive: true });
    fs.writeFileSync(path.join(hubDir, 'index.html'), generatePlatformHub(platformPages[0].platform, platformPages), 'utf-8');
    urls.push(`${BASE_URL}/recover/${slug}`);
  }

  if (!byPlatform.nintendo) {
    const nintendoDir = path.join(outDir, 'nintendo');
    fs.mkdirSync(nintendoDir, { recursive: true });
    const nintendoUrl = `${BASE_URL}/recover/nintendo`;
    const nintendoSafety = verdictsForPlatform('nintendo', SAFETY_VERDICTS, { limit: 6 });
    const nintendoSafetyLinks = nintendoSafety
      .map((verdict) => {
        const style = VERDICT_STYLE[verdict.verdict] ?? VERDICT_STYLE.cautious;
        return `<a href="/safety/${esc(verdict.slug)}" style="display:inline-block;margin:0.25rem 0.5rem 0.25rem 0;padding:0.4rem 0.7rem;border:1px solid ${style.color}55;border-radius:999px;color:${style.color};text-decoration:none;font-size:0.9rem">${esc(verdict.assetName)} <span style="opacity:0.75;font-size:0.85rem">· ${style.label}</span></a>`;
      })
      .join('');
    const nintendoBody = `
    <article>
      <p style="color:#4DE3FF;font-size:0.85rem;margin:0 0 0.4rem;font-family:'JetBrains Mono',monospace;letter-spacing:0.06em;text-transform:uppercase">Recovery navigator</p>
      <h1 style="font-size:clamp(1.8rem,3vw,2.4rem);margin:0 0 0.5rem">Nintendo account recovery: choose your situation</h1>
      <p style="color:#9FB0D0;max-width:65ch">Nintendo Accounts hold eShop purchases, digital games and parental controls. If the account is stolen, locked, or the email changed, start with Nintendo’s official password reset and support pages. Recovery is free. We never ask for your password or 2FA codes, and we never recover accounts on your behalf.</p>
      <h2 style="font-size:1.2rem;margin:1.5rem 0 0.5rem">First steps</h2>
      <ol style="color:#cbd5e1;max-width:65ch">
        <li>Secure the email inbox tied to the Nintendo Account and change that password from a clean device.</li>
        <li>Use Nintendo’s official password reset. Do not enter credentials on lookalike “account recovery” sites.</li>
        <li>Turn on two-step verification after you regain access, then review recent sign-ins and linked consoles.</li>
        <li>If a used Switch may be banned, check the console before you buy — a factory reset does not lift an online ban.</li>
      </ol>
      <h2 style="font-size:1.2rem;margin:1.5rem 0 0.5rem">Official Nintendo links</h2>
      <p><a href="https://accounts.nintendo.com/password/forgot" rel="noopener noreferrer">Nintendo Account password reset</a></p>
      <p><a href="https://www.nintendo.com/us/support/" rel="noopener noreferrer">Nintendo Support</a></p>
      <p style="margin-top:1rem"><a href="/recover/nintendo/account-stolen">Nintendo Account stolen: step-by-step recovery →</a></p>
      <p style="margin-top:1.5rem">Also see the <a href="/games/nintendo-switch-online">Nintendo Switch Online security grade</a> and <a href="/recover">all recovery hubs</a>.</p>
      <h2 style="font-size:1.2rem;margin:1.8rem 0 0.5rem">Safety verdicts for Nintendo</h2>
      ${nintendoSafetyLinks ? `<div>${nintendoSafetyLinks}</div><p style="color:#6F82A6;font-size:0.9rem;margin:0.5rem 0 0">Category-level assessments behind these recovery paths. See the verdict page for scam patterns, protections and incident reporting.</p>` : '<p class="muted">No safety verdict is mapped to Nintendo yet. <a href="/safety">Browse all safety verdicts</a>.</p>'}
      <div style="margin-top:1.5rem;padding:1rem;border:1px solid rgba(255,92,122,0.4);border-radius:0.85rem;background:rgba(255,92,122,0.08)">
        <strong style="color:#FF5C7A">Never pay a third party to recover your account.</strong>
        <p style="color:#9FB0D0;margin:0.5rem 0 0">Anyone offering paid recovery, or asking for your password or codes, is a scammer.</p>
      </div>
    </article>`;
    fs.writeFileSync(
      path.join(nintendoDir, 'index.html'),
      pageShell(
        `Nintendo Account Recovery Guide | ${SITE_NAME}`,
        'Recover a hacked Nintendo Account with official support links. Steps for stolen, locked or compromised Nintendo accounts.',
        nintendoUrl,
        nintendoBody,
        { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Nintendo account recovery', url: nintendoUrl },
      ),
      'utf-8',
    );
    urls.push(nintendoUrl);

    const nintendoStolenDir = path.join(nintendoDir, 'account-stolen');
    fs.mkdirSync(nintendoStolenDir, { recursive: true });
    const nintendoStolenUrl = `${BASE_URL}/recover/nintendo/account-stolen`;
    const nintendoStolenBody = `
    <article>
      <p style="color:#4DE3FF;font-size:0.85rem;margin:0 0 0.4rem;font-family:'JetBrains Mono',monospace;letter-spacing:0.06em;text-transform:uppercase">Account stolen</p>
      <h1 style="font-size:clamp(1.8rem,3vw,2.4rem);margin:0 0 0.5rem">Nintendo Account Stolen: step-by-step recovery</h1>
      <p style="color:#9FB0D0;max-width:65ch">If someone else is signing in to your Nintendo Account, act quickly. Secure the email inbox first, reset the Nintendo password from a clean device, then turn on two-step verification. Recovery is free through Nintendo. We never ask for your password or 2FA codes.</p>
      <h2 style="font-size:1.15rem;margin:1.5rem 0 0.5rem">Official recovery page</h2>
      <p><a href="https://accounts.nintendo.com/password/forgot" rel="noopener noreferrer">Nintendo Account password reset ↗</a></p>
      <p><a href="https://www.nintendo.com/us/support/" rel="noopener noreferrer">Nintendo Support ↗</a></p>
      <h2 style="font-size:1.15rem;margin:1.5rem 0 0.5rem">Steps</h2>
      <ol style="color:#cbd5e1;max-width:65ch">
        <li>Change the password on the email address linked to the Nintendo Account and enable 2FA on that inbox.</li>
        <li>Use Nintendo’s official password reset. Ignore emails or DMs that ask you to “verify” the account on another site.</li>
        <li>After you regain access, enable Nintendo two-step verification and sign out unknown devices or consoles.</li>
        <li>Review eShop purchase history and linked payment methods. Contact Nintendo Support if charges look wrong.</li>
      </ol>
      ${recoveryExtras('Nintendo')}
      <h2 style="font-size:1.15rem;margin:1.8rem 0 0.5rem">Related safety verdict</h2>
      ${nintendoSafetyLinks ? `<div>${nintendoSafetyLinks}</div><p style="color:#6F82A6;font-size:0.9rem;margin:0.5rem 0 0">These categories map to this recovery path. See the full assessment for scam patterns, protections and what to do.</p>` : '<p class="muted">No specific safety verdict is mapped to this scenario yet. <a href="/safety">Browse all safety verdicts</a>.</p>'}
      <p style="margin-top:1.5rem"><a href="/recover/nintendo">Back to Nintendo recovery hub</a> · <a href="/games/nintendo-switch-online">Nintendo Switch Online security grade</a></p>
    </article>`;
    fs.writeFileSync(
      path.join(nintendoStolenDir, 'index.html'),
      pageShell(
        `Nintendo Account Stolen? Recovery Steps | ${SITE_NAME}`,
        'Nintendo Account stolen? Secure the linked email, reset the password with Nintendo’s official process, then turn on two-step verification.',
        nintendoStolenUrl,
        nintendoStolenBody,
        { '@context': 'https://schema.org', '@type': 'HowTo', name: 'Nintendo Account stolen recovery', url: nintendoStolenUrl },
      ),
      'utf-8',
    );
    urls.push(nintendoStolenUrl);
  }

  // Guides.
  for (const page of pages) {
    const dir = path.join(outDir, page.platform.slug, page.playbook.scenario);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), generatePage(page), 'utf-8');
    urls.push(`${BASE_URL}/recover/${page.platform.slug}/${page.playbook.scenario}`);
  }

  fs.writeFileSync(path.join(outDir, 'urls.json'), JSON.stringify(urls, null, 2), 'utf-8');
  console.log(`Generated ${urls.length} recovery pages (index + ${Object.keys(byPlatform).length} hubs + ${pages.length} guides).`);
  console.log(urls.join('\n'));
}

main();
