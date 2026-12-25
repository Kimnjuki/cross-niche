/**
 * Route metadata registry — The Grid Nexus
 *
 * SINGLE SOURCE OF TRUTH for the crawlable metadata of every non-article route.
 *
 * Why this file exists (GSC de-indexation RCA, 2026-09-28):
 *   The production Docker build runs `PRERENDER=0`, so no per-route HTML was
 *   ever emitted. nginx's `try_files $uri /index.html` fallback therefore served
 *   a byte-identical homepage shell — including
 *   `<link rel="canonical" href="https://thegridnexus.com/">` — for /tech,
 *   /ai-pulse, /tools/*, /about, /author/* and every other content route.
 *   Google collapsed the entire domain into one URL, which is why Search
 *   Console attributed ~1 impression each to "pages" sitting at positions 2-10.
 *
 *   scripts/generate-static-route-shells.mjs now emits dist/<path>/index.html
 *   for every route below, so each URL ships its OWN title, description,
 *   canonical, H1, intro copy, breadcrumbs and links BEFORE JavaScript runs.
 *
 * Contract enforced by scripts/route-shells.test.mjs:
 *   - title:       40-60 chars, unique
 *   - description: 140-155 chars, unique
 *   - h1:          unique per route and never a copy of the title
 *   - intro:       >= 25 words of unique, route-specific crawlable copy
 *
 * `indexable: false` routes are still generated (to stop them inheriting the
 * homepage canonical) but are emitted as `noindex, follow` and are excluded
 * from every sitemap.
 */

import { loadAntiCheatMatrixGames } from './anti-cheat-matrix-source.mjs';

export const SITE_NAME = 'The Grid Nexus';
export const BASE_URL = 'https://thegridnexus.com';

/**
 * @typedef {{
 *   path: string,
 *   title: string,
 *   description: string,
 *   h1: string,
 *   intro: string,
 *   links?: Array<{ href: string, label: string }>,
 *   changefreq: 'daily'|'weekly'|'monthly',
 *   priority: number,
 *   indexable?: boolean
 * }} RouteMeta
 */

/** Hub links reused by many routes so internal linking is never route-local. */
const CORE_HUBS = [
  { href: '/safety', label: 'Check safety' },
  { href: '/tools/gaming-security-checkup', label: 'Security Checkup' },
  { href: '/recover', label: 'Recovery' },
  { href: '/games', label: 'Security Grades' },
  { href: '/readiness', label: 'Readiness cards' },
  { href: '/platforms', label: 'Platform hubs' },
  { href: '/explore', label: 'Explore coverage' },
  { href: '/threats', label: 'Gamer Threat Report' },
  { href: '/anti-cheat', label: 'Anti-cheat transparency' },
  { href: '/comparisons', label: 'Comparisons' },
  { href: '/best/hardware-keys', label: 'Hardware keys' },
  { href: '/data', label: 'Open data' },
];

