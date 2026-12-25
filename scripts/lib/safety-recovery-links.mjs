/**
 * Shared safety <-> recovery internal-linking map — The Grid Nexus
 *
 * Single source of truth for:
 *   - which recovery playbooks apply to each safety verdict (and which scenario)
 *   - which safety verdicts apply to a recovery platform/scenario
 *   - related verdicts and game-grade links
 *
 * Both scripts/generate-static-safety-pages.mjs and
 * scripts/generate-recovery-pages.mjs import this module so the link graph
 * cannot drift between the two generators.
 */
export const SAFETY_HUB = '/safety';
export const RECOVERY_HUB = '/recover';

export const VERDICT_STYLE = {
  safe: { label: 'Safe', color: '#34d399' },
  cautious: { label: 'Cautious', color: '#f59e0b' },
  avoid: { label: 'Avoid', color: '#ef4444' },
};

export const SCENARIO_META = {
  'account-stolen': { label: 'Someone took over my account', group: 'urgent', desc: 'Your account was compromised. Recover it before the attacker locks you out.' },
  'unauthorized-purchase': { label: "I see purchases I didn't make", group: 'urgent', desc: 'A saved payment method was charged without your consent.' },
  'suspicious-session': { label: 'Unknown device or login', group: 'urgent', desc: "You saw a login from a device or location you don't recognize." },
  'suspected-malware': { label: 'I think I have malware', group: 'urgent', desc: 'A stealer may have taken your session tokens or passwords.' },
  'email-changed': { label: 'My email was changed', group: 'locked-out', desc: 'The email on your account was swapped without your consent.' },
  'lost-authenticator': { label: "I lost my authenticator", group: 'locked-out', desc: "You can't generate 2FA codes — new phone or lost authenticator app." },
  'lost-linked-email': { label: "I can't access my linked email", group: 'locked-out', desc: 'The email tied to your account is gone or inaccessible.' },
  'scam-recovery-contact': { label: 'I was scammed / someone offers to "recover" it', group: 'scam', desc: 'Someone contacted you claiming they can recover your account for a fee.' },
};

export const GROUPS = [
  { id: 'urgent', label: 'Act now — time-critical', color: '#FF5C7A', desc: 'These need your attention in the next few minutes.' },
  { id: 'locked-out', label: 'Locked out', color: '#FFC857', desc: "You can't get in. We'll route you to the official recovery." },
  { id: 'scam', label: 'Scam aftermath', color: '#7C5CFF', desc: 'You were targeted by a scam. Here\'s what to do.' },
];

/**
 * Every verdict slug must be a key here (an empty array is valid: the category
 * has no platform-specific recovery playbook yet, but still links to the
 * /recover hub). Keeping this exhaustive makes coverage drift a build error.
 */
export const VERDICT_TO_PLATFORMS = {
  'steam-account-phishing': ['steam'],
  'discord-verify-qr-scams': ['discord'],
  'discord-nitro-phishing': ['discord'],
  'free-game-cheats-aimbot': ['steam', 'epic-games', 'riot-games'],
  'free-skin-generators': ['steam', 'epic-games', 'riot-games'],
  'account-sellers': ['steam', 'discord', 'epic-games', 'riot-games', 'xbox', 'playstation', 'nintendo'],
  'free-gift-card-sites': ['steam', 'xbox', 'playstation', 'nintendo'],
  'fake-support-recovery': ['steam', 'discord', 'epic-games', 'ea', 'riot-games', 'xbox', 'playstation', 'nintendo'],
  'cracked-game-downloads': ['steam', 'epic-games'],
  'mod-apk-sites': [],
  'minecraft-private-servers': [],
  'roblox-robux-generators': [],
  'epic-games-phishing': ['epic-games'],
  'twitch-affiliate-phishing': [],
  'telegram-cheat-channels': ['steam', 'epic-games'],
  'facebook-marketplace-consoles': ['xbox', 'playstation', 'nintendo'],
  'tiktok-free-vbucks': ['epic-games'],
  'cloud-save-credential-sharing': ['xbox', 'playstation'],
  'nexus-mods': [],
  'curseforge': [],
  'g2a-key-resellers': ['steam'],
  'skin-trading-sites': ['steam'],
  'gaming-vpns': [],
  'game-boosting-services': ['steam', 'epic-games', 'riot-games', 'xbox', 'playstation'],
  'playstation-support-impersonation': ['playstation'],
  'xbox-gift-card-scams': ['xbox'],
};