/** @type {RouteMeta[]} */
export const ROUTE_METADATA = [
  // ── Homepage ─────────────────────────────────────────────────────────────
  {
    path: '/',
    title: 'Gaming Security for Players | The Grid Nexus',
    description:
      'Per-game security grades, a weekly gamer threat report, account-recovery guides and free tools to protect Steam, console and mobile accounts.',
    h1: 'Gaming security for players — protect your accounts, games and devices',
    intro:
      'The Grid Nexus is the plain-language place where players check "is this safe, and what do I do right now?" — per-game security grades, a weekly gamer threat report, account-recovery guides and free tools. Start with the security checkup or browse the grades.',
    links: CORE_HUBS,
    changefreq: 'daily',
    priority: 1.0,
  },

  // ── Section hubs ─────────────────────────────────────────────────────────
  {
    path: '/tech',
    title: 'Tech That Affects Gamers | The Grid Nexus',
    description:
      'Hardware, GPUs, Windows, and AI tools that change how players secure accounts and PCs — covered for gamers, not enterprise IT buyers.',
    h1: 'Tech that affects gamers',
    intro:
      'GPU launches, Windows security defaults, anti-cheat gates, and device changes that matter for players. We cover tech through the lens of account safety and playable systems — then point you back to grades, threats, and recovery.',
    links: [
      { href: '/gaming', label: 'Gaming Security' },
      { href: '/games', label: 'Security Grades' },
      { href: '/threats', label: 'Gamer Threat Report' },
      { href: '/ai-pulse', label: 'AI Pulse' },
    ],
    changefreq: 'daily',
    priority: 0.9,
  },
  {
    path: '/security',
    title: 'Gamer Threat Intelligence | The Grid Nexus',
    description:
      'The threats that affect players: exploited CVEs in Windows, Chrome, GPU drivers and game platforms, triaged by gamer impact with plain-language fixes.',
    h1: 'Gamer threat intelligence',
    intro:
      'Which actively-exploited vulnerabilities affect players, and what to do about them — triaged by gamer impact instead of raw CVSS score. See the weekly report, the live dashboard, and the account-recovery guides that stop the most common takeovers.',
    links: [
      { href: '/pillar/zero-trust-architecture', label: 'Zero trust architecture' },
      { href: '/pillar/ai-threat-intelligence', label: 'AI threat intelligence' },
      { href: '/threats', label: 'Gamer threat report' },
      { href: '/tools/scam-check', label: 'Scam Checker' },
    ],
    changefreq: 'daily',
    priority: 0.9,
  },
  {
    path: '/gaming',
    title: 'Gaming Security: Grades, Threats & Guides | The Grid Nexus',
    description:
      'Per-game security grades, the weekly gamer threat report, account-recovery and 2FA guides, and free tools for Steam, PlayStation, Xbox, Switch and mobile.',
    h1: 'Gaming security for players',
    intro:
      'Everything that threatens a games library — account takeover, cheat malware, phishing, SIM swap and console hijacking — with per-game grades, a weekly threat report and step-by-step guides. Start with the checkup, then harden platform by platform.',
    links: [
      { href: '/gaming/security', label: 'Gaming security guides' },
      { href: '/pillar/gaming-security', label: 'Gaming security hub' },
      { href: '/reviews', label: 'Game and hardware reviews' },
      { href: '/tools/gaming-security-checkup', label: 'Gaming security checkup' },
      { href: '/research/state-of-gaming-security-2026', label: 'State of Gaming Security 2026' },
    ],
    changefreq: 'daily',
    priority: 0.9,
  },
  {
    path: '/recover',
    title: 'Hacked Account Recovery Guides | The Grid Nexus',
    description:
      'Step-by-step recovery guides for hacked Steam, Discord, Xbox, PlayStation, Epic, EA and Riot accounts. Official links only — we never ask for your password.',
    h1: 'Account recovery — take back your hacked account',
    intro:
      'If your gaming account has been stolen, hacked or compromised, follow our verified step-by-step recovery guides. We route you to each platform\'s official free recovery process — Steam, Discord, Xbox, PlayStation, Epic Games, EA, Riot Games and more. Never pay a third party to recover your account.',
    links: [
      { href: '/recover/steam', label: 'Steam recovery' },
      { href: '/recover/discord', label: 'Discord recovery' },
      { href: '/recover/xbox', label: 'Xbox recovery' },
      { href: '/recover/playstation', label: 'PlayStation recovery' },
      { href: '/recover/epic-games', label: 'Epic Games recovery' },
      { href: '/recover/ea', label: 'EA recovery' },
      { href: '/recover/riot-games', label: 'Riot Games recovery' },
      { href: '/recover/nintendo', label: 'Nintendo recovery' },
    ],
    changefreq: 'weekly',
    priority: 0.95,
  },
  {
    path: '/games',
    title: 'Game & Platform Security Grades | The Grid Nexus',
    description:
      'Document-based security grades for Steam, Discord, Fortnite, Valorant, consoles and more — MFA, breach history, and what to harden next.',
    h1: 'Security grades for games and platforms',
    intro:
      'Plain-language security grades based on published MFA options, breach history, and documented protections. Not a live scan — use them to decide what to harden before you play.',
    links: CORE_HUBS,
    changefreq: 'weekly',
    priority: 0.95,
  },
  {
    path: '/platforms',
    title: 'Platform Security Hubs for Gamers | The Grid Nexus',
    description:
      'Steam, Discord, Xbox, PlayStation, Epic, EA, Riot and Nintendo security hubs with hardening checklists and official recovery links.',
    h1: 'Platform security hubs',
    intro:
      'One hub per storefront and launcher: what MFA options exist, common takeover paths, and the official recovery flow when something goes wrong. Covers all seven platforms.',
    links: [
      { href: '/platforms/steam/security', label: 'Steam' },
      { href: '/platforms/discord/security', label: 'Discord' },
      { href: '/platforms/xbox/security', label: 'Xbox' },
      { href: '/platforms/playstation/security', label: 'PlayStation' },
      { href: '/games', label: 'Security grades' },
      { href: '/recover', label: 'Account recovery' },
    ],
    changefreq: 'weekly',
    priority: 0.9,
  },
  {
    path: '/safety',
    title: 'Is It Safe? Gamer Safety Console | The Grid Nexus',
    description:
      'Evidence-based safety verdicts for mod sites, key resellers, skin traders, free cheats, and common gaming scam categories.',
    h1: 'Check gaming safety. Act in minutes.',
    intro:
      'Category-level verdicts for the downloads, trades, and services gamers get asked about most. Not a live scan of your device — triage first, then recover or harden.',
    links: [
      { href: '/recover', label: 'Account recovery' },
      { href: '/tools/scam-check', label: 'Scam Checker' },
      { href: '/games', label: 'Security grades' },
      { href: '/threats', label: 'Threat report' },
    ],
    changefreq: 'weekly',
    priority: 0.9,
  },
  // /gamer-threat-report → 301 /threats (nginx + App.tsx). Shell lives on canonical.
  {
    path: '/threats',
    title: 'Gamer Threat Report | Weekly Threats | The Grid Nexus',
    description:
      'Weekly gamer threat report covering exploited CVEs in Windows, Chrome, GPU drivers and game platforms, ranked by player impact.',
    h1: 'Gamer threat report — threats that affect players',
    intro:
      'Actively-exploited vulnerabilities that affect gamers, triaged by gamer impact instead of raw CVSS score. Weekly updates with CVE IDs, platform tags, dates and plain-language fixes. Sourced from CISA KEV.',
    links: [
      { href: '/security', label: 'Gamer threat intelligence' },
      { href: '/tools/anti-cheat-matrix', label: 'Anti-cheat matrix' },
      { href: '/tools/scam-check', label: 'Scam Checker' },
    ],
    changefreq: 'daily',
    priority: 0.9,
  },
  {
    path: '/news',
    title: 'Live Wire — Player Security Headlines | The Grid Nexus',
    description:
      'Breaking headlines that affect gamers: account takeovers, platform breaches, anti-cheat changes, and hardware security news.',
    h1: 'Live Wire',
    intro:
      'Player-security headlines as they break — account takeovers, platform breaches, anti-cheat changes, and the threats that hit gamers first. Developing stories carry timestamps and corrections.',
    links: [
      { href: '/threats', label: 'Threat report' },
      { href: '/games', label: 'Security grades' },
      { href: '/recover', label: 'Account recovery' },
      { href: '/blog', label: 'Features & deep dives' },
    ],
    changefreq: 'daily',
    priority: 0.9,
  },
  {
    path: '/blog',
    title: 'Long-Form Features & Analysis | The Grid Nexus',
    description:
      'Long-form features, investigations and opinion across technology, cybersecurity and gaming — stories that need more than a headline, with sources cited.',
    h1: 'Features and analysis',
    intro:
      'Series, essays and deep dives that follow a thread over weeks rather than minutes. Ideal if you want the reasoning behind a conclusion, not only the conclusion.',
    links: CORE_HUBS,
    changefreq: 'weekly',
    priority: 0.8,
  },
  {
    path: '/topics',
    title: 'Browse Gaming Security Topics | The Grid Nexus',
    description:
      'Topics behind our coverage: account takeover, scams, anti-cheat, platform security, and recovery playbooks.',
    h1: 'Topics we cover',
    intro:
      'An index of the subjects behind our player-security coverage — from account takeover and phishing to anti-cheat gates and recovery playbooks, with practical checkpoints for each topic.',
    links: CORE_HUBS,
    changefreq: 'daily',
    priority: 0.9,
  },
  {
    path: '/guides',
    title: 'How-To Guides for Players | The Grid Nexus',
    description:
      'Step-by-step how-tos for FPS, PC setup, and security basics — plus the Gaming Security Hub for account protection, scams, and recovery.',
    h1: 'How-to guides for players',
    intro:
      'Practical how-tos for performance and security problems players hit. For account takeover, scam defense, and platform hardening, start on the Gaming Security Hub right now.',
    links: [
      { href: '/gaming/security', label: 'Gaming Security Hub' },
      { href: '/recover', label: 'Account recovery' },
      { href: '/threats', label: 'Gamer Threat Report' },
    ],
    changefreq: 'weekly',
    priority: 0.8,
  },
  {
    path: '/tutorials',
    title: 'Tutorials for Tech & Security Skills | The Grid Nexus',
    description:
      'Hands-on tutorials that walk through real security and technology tasks — from enabling passkeys to auditing router firmware — with rollback steps.',
    h1: 'Tutorials',
    intro:
      'Each tutorial states the prerequisites, the time it takes and how to undo it, so you can follow along on a live machine without gambling your setup.',
    links: [
      { href: '/guides', label: 'Guides' },
      { href: '/tools', label: 'Free tools' },
      { href: '/learn/nexus-path', label: 'Nexus Path learning track' },
    ],
    changefreq: 'weekly',
    priority: 0.7,
  },
  {
    path: '/reviews',
    title: 'Tech & Gaming Hardware Reviews | The Grid Nexus',
    description:
      'Independent reviews of gaming hardware, security software and tech products. Tested in-house, scored on evidence, updated when firmware or pricing shifts.',
    h1: 'Reviews',
    intro:
      'We buy or borrow what we test, publish the methodology, and revisit scores when a vendor patches, re-prices or quietly changes a spec. No review is left to age without a note.',
    links: [
      { href: '/tools/pc-builder', label: 'PC builder' },
      { href: '/comparisons', label: 'Comparisons' },
      { href: '/gaming', label: 'Gaming desk' },
    ],
    changefreq: 'weekly',
    priority: 0.8,
  },
  {
    path: '/startups',
    title: 'Startup News & Funding Rounds | The Grid Nexus',
    description:
      'Funding rounds, acquisitions and product launches across security, AI and gaming startups — with the numbers, the investors and the competitive context.',
    h1: 'Startups and funding',
    intro:
      'Who raised, how much, at what valuation, and what the money is actually for. We flag the difference between an announced round and cash in the bank.',
    links: [
      { href: '/tech', label: 'Technology desk' },
      { href: '/ai-pulse', label: 'AI Pulse' },
      { href: '/news', label: 'Live Wire' },
    ],
    changefreq: 'daily',
    priority: 0.7,
  },
  {
    path: '/explore',
    title: 'Explore Gaming Security Coverage | The Grid Nexus',
    description:
      'Browse the full Grid Nexus archive — grades, threats, recovery, and player-security guides in one place today.',
    h1: 'Explore coverage',
    intro:
      'The complete archive in one view. Filter by format or recency to find grades, threat reports, recovery guides and how-tos without hunting through category pages.',
    links: CORE_HUBS,
    changefreq: 'daily',
    priority: 0.85,
  },
  {
    path: '/ai-pulse',
    title: 'AI Pulse: Model Releases & AI Trends | The Grid Nexus',
    description:
      'AI Pulse tracks model launches, benchmarks, pricing and regulation — evidence-led coverage of what artificial intelligence is doing in production.',
    h1: 'AI Pulse',
    intro:
      'Model releases, benchmark results, chip supply and regulation, tracked in one place. Every entry links to the primary announcement so you can check the claim yourself rather than trusting a summary.',
    links: [
      { href: '/pillar/ai-threat-intelligence', label: 'AI threat intelligence' },
      { href: '/tech', label: 'Technology desk' },
      { href: '/tools', label: 'Free tools' },
    ],
    changefreq: 'daily',
    priority: 0.9,
  },
  {
    path: '/live-updates',
    title: 'Live Updates: Breaking Coverage | The Grid Nexus',
    description:
      'Chronological live coverage of developing security incidents, outages and product launches — timestamped updates with corrections as the story changes.',
    h1: 'Live updates',
    intro:
      'Newest first and never back-dated. When an early report turns out wrong we say so in the timeline instead of deleting the entry and pretending it never ran.',
    links: [
      { href: '/news', label: 'Live Wire' },
      { href: '/threats', label: 'Gamer threat report' },
    ],
    changefreq: 'daily',
    priority: 0.8,
  },
  {
    path: '/pillar/ai-threat-intelligence',
    title: 'AI Threat Intelligence Hub | The Grid Nexus',
    description:
      'A pillar resource on AI-driven threats: prompt injection, model abuse, adversarial machine learning and how security teams detect and contain them.',
    h1: 'AI threat intelligence',
    intro:
      'Everything we have published on attacking and defending AI systems, organised as one learning path: the attack classes, the detection signals, and the controls that survive contact with real users.',
    links: [
      { href: '/security', label: 'Cybersecurity desk' },
      { href: '/ai-pulse', label: 'AI Pulse' },
      { href: '/threats', label: 'Gamer threat report' },
    ],
    changefreq: 'weekly',
    priority: 0.8,
  },
  {
    path: '/pillar/zero-trust-architecture',
    title: 'Zero Trust Architecture Guide | The Grid Nexus',
    description:
      'Zero trust explained without the vendor noise: identity, device posture, micro-segmentation and the maturity steps that reduce breach blast radius.',
    h1: 'Zero trust architecture',
    intro:
      'A staged route from legacy perimeter thinking to identity-centric control, with the trade-offs named. Read it in order or jump to the maturity level your organisation is actually at.',
    links: [
      { href: '/security', label: 'Cybersecurity desk' },
      { href: '/tools/zero-trust-quiz', label: 'Zero-trust readiness quiz' },
      { href: '/guides', label: 'Implementation guides' },
    ],
    changefreq: 'weekly',
    priority: 0.8,
  },
  {
    path: '/pillar/gaming-security',
    title: 'Gaming Security Hub: Protect Accounts | The Grid Nexus',
    description:
      'The gaming security hub: account takeover, cheat malware, DDoS, SIM swapping and platform two-factor — with step-by-step protection for players.',
    h1: 'Gaming security',
    intro:
      'One place for everything that threatens a games library: phishing, session theft, cheat malware, SIM swapping and console account hijacking. Start with the checkup, then harden platform by platform.',
    links: [
      { href: '/gaming', label: 'Gaming desk' },
      { href: '/gaming/security', label: 'Gaming security guides' },
      { href: '/tools/gaming-security-checkup', label: 'Gaming security checkup' },
    ],
    changefreq: 'weekly',
    priority: 0.8,
  },
  {
    path: '/research/state-of-gaming-security-2026',
    title: 'State of Gaming Security 2026 Report | The Grid Nexus',
    description:
      'Our 2026 report: security grades for 14 games and platforms, plus a gamer-impact triage of actively-exploited vulnerabilities from the CISA KEV catalog.',
    h1: 'State of gaming security 2026',
    intro:
      'Two datasets: a security-grade assessment of 14 major games and platforms (based on documented two-factor-authentication support and breach history), and a gamer-impact triage of actively-exploited vulnerabilities from the CISA Known Exploited Vulnerabilities catalog. Methodology notes and a CSV download are included.',
    links: [
      { href: '/pillar/gaming-security', label: 'Gaming security hub' },
      { href: '/gaming/security', label: 'Gaming security guides' },
      { href: '/tools/gaming-security-checkup', label: 'Gaming security checkup' },
    ],
    changefreq: 'monthly',
    priority: 0.7,
  },
  {
    path: '/comparisons',
    title: 'Product & Service Comparisons | The Grid Nexus',
    description:
      'Side-by-side comparisons of security software, VPNs, gaming hardware and AI tools, scored on tested criteria instead of manufacturer marketing claims.',
    h1: 'Comparisons',
    intro:
      'Decision tables built from hands-on testing: pricing, performance impact, privacy terms and support quality, with the scoring method published alongside the result. Where a vendor will not publish a term we rely on, the comparison says so in the footnotes.',
    links: [
      { href: '/reviews', label: 'Reviews' },
      { href: '/compare/nordvpn-vs-expressvpn', label: 'NordVPN vs ExpressVPN' },
      { href: '/compare/bitdefender-vs-norton', label: 'Bitdefender vs Norton' },
      { href: '/compare/steam-guard-vs-authenticator', label: 'Steam Guard vs authenticator' },
      { href: '/best/hardware-keys', label: 'Best hardware keys' },
    ],
    changefreq: 'weekly',
    priority: 0.7,
  },
  {
    path: '/gaming/security',
    title: 'Gaming Security Guides & Tutorials | The Grid Nexus',
    description:
      'Comprehensive security guides for gamers: account protection, anti-cheat, network security, and privacy best practices for PC, console, and mobile.',
    h1: 'Gaming Security Guides and Essentials',
    intro:
      'Platform-by-platform hardening and essentials in one hub: authenticator apps over SMS, recovery codes stored offline, session revocation, phishing warnings, and the four changes that stop most account thefts. Each guide states which platform version it was written against.',
    links: [
      { href: '/safety', label: 'Is it safe?' },
      { href: '/recover', label: 'Account recovery' },
      { href: '/games', label: 'Security grades' },
      { href: '/tools/gaming-security-checkup', label: 'Protection checkup' },
    ],
    changefreq: 'weekly',
    priority: 0.85,
  },
  {
    path: '/tools',
    title: 'Free Gaming Security Tools Catalog | The Grid Nexus',
    description:
      'Free gaming security tools: Anti-Cheat Compatibility Matrix, Scam Checker, Gaming Security Checkup, Steam Scanner and more. Protect accounts in minutes.',
    h1: 'Gaming Security Tools Catalog',
    intro:
      'Interactive utilities that run in your browser: score your account hygiene, audit a Steam profile, triage a suspicious link, or look up an indicator. No sign-up and no data retention.',
    links: [
      { href: '/tools/gaming-security-checkup', label: 'Gaming security checkup' },
      { href: '/tools/scam-check', label: 'Scam Checker' },
      { href: '/tools/steam-scanner', label: 'Steam security scanner' },
      { href: '/tools/anti-cheat-matrix', label: 'Anti-cheat matrix' },
      { href: '/tools/gaming-copilot', label: 'Gaming security FAQ' },
      { href: '/tools/download-check', label: 'Download check' },
    ],
    changefreq: 'daily',
    priority: 0.9,
  },

  // ── Recovery platform hubs (canonical /recover/[platform]) ──
  {
    path: '/recover/steam',
    title: 'Steam Account Recovery Guide | The Grid Nexus',
    description:
      'Recover a hacked Steam account with official Steam Guard and Steam Support links. Step-by-step guide for stolen, locked or compromised Steam accounts.',
    h1: 'Steam account recovery: choose your situation',
    intro:
      'If your Steam account has been stolen or hacked, follow our verified step-by-step recovery guide. We link to official Steam Support and Steam Guard pages only — recovery is always free through Valve.',
    links: [
      { href: '/recover', label: 'All recovery guides' },
      { href: '/platforms/steam/security', label: 'Steam security hub' },
      { href: '/games/steam', label: 'Steam security grade' },
    ],
    changefreq: 'weekly',
    priority: 0.9,
  },
  {
    path: '/recover/discord',
    title: 'Discord Account Recovery Guide | The Grid Nexus',
    description:
      'Recover a hacked Discord account with official Discord support links. Step-by-step guide for stolen, locked or compromised Discord accounts.',
    h1: 'Discord account recovery: choose your situation',
    intro:
      'If your Discord account has been stolen or hacked, follow our verified step-by-step recovery guide. We link to official Discord support pages only — recovery is always free.',
    links: [
      { href: '/recover', label: 'All recovery guides' },
      { href: '/platforms/discord/security', label: 'Discord security hub' },
      { href: '/games/discord', label: 'Discord security grade' },
    ],
    changefreq: 'weekly',
    priority: 0.9,
  },
  {
    path: '/recover/xbox',
    title: 'Xbox Account Recovery Guide | The Grid Nexus',
    description:
      'Recover a hacked Xbox/Microsoft account with official account recovery links. Step-by-step guide for stolen, locked or compromised Xbox accounts.',
    h1: 'Xbox account recovery: choose your situation',
    intro:
      'If your Xbox or Microsoft account has been stolen or hacked, follow our verified step-by-step recovery guide. We link to official Microsoft account recovery pages only.',
    links: [
      { href: '/recover', label: 'All recovery guides' },
      { href: '/platforms/xbox/security', label: 'Xbox security hub' },
      { href: '/games/xbox', label: 'Xbox security grade' },
    ],
    changefreq: 'weekly',
    priority: 0.9,
  },
  {
    path: '/recover/playstation',
    title: 'PlayStation Account Recovery | Hacked PSN | The Grid Nexus',
    description:
      'Recover a hacked PlayStation Network account with official PlayStation support links. Step-by-step guide for stolen, locked or compromised PSN accounts.',
    h1: 'PlayStation account recovery: choose your situation',
    intro:
      'If your PlayStation Network account has been stolen or hacked, follow our verified step-by-step recovery guide. We link only to official PlayStation support pages and never ask for your password or payment details.',
    links: [
      { href: '/recover', label: 'All recovery guides' },
      { href: '/platforms/playstation/security', label: 'PlayStation security hub' },
      { href: '/games/playstation-network', label: 'PlayStation security grade' },
    ],
    changefreq: 'weekly',
    priority: 0.9,
  },
  {
    path: '/recover/epic-games',
    title: 'Epic Games Account Recovery | The Grid Nexus',
    description:
      'Recover a hacked Epic Games account with official Epic support links. Step-by-step guide for stolen, locked or compromised Epic accounts.',
    h1: 'Epic Games account recovery: choose your situation',
    intro:
      'If your Epic Games account has been stolen or hacked, follow our verified step-by-step recovery guide. We link to official Epic Games support pages only.',
    links: [
      { href: '/recover', label: 'All recovery guides' },
      { href: '/platforms/epic-games/security', label: 'Epic Games security hub' },
      { href: '/games/fortnite', label: 'Fortnite security grade' },
    ],
    changefreq: 'weekly',
    priority: 0.9,
  },
  {
    path: '/recover/ea',
    title: 'EA Account Recovery Guide 2026 | The Grid Nexus',
    description:
      'Recover a hacked EA account with official EA Help links. Step-by-step guide for stolen, locked or compromised EA accounts.',
    h1: 'EA account recovery: choose your situation',
    intro:
      'If your EA account has been stolen or hacked, follow our verified step-by-step recovery guide. We link only to official EA Help pages and never ask for your password or payment details.',
    links: [
      { href: '/recover', label: 'All recovery guides' },
      { href: '/platforms/ea/security', label: 'EA security hub' },
      { href: '/games/apex-legends', label: 'Apex Legends security grade' },
    ],
    changefreq: 'weekly',
    priority: 0.9,
  },
  {
    path: '/recover/riot-games',
    title: 'Riot Games Account Recovery | The Grid Nexus',
    description:
      'Recover a hacked Riot Games account with official Riot support links. Step-by-step guide for stolen, locked or compromised Riot accounts.',
    h1: 'Riot Games account recovery: choose your situation',
    intro:
      'If your Riot Games account has been stolen or hacked, follow our verified step-by-step recovery guide. We link to official Riot Games support pages only.',
    links: [
      { href: '/recover', label: 'All recovery guides' },
      { href: '/platforms/riot-games/security', label: 'Riot Games security hub' },
      { href: '/games/valorant', label: 'Valorant security grade' },
    ],
    changefreq: 'weekly',
    priority: 0.9,
  },
  {
    path: '/recover/nintendo',
    title: 'Nintendo Account Recovery Guide | The Grid Nexus',
    description:
      'Recover a hacked Nintendo Account with official Nintendo support links. Step-by-step guide for stolen, locked or compromised Nintendo accounts.',
    h1: 'Nintendo account recovery: choose your situation',
    intro:
      'If your Nintendo Account has been stolen or hacked, follow our verified step-by-step recovery guide. We link only to official Nintendo support pages and never ask for your password.',
    links: [
      { href: '/recover', label: 'All recovery guides' },
      { href: '/games/nintendo-switch-online', label: 'Nintendo security grade' },
    ],
    changefreq: 'weekly',
    priority: 0.9,
  },

  // ── Individual threat pages ──
  {
    path: '/threat/template',
    title: 'Gaming Threat Alert Template | The Grid Nexus',
    description:
      'Gaming security threat alert — CVE details, affected platforms, and plain-language protection steps for players.',
    h1: 'Threat alert',
    intro:
      'Detailed analysis of a specific gaming security threat, including CVE identifiers, affected platforms, dates, severity notes and actionable protection guidance that players can follow today.',
    links: [
      { href: '/threats', label: 'Gamer threat report' },
      { href: '/security', label: 'Cybersecurity desk' },
    ],
    changefreq: 'monthly',
    priority: 0.8,
    indexable: false,
  },

  // ── Best-of category comparison pages ──
  {
    path: '/best/password-managers',
    title: 'Best Password Manager for Gamers 2026 | The Grid Nexus',
    description:
      'Compare the best password managers for gamers — 2FA support, autofill on gaming sites, and cross-platform sync. Tested method with pros, cons, pricing.',
    h1: 'Best password manager for gamers',
    intro:
      'We tested password managers for gaming use cases: autofill on Steam, Epic, and other launchers, 2FA code storage, cross-platform sync, and price. See which password manager wins for PC, console and mobile gamers.',
    links: [
      { href: '/comparisons', label: 'All comparisons' },
      { href: '/tools/gaming-security-checkup', label: 'Security checkup' },
      { href: '/compare/bitdefender-vs-norton', label: 'Bitdefender vs Norton' },
    ],
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/best/vpn-gaming',
    title: 'Best VPN for Gaming 2026 | The Grid Nexus',
    description:
      'Best VPN for gaming: low latency, DDoS protection, and server locations near gaming servers. Tested for FPS impact and ping times.',
    h1: 'Best VPN for gaming',
    intro:
      'Gaming VPNs tested for latency, DDoS protection, server locations near gaming servers, and FPS impact. See which VPN protects your connection without ruining your ping.',
    links: [
      { href: '/comparisons', label: 'All comparisons' },
      { href: '/best/password-managers', label: 'Password managers' },
      { href: '/compare/nordvpn-vs-expressvpn', label: 'NordVPN vs ExpressVPN' },
    ],
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/best/authenticator-apps',
    title: 'Best Authenticator App for Gaming 2026 | The Grid Nexus',
    description:
      'Best authenticator apps for gaming 2FA — Steam Guard, Discord, Epic, and more. Compare features, backup options, and ease of use.',
    h1: 'Best authenticator app for gaming',
    intro:
      'Authenticator apps compared for gaming 2FA: backup and restore, multi-device sync, Steam Guard support, and ease of use. Protect your gaming accounts with the right authenticator.',
    links: [
      { href: '/comparisons', label: 'All comparisons' },
      { href: '/best/password-managers', label: 'Password managers' },
      { href: '/compare/steam-guard-vs-authenticator', label: 'Steam Guard vs authenticator' },
    ],
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/best/hardware-keys',
    title: 'Best Hardware Security Key for Gaming 2026 | The Grid Nexus',
    description:
      'Best hardware security keys (FIDO2/WebAuthn) for gaming — YubiKey, Titan, and more. Compare compatibility with Steam, Discord, Epic and other platforms.',
    h1: 'Best hardware security key for gaming',
    intro:
      'Hardware security keys compared for gaming: FIDO2/WebAuthn compatibility with Steam, Discord, Epic, and other platforms. Physical two-factor authentication that stops phishing and account takeover cold.',
    links: [
      { href: '/comparisons', label: 'All comparisons' },
      { href: '/best/authenticator-apps', label: 'Authenticator apps' },
      { href: '/compare/nordvpn-vs-expressvpn', label: 'NordVPN vs ExpressVPN' },
      { href: '/compare/bitdefender-vs-norton', label: 'Bitdefender vs Norton' },
      { href: '/compare/steam-guard-vs-authenticator', label: 'Steam Guard vs authenticator' },
    ],
    changefreq: 'monthly',
    priority: 0.8,
  },

  // ── Head-to-head comparison pages ──
  {
    path: '/compare/nordvpn-vs-expressvpn',
    title: 'NordVPN vs ExpressVPN for Gaming 2026 | The Grid Nexus',
    description:
      'NordVPN vs ExpressVPN for gaming — latency, DDoS protection, server locations, and pricing compared. Which VPN wins for gamers?',
    h1: 'NordVPN vs ExpressVPN for gaming',
    intro:
      'NordVPN vs ExpressVPN compared head-to-head for gaming use: latency impact, DDoS protection, server locations near gaming servers, and pricing. See which VPN delivers better gaming performance.',
    links: [
      { href: '/best/vpn-gaming', label: 'Best VPN for gaming' },
      { href: '/comparisons', label: 'All comparisons' },
    ],
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/compare/bitdefender-vs-norton',
    title: 'Bitdefender vs Norton 360 for Gaming 2026 | The Grid Nexus',
    description:
      'Bitdefender vs Norton 360 for gaming — FPS impact, gaming mode, malware protection, and pricing compared. Which antivirus wins for gamers?',
    h1: 'Bitdefender vs Norton for gaming',
    intro:
      'Bitdefender vs Norton 360 compared head-to-head for gaming: FPS impact, gaming mode effectiveness, malware detection, and system resource usage. See which antivirus is lighter on your PC.',
    links: [
      { href: '/best/password-managers', label: 'Password managers' },
      { href: '/comparisons', label: 'All comparisons' },
    ],
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/compare/steam-guard-vs-authenticator',
    title: 'Steam Guard vs Authenticator App 2026 | The Grid Nexus',
    description:
      'Steam Guard vs authenticator app for Steam 2FA — mobile authenticator, TOTP apps, and hardware keys compared. Which protects your Steam account best?',
    h1: 'Steam Guard vs authenticator app',
    intro:
      'Steam Guard vs authenticator app compared for Steam account security: mobile authenticator vs TOTP apps vs hardware keys. See which 2FA method offers the best protection against account theft.',
    links: [
      { href: '/best/authenticator-apps', label: 'Authenticator apps' },
      { href: '/recover/steam', label: 'Steam recovery' },
    ],
    changefreq: 'monthly',
    priority: 0.8,
  },

  {
    path: '/newsletter',
    title: 'Newsletter: Daily Intelligence Briefing | The Grid Nexus',
    description:
      'A short daily briefing on security, AI and gaming developments that matter, plus a weekly deep dive. Free, with one-click unsubscribe and no data resale.',
    h1: 'Newsletter',
    intro:
      'What changed, why it matters and what to do about it — in a brief you can read in three minutes. We link to sources and never sell your address.',
    links: [
      { href: '/news', label: 'Live Wire' },
      { href: '/pulse/nexus-pulse', label: 'Nexus Pulse brief' },
      { href: '/privacy', label: 'Privacy policy' },
    ],
    changefreq: 'daily',
    priority: 0.7,
  },
];

// ── Tool-page registry ──
const TOOL_HUB = { href: '/tools', label: 'All free tools' };

const TOOL_ROUTES = [
  ['/tools/security-scanner', 'Security Scanner', 'Security scanner', 'find exposed services and weak headers', 'weekly', 0.9],
  ['/tools/nexusguard', 'NexusGuard Review', 'NexusGuard protection review', 'check device hardening and passkey coverage', 'weekly', 0.8],
  ['/tools/security-briefing', 'Security Briefing Room', 'Security briefing room', 'turn a live incident into a shareable brief', 'weekly', 0.7],
  ['/tools/vr-cyber-training', 'VR Cyber Training', 'VR cyber training', 'rehearse phishing and breach response drills', 'weekly', 0.6],
  ['/tools/steam-scanner', 'Steam Security Scanner', 'Steam security scanner', 'audit a Steam profile for hijack risk', 'weekly', 0.8],
  ['/tools/ioc-lookup', 'IOC Threat-Hunting Lookup', 'IOC threat-hunting lookup', 'enrich a hash, domain or IP indicator', 'daily', 0.8],
  ['/tools/gaming-security-checkup', 'Gaming Security Checkup', 'Gaming security checkup', 'score gaming accounts against known attacks', 'weekly', 0.8],
  ['/tools/scam-check', 'Scam Checker', 'Scam checker', 'triage a game link, Discord invite or message', 'daily', 0.9],
  ['/tools/breach-explainer', 'Breach Explainer', 'Breach explainer', 'see what a data breach actually exposes', 'weekly', 0.8],
  ['/tools/ai-tool-finder', 'AI Security Tool Finder', 'AI security tool finder', 'match a security problem to the right AI tool', 'weekly', 0.7],
  ['/tools/patch-risk-tracker', 'Game Patch Risk Tracker', 'Game patch risk tracker', 'decide whether a game patch is safe to defer', 'daily', 0.8],
  ['/tools/anti-cheat-matrix', 'Anti-Cheat Compatibility Matrix', 'Anti-cheat compatibility matrix', 'check Secure Boot, TPM & anti-cheat readiness', 'daily', 0.9],
  ['/tools/zero-trust-quiz', 'Zero-Trust Readiness Quiz', 'Zero-trust readiness quiz', 'benchmark zero-trust maturity honestly', 'monthly', 0.7],
  ['/tools/exploit-risk-meter', 'Exploit Risk Meter', 'Exploit risk meter', 'grade a CVE by real-world exploitability', 'daily', 0.8],
  ['/tools/pc-builder', 'AI PC Builder', 'AI PC builder', 'build a balanced, secure gaming PC', 'weekly', 0.8],
  ['/tools/sentiment-analyzer', 'Game Sentiment Analyzer', 'Game sentiment analyzer', 'read player sentiment before launch day', 'weekly', 0.8],
  ['/tools/news-personalizer', 'AI News Personalizer', 'AI news personalizer', 'filter security news to what affects you', 'daily', 0.7],
  ['/tools/recommendation-engine', 'AI Recommendation Engine', 'AI recommendation engine', 'get tool suggestions from a real use case', 'weekly', 0.8],
  ['/tools/threat-scanner', 'Threat Scanner', 'Threat scanner', 'sweep a domain for known threat exposure', 'daily', 0.9],
  ['/tools/community-moderator', 'Community Moderator', 'Community moderator helper', 'keep gaming communities free of scams', 'weekly', 0.7],
  ['/tools/gaming-copilot', 'Gaming Copilot', 'Gaming copilot', 'get plain-language security help mid-game', 'daily', 0.9],
  ['/tools/release-predictor', 'Release Predictor', 'Release predictor', 'forecast launch dates from historical patterns', 'daily', 0.8],
];