/** Validated against game-library.json at generation time; unknown slugs are dropped. */
export const VERDICT_TO_GAMES = {
  'free-game-cheats-aimbot': ['counter-strike-2', 'valorant', 'fortnite', 'minecraft', 'roblox'],
  'free-skin-generators': ['fortnite', 'counter-strike-2', 'roblox', 'league-of-legends'],
  'skin-trading-sites': ['counter-strike-2', 'valorant'],
  'game-boosting-services': ['valorant', 'league-of-legends', 'counter-strike-2', 'fortnite', 'roblox'],
  'epic-games-phishing': ['fortnite', 'rocket-league'],
  'tiktok-free-vbucks': ['fortnite'],
  'roblox-robux-generators': ['roblox'],
  'minecraft-private-servers': ['minecraft'],
  'steam-account-phishing': ['steam'],
  'discord-verify-qr-scams': ['discord'],
  'discord-nitro-phishing': ['discord'],
  'playstation-support-impersonation': ['playstation-network'],
  'xbox-gift-card-scams': ['xbox'],
  'g2a-key-resellers': ['steam', 'counter-strike-2'],
  'fake-support-recovery': ['steam', 'discord', 'epic-games', 'riot-games', 'playstation-network', 'xbox'],
  'account-sellers': ['steam', 'discord', 'epic-games', 'riot-games', 'playstation-network', 'xbox'],
  'free-gift-card-sites': ['steam', 'xbox', 'playstation-network'],
  'cracked-game-downloads': ['steam', 'fortnite', 'rocket-league'],
  'mod-apk-sites': ['minecraft', 'roblox'],
  'nexus-mods': ['minecraft'],
  'curseforge': ['minecraft', 'world-of-warcraft'],
  'cloud-save-credential-sharing': ['xbox', 'playstation-network'],
  'facebook-marketplace-consoles': ['xbox', 'playstation-network', 'nintendo-switch-online'],
  'gaming-vpns': [],
  'twitch-affiliate-phishing': [],
};

const RELATED_CLUSTERS = [
  // Downloads, cheats, generators and cracked software.
  [
    'free-game-cheats-aimbot', 'free-skin-generators', 'cracked-game-downloads',
    'mod-apk-sites', 'minecraft-private-servers', 'roblox-robux-generators',
    'tiktok-free-vbucks', 'telegram-cheat-channels', 'discord-nitro-phishing',
  ],
  // Account takeover, phishing and paid-recovery scams.
  [
    'steam-account-phishing', 'discord-verify-qr-scams', 'epic-games-phishing',
    'playstation-support-impersonation', 'xbox-gift-card-scams', 'fake-support-recovery',
    'account-sellers', 'game-boosting-services', 'cloud-save-credential-sharing',
    'twitch-affiliate-phishing',
  ],
  // Keys, skins and marketplace purchases.
  [
    'g2a-key-resellers', 'skin-trading-sites', 'free-gift-card-sites',
    'facebook-marketplace-consoles',
  ],
  // Legitimate mod/platform and VPN categories.
  ['nexus-mods', 'curseforge', 'gaming-vpns'],
];