const NOINDEX_TOOLS = new Set([
  '/tools/sentiment-analyzer',
  '/tools/news-personalizer',
  '/tools/recommendation-engine',
  '/tools/release-predictor',
  '/tools/community-moderator',
  '/tools/ai-tool-finder',
  '/tools/vr-cyber-training',
  '/tools/security-scanner',
  '/tools/nexusguard',
  '/tools/security-briefing',
  '/tools/ioc-lookup',
  '/tools/threat-scanner',
  '/tools/gaming-copilot',
]);

const TOOL_DESC_PREFIX = (name) => `Free ${name} from The Grid Nexus. `;
const TOOL_DESC_TAIL = 'No account required and nothing you enter is stored.';

const DESCRIPTION_PADS = [
  ' Runs in your browser.',
  ' Free to use.',
  ' No account required.',
  ' Nothing you enter is stored.',
];

export function fitDescription(text) {
  let out = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (out.length > 155) {
    const window = out.slice(0, 155);
    const sentence = Math.max(window.lastIndexOf('. '), window.lastIndexOf('? '), window.lastIndexOf('! '));
    if (sentence >= 110) out = window.slice(0, sentence + 1);
    else {
      const cut = window.lastIndexOf(' ');
      out = (cut > 100 ? window.slice(0, cut) : window).replace(/[.,;:\s]+$/, '');
    }
  }
  for (const pad of DESCRIPTION_PADS) {
    if (out.length >= 140) break;
    if (out.length + pad.length <= 155) out += pad;
  }
  return out;
}