function titleCase(value) {
  return String(value)
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function textFor(verdict) {
  return [
    verdict.slug,
    verdict.assetName,
    verdict.summary,
    ...(verdict.scamPatterns ?? []),
    ...(verdict.protectionsRequired ?? []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

/** Choose the recovery scenarios most relevant to a verdict. */
export function preferredScenarios(verdict) {
  const text = textFor(verdict);
  const out = [];
  const add = (scenario) => {
    if (!out.includes(scenario)) out.push(scenario);
  };

  // Malware/download risk first for cheats, mods, APKs and generators.
  if (/cheat|infostealer|malware|cracked|\bapk\b|mod site|mod-apk|generator|private server|telegram|twitch|tiktok/i.test(text)) {
    add('suspected-malware');
  }
  // Account takeover / phishing / paid recovery.
  if (/phish|account seller|seller|boosting|support|impersonat|gift card|gift-card|credential|token|\bnitro\b|robux|vbucks|\bqr\b|login|steam account|epic games|playstation support|xbox|account/i.test(text)) {
    add('account-stolen');
  }
  // Unauthorised charges and key/skin marketplaces.
  if (/gift card|gift-card|purchase|payment|marketplace|key reseller|key-reseller|skin trade|skin-trade/i.test(text)) {
    add('unauthorized-purchase');
  }
  // Platform abuse / unknown sessions.
  if (/\bvpn\b|mod platform|nexus|curseforge|private server/i.test(text)) {
    add('suspicious-session');
  }

  if (!out.length) add('account-stolen');
  return out.slice(0, 3);
}

/**
 * Recovery playbooks relevant to a verdict, most relevant first.
 * Returns `{ platform, scenario, label, url }` entries using relative paths.
 */
export function recoveryLinksForVerdict(verdict, pages, options = {}) {
  const { maxPlatforms = 6, maxScenariosPerPlatform = 2 } = options;
  const platforms = VERDICT_TO_PLATFORMS[verdict.slug] ?? [];
  const scenarios = preferredScenarios(verdict);
  const byKey = new Map(pages.map((p) => [`${p.platform.slug}|${p.playbook.scenario}`, p]));

  const links = [];
  const seen = new Set();
  const push = (page) => {
    if (!page) return;
    const url = `/recover/${page.platform.slug}/${page.playbook.scenario}`;
    if (seen.has(url)) return;
    seen.add(url);
    links.push({
      platform: page.platform,
      scenario: page.playbook.scenario,
      label: SCENARIO_META[page.playbook.scenario]?.label ?? titleCase(page.playbook.scenario),
      url,
    });
  };

  for (const platformSlug of platforms.slice(0, maxPlatforms)) {
    const matched = scenarios
      .slice(0, maxScenariosPerPlatform)
      .map((scenario) => byKey.get(`${platformSlug}|${scenario}`))
      .filter(Boolean);
    if (matched.length) {
      matched.forEach(push);
    } else {
      push(byKey.get(`${platformSlug}|account-stolen`));
    }
  }

  return links;
}

/** Verdicts relevant to a recovery platform (any scenario), most severe first. */
export function verdictsForPlatform(platformSlug, verdicts, options = {}) {
  const { limit = 6 } = options;
  return verdicts
    .map((verdict) => ({
      verdict,
      score: (VERDICT_TO_PLATFORMS[verdict.slug] ?? []).includes(platformSlug) ? 2 : 0,
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || (b.verdict.riskLevel ?? 0) - (a.verdict.riskLevel ?? 0))
    .slice(0, limit)
    .map((entry) => entry.verdict);
}

/** Verdicts relevant to one platform+scenario, best first. */
export function verdictsForRecovery(platformSlug, scenario, verdicts, options = {}) {
  const { limit = 4 } = options;
  return verdicts
    .map((verdict) => {
      const platforms = VERDICT_TO_PLATFORMS[verdict.slug] ?? [];
      const scenarios = preferredScenarios(verdict);
      let score = 0;
      if (platforms.includes(platformSlug)) score += 2;
      if (scenarios.includes(scenario)) score += 1;
      if (scenario === 'account-stolen' && platforms.includes(platformSlug)) score += 1;
      return { verdict, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || (b.verdict.riskLevel ?? 0) - (a.verdict.riskLevel ?? 0))
    .slice(0, limit)
    .map((entry) => entry.verdict);
}

/** Related verdicts by topical cluster (and self-exclusion). */
export function relatedVerdicts(verdict, allVerdicts, options = {}) {
  const { limit = 4 } = options;
  const excluded = new Set([verdict.slug]);
  const scores = new Map();

  for (const cluster of RELATED_CLUSTERS) {
    if (!cluster.includes(verdict.slug)) continue;
    for (const slug of cluster) scores.set(slug, (scores.get(slug) ?? 0) + 1);
  }

  // Small bonus for the same verdict level, so safe pages still relate to each other.
  for (const other of allVerdicts) {
    if (other.slug === verdict.slug) continue;
    if (other.verdict === verdict.verdict) scores.set(other.slug, (scores.get(other.slug) ?? 0) + 0.25);
  }

  return allVerdicts
    .filter((other) => !excluded.has(other.slug))
    .map((other) => ({ verdict: other, score: scores.get(other.slug) ?? 0 }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || (b.verdict.riskLevel ?? 0) - (a.verdict.riskLevel ?? 0))
    .slice(0, limit)
    .map((entry) => entry.verdict);
}

/** Game-grade links for a verdict, filtered to slugs that exist in the library. */
export function gameLinksForVerdict(verdict, games, options = {}) {
  const { limit = 6 } = options;
  const bySlug = new Map(games.map((game) => [game.slug, game]));
  const slugs = VERDICT_TO_GAMES[verdict.slug] ?? [];
  const seen = new Set();
  const selected = [];

  for (const slug of slugs) {
    const game = bySlug.get(slug);
    if (!game || seen.has(game.slug)) continue;
    seen.add(game.slug);
    selected.push(game);
    if (selected.length >= limit) break;
  }

  return selected.map((game) => ({
      slug: game.slug,
      name: game.name,
      grade: game.securityGrade ?? '—',
      url: `/games/${game.slug}`,
    }));
}

export function assertVerdictCoverage(verdicts) {
  const missing = verdicts.filter((verdict) => !(verdict.slug in VERDICT_TO_PLATFORMS));
  if (missing.length) {
    throw new Error(
      `No recovery-platform mapping for safety verdict(s): ${missing.map((v) => v.slug).join(', ')}. ` +
        'Add them to VERDICT_TO_PLATFORMS in scripts/lib/safety-recovery-links.mjs.',
    );
  }
  const duplicates = verdicts.length - new Set(verdicts.map((v) => v.slug)).size;
  if (duplicates > 0) throw new Error(`Duplicate safety verdict slugs (${duplicates}).`);
}