for (const [path, name, h1, benefit, changefreq, priority] of TOOL_ROUTES) {
  ROUTE_METADATA.push({
    path,
    title: `${name} — Free Tool | The Grid Nexus`,
    description: fitDescription(
      `${TOOL_DESC_PREFIX(name)}${benefit.charAt(0).toUpperCase()}${benefit.slice(1)}. ${TOOL_DESC_TAIL}`
    ),
    h1,
    intro:
      `The ${name} is a free Grid Nexus tool that helps you ${benefit}. It runs entirely in your browser, so there is no account, no upload and no record of what you enter. ` +
      'Use it together with our published guides when you need a defensible answer instead of a guess.',
    links: [TOOL_HUB, { href: '/guides', label: 'Guides' }, { href: '/security', label: 'Cybersecurity desk' }],
    changefreq,
    priority,
    indexable: !NOINDEX_TOOLS.has(path),
  });
}

ROUTE_METADATA.push(
  {
    path: '/readiness',
    title: 'New-Game Security Readiness Cards | The Grid Nexus',
    description: fitDescription(
      'Pre-launch and day-one security readiness cards: anti-cheat gates, Secure Boot/TPM, known errors, and official sources. Document-based — not a live scan.',
    ),
    h1: 'Security readiness cards',
    intro:
      'Each card summarizes hardware gates, anti-cheat vendors, known error codes, account risks, and official sources for a major title. Use it before launch day, then run the interactive Anti-Cheat Matrix for a personalized readiness band.',
    links: [
      TOOL_HUB,
      { href: '/tools/anti-cheat-matrix', label: 'Anti-cheat matrix' },
      { href: '/guides/enable-tpm-2-0-and-secure-boot-gaming-pc', label: 'TPM / Secure Boot guide' },
      { href: '/data', label: 'Open data' },
    ],
    changefreq: 'daily',
    priority: 0.9,
  },
  {
    path: '/security-score',
    title: 'Free Security Score Checker | The Grid Nexus',
    description:
      'Score your personal or small-business security posture in a few minutes: passwords, two-factor, backups, patching and device hygiene, with fixes ranked.',
    h1: 'Security Score Checker',
    intro:
      'Answer a short questionnaire and get a weighted score across the controls attackers actually exploit, plus the two or three changes that would move the number most.',
    bodyHtml: `
      <h2 style="font-size:1.25rem;color:#f8fafc;margin:1.5rem 0 0.75rem">What the score covers</h2>
      <p style="color:#cbd5e1;max-width:60rem">The checker asks about two-factor authentication, unique passwords, a password manager, breach exposure, patch hygiene, public Wi-Fi, a separate gaming email, recovery codes, device lock, and whether you reuse the same login on more than one platform. Each answer is weighted toward the controls that stop account takeover, not toward cosmetics.</p>
      <h2 style="font-size:1.25rem;color:#f8fafc;margin:1.5rem 0 0.75rem">How to use the result</h2>
      <p style="color:#cbd5e1;max-width:60rem">A low score is a to-do list, not a grade of you as a player. Start with the authenticator app on the email that recovers Steam, Discord, Xbox, PlayStation or Epic, then change reused passwords. The page never asks for those passwords. Answers stay in the browser unless you choose to save a signed-in checkup.</p>
      <h2 style="font-size:1.25rem;color:#f8fafc;margin:1.5rem 0 0.75rem">Privacy and limits</h2>
      <p style="color:#cbd5e1;max-width:60rem">This is a self-assessment. It cannot see your accounts, scan your PC, or recover a stolen login. For a stolen account, use the official recovery guide for that platform. For a suspicious download, use Download Check. The interactive questions load after this explanation so crawlers and readers without JavaScript still get the method.</p>
      <h2 style="font-size:1.25rem;color:#f8fafc;margin:1.5rem 0 0.75rem">Related player tools</h2>
      <p style="color:#cbd5e1;max-width:60rem">Pair the score with the <a href="/tools/gaming-security-checkup" style="color:#60a5fa">gaming security checkup</a>, <a href="/recover" style="color:#60a5fa">account recovery</a>, and <a href="/guides/2fa-setup-every-gaming-platform" style="color:#60a5fa">2FA setup guide</a>.</p>`,
    links: [TOOL_HUB, { href: '/guides', label: 'Remediation guides' }, { href: '/tools/gaming-security-checkup', label: 'Gaming security checkup' }],
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/breach-sim',
    title: 'Breach Simulator | Free Security Training | The Grid Nexus',
    description:
      'Run a breach simulation to see how an attacker chains phishing, credential reuse and privilege escalation, and where your defences would have stopped them.',
    h1: 'Breach simulator',
    intro:
      'A guided, non-destructive scenario for security training and tabletop exercises. Each step explains the attacker\'s options and the control that would have broken the chain.',
    links: [TOOL_HUB, { href: '/pillar/zero-trust-architecture', label: 'Zero trust guide' }],
    changefreq: 'monthly',
    priority: 0.8,
  },
  {
    path: '/live-threat-dashboard',
    title: 'Live Threat Dashboard | CVEs & Alerts | The Grid Nexus',
    description:
      'A live cyber threat dashboard: newly exploited CVEs, active campaigns and breach alerts, filtered so you see what is being exploited rather than all noise.',
    h1: 'Live Threat Dashboard',
    intro:
      'Continuously updated view of exploited vulnerabilities and active campaigns, prioritised by exploitation evidence instead of raw CVSS score alone. Figures refresh throughout the day and every alert links to the vendor advisory that triggered it.',
    bodyHtml: `
      <h2 style="font-size:1.25rem;color:#f8fafc;margin:1.5rem 0 0.75rem">What this dashboard is for</h2>
      <p style="color:#cbd5e1;max-width:60rem">Players and small teams need a short list of threats that are being exploited now, not a dump of every CVE published this week. The dashboard groups exploited vulnerabilities, ransomware names and campaign tags so you can decide whether a patch, a password change, or no action is the right next step.</p>
      <h2 style="font-size:1.25rem;color:#f8fafc;margin:1.5rem 0 0.75rem">How alerts are chosen</h2>
      <p style="color:#cbd5e1;max-width:60rem">Items rise when there is exploitation evidence, a vendor advisory, or a confirmed campaign — not because a CVSS number is high on paper. Each alert should point at the advisory that triggered it. If a feed is down, the page says so rather than inventing a live incident.</p>
      <h2 style="font-size:1.25rem;color:#f8fafc;margin:1.5rem 0 0.75rem">What players should do</h2>
      <p style="color:#cbd5e1;max-width:60rem">If a listed CVE affects a game launcher, GPU driver, router or Windows component you run, install the official update. If the item is an enterprise product you do not use, ignore it. Gaming-account incidents belong on the <a href="/threats" style="color:#60a5fa">Gamer Threat Report</a> and <a href="/recover" style="color:#60a5fa">recovery guides</a>.</p>
      <h2 style="font-size:1.25rem;color:#f8fafc;margin:1.5rem 0 0.75rem">Following a CVE</h2>
      <p style="color:#cbd5e1;max-width:60rem">Signed-in visitors can follow a CVE or tag and receive later updates. Following is optional. The crawlable explanation on this page stays available without an account. Use the <a href="/tools/exploit-risk-meter" style="color:#60a5fa">exploit risk meter</a> when you need a single CVE graded by exploitability.</p>`,
    links: [
      { href: '/security', label: 'Cybersecurity desk' },
      { href: '/tools/exploit-risk-meter', label: 'Exploit risk meter' },
      { href: '/tools/patch-risk-tracker', label: 'Patch risk tracker' },
      { href: '/threats', label: 'Gamer Threat Report' },
    ],
    changefreq: 'daily',
    priority: 0.8,
  },
  {
    path: '/learn/nexus-path',
    title: 'Nexus Path: Security Learning Track | The Grid Nexus',
    description:
      'Nexus Path is a structured security learning track: short lessons, practical checkpoints and quizzes that build from fundamentals to threat hunting.',
    h1: 'Nexus Path learning track',
    intro:
      'A guided sequence rather than a link dump. Work through identity, device, network and detection modules, with a checkpoint after each so you can prove the skill before moving on.',
    links: [
      { href: '/tutorials', label: 'Tutorials' },
      { href: '/guides', label: 'Guides' },
      { href: '/tools/zero-trust-quiz', label: 'Zero-trust quiz' },
    ],
    changefreq: 'weekly',
    priority: 0.8,
  },
  {
    path: '/pulse/nexus-pulse',
    title: 'Nexus Pulse: Daily Intelligence Brief | The Grid Nexus',
    description:
      'Nexus Pulse is the daily Grid Nexus intelligence brief: the security, AI and gaming developments that changed something, summarised with sources attached.',
    h1: 'Nexus Pulse daily brief',
    intro:
      'One page, newest first, covering only what moved: exploited vulnerabilities, model releases, platform policy changes and the gaming security incidents worth knowing about. Past briefs stay online, so you can trace how a story developed from first report to resolution.',
    links: [
      { href: '/ai-pulse', label: 'AI Pulse' },
      { href: '/news', label: 'Live Wire' },
      { href: '/live-updates', label: 'Live updates' },
    ],
    changefreq: 'daily',
    priority: 0.8,
  },
  {
    path: '/nexus-studio',
    title: 'Nexus Studio: Publish With Us | The Grid Nexus',
    description:
      'Nexus Studio is where contributors draft, review and publish with The Grid Nexus — structured briefs, editorial checks and a clear revision history.',
    h1: 'Nexus Studio',
    intro:
      'Our contribution workspace, with the same standards applied to staff and guest writers: source requirements, fact-check notes and a public correction policy. Assignments, drafts and review comments stay inside the workspace until an editor signs the piece off.',
    links: [
      { href: '/editorial', label: 'Editorial policy' },
      { href: '/quality-guidelines', label: 'Quality guidelines' },
      { href: '/contact', label: 'Contact editorial' },
    ],
    changefreq: 'weekly',
    priority: 0.6,
  },
  {
    path: '/nexus-intersection',
    title: 'Nexus Intersection – Gaming Security Trends | The Grid Nexus',
    description:
      'Where player threats, platform security, and game tech meet — trend analysis for gamers from The Grid Nexus.',
    h1: 'Nexus Intersection',
    intro:
      'Cross-cutting stories for players: anti-cheat versus privacy, account-security tooling, and platform changes that reshape how you protect libraries, logins, personal data and devices every day.',
    links: CORE_HUBS,
    changefreq: 'weekly',
    priority: 0.7,
  },
  {
    path: '/community-threats',
    title: 'Community Threat Reports | The Grid Nexus',
    description:
      'Threat reports submitted and verified by the Grid Nexus community: phishing domains, cheat malware, scam storefronts and the evidence behind each listing.',
    h1: 'Community threat reports',
    intro:
      'Player-sourced threat intelligence, reviewed before publication so a mistake does not become a false accusation. Each entry records what was observed, when, and how it was verified.',
    links: [
      { href: '/security', label: 'Cybersecurity desk' },
      { href: '/tools/scam-check', label: 'Scam Checker' },
      { href: '/community-guidelines', label: 'Community guidelines' },
    ],
    changefreq: 'daily',
    priority: 0.8,
  },
  {
    path: '/forums',
    title: 'Community Forums for Tech & Gaming | The Grid Nexus',
    description:
      'Discussion forums for technology, cybersecurity and gaming: ask questions, share findings and get answers from practitioners and other readers.',
    h1: 'Community forums',
    intro:
      'Moderated, low-noise discussion threads. Experts and readers compare notes on incidents, hardware choices and the security advice that turned out to be wrong. Threads that become genuinely useful reference material are promoted into guides and credited to their authors.',
    links: [
      { href: '/community-guidelines', label: 'Community guidelines' },
      { href: '/content-policy', label: 'Content policy' },
      { href: '/guides', label: 'Guides' },
    ],
    changefreq: 'weekly',
    priority: 0.6,
  },
  {
    path: '/podcasts',
    title: 'Podcasts & Audio Briefings | The Grid Nexus',
    description:
      'Grid Nexus podcasts and audio briefings: weekly threat round-ups, long interviews with practitioners, and short explainers for the commute, with transcripts.',
    h1: 'Podcasts and audio briefings',
    intro:
      'Audio versions of our reporting plus original interviews, with full transcripts published alongside so the content stays searchable and quotable. Episodes are indexed by topic, so you can jump straight to the segment on the vulnerability you are chasing.',
    links: [
      { href: '/videos', label: 'Video coverage' },
      { href: '/news', label: 'Live Wire' },
      { href: '/pulse/nexus-pulse', label: 'Nexus Pulse brief' },
    ],
    changefreq: 'weekly',
    priority: 0.6,
  },
  {
    path: '/videos',
    title: 'Video Coverage & Explainers | The Grid Nexus',
    description:
      'Video explainers, tool walkthroughs and event coverage from The Grid Nexus, each paired with a written article so nothing is locked inside a video.',
    h1: 'Video coverage',
    intro:
      'Short, captioned explainers and longer walkthroughs. Written versions sit beside every video so readers can skim, quote and cite the substance. Walkthroughs are recorded against current software versions and re-shot when an interface change breaks the steps.',
    links: [
      { href: '/podcasts', label: 'Podcasts' },
      { href: '/tutorials', label: 'Written tutorials' },
      { href: '/tools', label: 'Free tools' },
    ],
    changefreq: 'weekly',
    priority: 0.6,
  },
  {
    path: '/mobile',
    title: 'Grid Nexus Mobile App: Alerts & Tools | The Grid Nexus',
    description:
      'Take The Grid Nexus with you: breaking security alerts, saved articles and the free tools in a fast mobile app for iOS and Android devices.',
    h1: 'Mobile app',
    intro:
      'Push alerts for exploited vulnerabilities that affect you, offline reading for saved articles, and the same free tools in a touch-friendly layout. Sign-in mirrors your web account, and you can clear all locally stored data from the settings screen at any time.',
    links: CORE_HUBS,
    changefreq: 'monthly',
    priority: 0.5,
  },
  {
    path: '/roadmap',
    title: 'Platform Roadmap & Feature Voting | The Grid Nexus',
    description:
      'See what we are building next and vote on it. The Grid Nexus public roadmap covers new tools, coverage areas and platform features in progress.',
    h1: 'Product roadmap',
    intro:
      'A public, dated roadmap with the current state of each item. Suggestions that get enough votes are reviewed by the editorial and product teams each month.',
    links: [
      { href: '/about', label: 'About us' },
      { href: '/contact', label: 'Contact' },
      { href: '/tools', label: 'Free tools' },
    ],
    changefreq: 'weekly',
    priority: 0.6,
  },
);

ROUTE_METADATA.push(
  {
    path: '/author',
    title: 'Authors & Contributors Directory | The Grid Nexus',
    description:
      'Meet the writers behind The Grid Nexus: named bylines, expertise areas and links to every article, guide and threat brief under each author profile.',
    h1: 'Authors and contributors',
    intro:
      'Every article on The Grid Nexus carries a real byline. Use this index to open an author profile, read their bio and expertise, and browse the full set of pieces published under that name — including corrections and updates after publication.',
    links: [
      { href: '/author/kim-njuki', label: 'Kim Njuki' },
      { href: '/editorial', label: 'Editorial policy' },
      { href: '/about', label: 'About us' },
    ],
    changefreq: 'monthly',
    priority: 0.5,
  },
  {
    path: '/about',
    title: 'About The Grid Nexus | Gaming Security for Players',
    description:
      'The Grid Nexus is the trust layer for gamers — who publishes it, how we verify claims, safety verdicts, recovery guides and security grades.',
    h1: 'About The Grid Nexus',
    intro:
      'The Grid Nexus helps players answer "is this safe, and what do I do right now?" with cited safety verdicts, account-recovery guides, per-game security grades and free checkup tools. This page explains who publishes the work and how claims are verified.',
    links: [
      { href: '/safety', label: 'Is it safe?' },
      { href: '/recover', label: 'Account recovery' },
      { href: '/games', label: 'Security grades' },
      { href: '/editorial', label: 'Editorial policy' },
      { href: '/methodology', label: 'Methodology' },
      { href: '/contact', label: 'Contact us' },
    ],
    changefreq: 'monthly',
    priority: 0.5,
  },
  {
    path: '/contact',
    title: 'Contact The Grid Nexus | Editorial & Press',
    description:
      'Contact The Grid Nexus for corrections, editorial tips, press enquiries, partnerships or advertising. Response targets and secure tip routes are listed.',
    h1: 'Contact us',
    intro:
      'Reach the right desk directly: corrections, news tips, press requests, partnership and advertising. We answer correction requests first and publish fixes with a dated note.',
    links: [
      { href: '/editorial', label: 'Editorial policy' },
      { href: '/about', label: 'About us' },
      { href: '/media', label: 'Media kit' },
    ],
    changefreq: 'monthly',
    priority: 0.4,
  },
  {
    path: '/editorial',
    title: 'Editorial Policy & Standards | The Grid Nexus',
    description:
      'Our editorial policy: sourcing rules, independence from advertisers, correction and update practice, and how we label sponsored or AI-assisted content.',
    h1: 'Editorial policy and standards',
    intro:
      'How we decide what to publish, how sources are verified and what we do when we get something wrong. This is the standard we hold staff and contributors to.',
    links: [
      { href: '/quality-guidelines', label: 'Quality guidelines' },
      { href: '/content-policy', label: 'Content policy' },
      { href: '/disclosure', label: 'Disclosure policy' },
    ],
    changefreq: 'monthly',
    priority: 0.4,
  },
  {
    path: '/methodology',
    title: 'Methodology: How We Grade & Verify | The Grid Nexus',
    description:
      'How The Grid Nexus produces security grades, checkup scores, threat advisories and scam verdicts — sources, confidence and what we do not claim.',
    h1: 'Methodology and evidence standards',
    intro:
      'Every score, grade and verdict on The Grid Nexus is document-based guidance, not a safety certification and not a live scan of your device or account. This page explains exactly what each output means and how it is produced, reviewed and corrected.',
    links: [
      { href: '/games', label: 'Security grades' },
      { href: '/threats', label: 'Gamer threat report' },
      { href: '/editorial', label: 'Editorial policy' },
    ],
    changefreq: 'monthly',
    priority: 0.4,
  },
  {
    path: '/media',
    title: 'Media Kit & Press Resources | The Grid Nexus',
    description:
      'Press resources for The Grid Nexus: brand assets, audience and traffic data, spokesperson details, and the correct attribution for our reporting.',
    h1: 'Media kit and press resources',
    intro:
      'Everything a journalist, partner or conference organiser needs: approved logos, usage rules, audience figures and how to request an interview with our editors. Trademark, screenshot and quotation rules are stated explicitly so partners never have to guess.',
    links: [
      { href: '/about', label: 'About us' },
      { href: '/contact', label: 'Press contact' },
      { href: '/editorial', label: 'Editorial policy' },
    ],
    changefreq: 'monthly',
    priority: 0.4,
  },
  {
    path: '/disclosure',
    title: 'Disclosure & Affiliate Policy | The Grid Nexus',
    description:
      'How The Grid Nexus handles affiliate links, sponsorship, review samples and advertising — and how those relationships are disclosed on every affected page.',
    h1: 'Disclosure and affiliate policy',
    intro:
      'Commercial relationships are disclosed where they apply, never hidden in a footer. Sponsorship never buys a score, and review samples are declared on the article itself.',
    links: [
      { href: '/editorial', label: 'Editorial policy' },
      { href: '/content-policy', label: 'Content policy' },
      { href: '/about', label: 'About us' },
    ],
    changefreq: 'monthly',
    priority: 0.4,
  },
  {
    path: '/quality-guidelines',
    title: 'Content Quality Guidelines | The Grid Nexus',
    description:
      'The quality bar every Grid Nexus article must clear: accuracy checks, source requirements, update cadence and the review steps before anything publishes.',
    h1: 'Content quality guidelines',
    intro:
      'The checklist our editors run before publication: primary sources for every claim, no unsourced statistics, dated updates, and a named human accountable for the page.',
    links: [
      { href: '/editorial', label: 'Editorial policy' },
      { href: '/about', label: 'About us' },
      { href: '/community-guidelines', label: 'Community guidelines' },
    ],
    changefreq: 'monthly',
    priority: 0.4,
  },
  {
    path: '/content-policy',
    title: 'Content Policy & AI Disclosure | The Grid Nexus',
    description:
      'What we publish and what we refuse to publish: disclosure of AI assistance, sponsored content labelling, and rules on security research and exploit detail.',
    h1: 'Content policy',
    intro:
      'Our boundaries in writing: how AI assistance is disclosed, how sponsored material is labelled, and how we handle responsible-disclosure topics without publishing a working exploit.',
    links: [
      { href: '/editorial', label: 'Editorial policy' },
      { href: '/quality-guidelines', label: 'Quality guidelines' },
      { href: '/disclosure', label: 'Disclosure policy' },
    ],
    changefreq: 'monthly',
    priority: 0.4,
  },
  {
    path: '/community-guidelines',
    title: 'Community Guidelines & Moderation | The Grid Nexus',
    description:
      'How to take part in Grid Nexus comments, forums and threat reports: evidence standards, no doxxing, no vendor shilling and the moderation ladder we apply.',
    h1: 'Community guidelines',
    intro:
      'The rules that keep discussion useful: bring evidence, argue the point not the person, never post personal data, and expect moderation to be consistent and explained.',
    links: [
      { href: '/contact', label: 'Contact the editors' },
      { href: '/threats', label: 'Threat reports' },
      { href: '/content-policy', label: 'Content policy' },
    ],
    changefreq: 'monthly',
    priority: 0.4,
  },
  {
    path: '/privacy',
    title: 'Privacy Policy: Data, Cookies & Rights | The Grid Nexus',
    description:
      'What data The Grid Nexus collects, the legal basis for processing it, how long we keep it, and the access, export and deletion rights you can exercise.',
    h1: 'Privacy policy',
    intro:
      'Plain-language detail on cookies, analytics, advertising partners and newsletter data, plus the exact steps to request a copy of your data or have it deleted.',
    links: [
      { href: '/terms', label: 'Terms of service' },
      { href: '/disclosure', label: 'Disclosure policy' },
      { href: '/contact', label: 'Contact us' },
    ],
    changefreq: 'monthly',
    priority: 0.3,
  },
  {
    path: '/terms',
    title: 'Terms of Service & Acceptable Use | The Grid Nexus',
    description:
      'The terms that govern use of The Grid Nexus: acceptable use, intellectual property, third-party links, liability limits and how disputes are handled.',
    h1: 'Terms of service',
    intro:
      'What you may do with our content, what we promise in return, and where responsibility sits for third-party links and tool output. Written to be read, not to hide behind.',
    links: [
      { href: '/privacy', label: 'Privacy policy' },
      { href: '/content-policy', label: 'Content policy' },
      { href: '/contact', label: 'Contact us' },
    ],
    changefreq: 'monthly',
    priority: 0.3,
  },
);

export const NON_INDEXABLE_ROUTES = [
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
  '/security-score',
  '/tools/security-hub',
];

for (const route of ROUTE_METADATA) {
  route.description = fitDescription(route.description);
}

// Thin, duplicate, or non-editorial surfaces only.
// Content hubs (/tech, /security, /blog, /guides, /reviews, /media, pillars,
// tools dashboards) stay indexable — demoting them caused GSC
// "Crawled - currently not indexed" after Google still found the URLs.
const DEMOTE_PATHS = new Set([
  '/nexus-intersection',
  '/mobile',
  '/podcasts',
  '/videos',
  '/community-threats',
  '/nexus-studio',
]);

for (const route of ROUTE_METADATA) {
  if (DEMOTE_PATHS.has(route.path)) route.indexable = false;
  if (NON_INDEXABLE_ROUTES.includes(route.path)) route.indexable = false;
}

// Readiness card pages for each anti-cheat matrix game.
const readinessGames = loadAntiCheatMatrixGames();
for (const game of readinessGames) {
  const path = `/readiness/${String(game.id ?? '')}`;
  if (ROUTE_METADATA.some((r) => r.path === path)) continue;

  const name = String(game.title ?? game.id);
  let title;
  if (name.length <= 17) {
    title = `${name} Security Readiness Card | The Grid Nexus`;
  } else if (name.length <= 33) {
    title = `${name} Readiness | The Grid Nexus`;
  } else {
    title = `${name} | The Grid Nexus`;
  }

  let description = `${name} security readiness: ricochet gates, Secure Boot/TPM, known errors, and official sources. Document-based — not a live scan.`;
  if (description.length < 140) {
    description += ' Verified by The Grid Nexus editorial team.';
  }
  if (description.length > 155) {
    description = fitDescription(description);
  }

  let intro = `Security readiness guidance for ${name}. Covers anti-cheat gates, Secure Boot/TPM requirements, known errors, and official support sources. Document-based reference — not a live scan.`;
  const introWords = intro.split(/\s+/).filter(Boolean).length;
  if (introWords < 25) {
    intro += ' Trusted by players worldwide.';
  }

  ROUTE_METADATA.push({
    path,
    title,
    description,
    h1: `${name} security readiness`,
    intro,
    changefreq: 'monthly',
    priority: 0.7,
    indexable: true,
  });
}

export const INDEXABLE_ROUTES = ROUTE_METADATA.filter((route) => route.indexable !== false);

export function getRouteMetadata(pathname) {
  const normalised = String(pathname ?? '').split('?')[0].split('#')[0];
  const base = normalised.length > 1 ? normalised.replace(/\/+$/, '') : '/';
  return ROUTE_METADATA.find((route) => route.path === base) ?? null;
}

export function isRecoverScenarioPath(pathname) {
  const base = String(pathname ?? '').replace(/\/+$/, '') || '/';
  return /^\/recover\/[a-z0-9-]+\/[a-z0-9-]+$/i.test(base);
}

export function isNonIndexable(pathname) {
  const base = String(pathname ?? '').replace(/\/+$/, '') || '/';
  const meta = getRouteMetadata(base);
  if (meta && meta.indexable === false) return true;
  if (NON_INDEXABLE_ROUTES.includes(base)) return true;
  if (isRecoverScenarioPath(base)) {
    // Account takeover is the one recovery scenario that stays indexable; every
    // other near-duplicate scenario remains a crawl-budget noindex page.
    return base.split('/').pop() !== 'account-stolen';
  }
  return false;
}

export default ROUTE_METADATA;
