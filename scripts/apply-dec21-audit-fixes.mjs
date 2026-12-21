#!/usr/bin/env node
/**
 * Apply Dec 21 2026 Ahrefs/Screaming Frog content fixes that live in JSON/data:
 * official-link replacements, BitSkins 404, broken Unsplash IDs, and
 * title/meta rewrites. Safe to re-run.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rewrites = JSON.parse(
  fs.readFileSync(path.join(root, 'src', 'data', 'seo-rewrites-2026-12-21.json'), 'utf8'),
);

const DISCORD_OLD = 'https://support.discord.com/hc/en-us/articles/216679607';
const DISCORD_NEW =
  'https://support.discord.com/hc/en-us/articles/24160905919511-My-Discord-Account-was-Hacked-or-Compromised';
const DISCORD_MFA_OLD =
  'https://support.discord.com/hc/en-us/articles/219576828-Setting-up-Two-Factor-Authentication';
const DISCORD_MFA_NEW =
  'https://support.discord.com/hc/en-us/articles/219576828-Setting-up-Multi-Factor-Authentication';

const EA_LOGIN = 'https://www.ea.com/login';
const EA_SIGNIN = 'https://www.ea.com/login'; // replaced below after we pick a live URL
const EA_HACKED_OLD = 'https://help.ea.com/en/help/account/i-think-someone-hacked-my-ea-account/';
const EA_HACKED_NEW = 'https://help.ea.com/en/help/account/secure-hacked-ea-account/';
const EA_2FA_OLD = 'https://help.ea.com/en/help/account/ea-login-verification/';
const EA_2FA_NEW = 'https://help.ea.com/en/help/account/how-to-maintain-account-security/';

const BITSKINS = 'https://bitskins.com/blog/steam-web-api-key-scam/';
const BITSKINS_REPLACEMENT = 'https://help.steampowered.com/en/';

const BROKEN_IMAGE_IDS = [
  'photo-1569025591-a3c16d4c5f5f',
  'photo-1558618047-3c8c76ca7d13',
  'photo-1606147870837-bfcbcd909acd',
  'photo-1551288049-bbbda536ad0a',
  'photo-1611605698335-8b1569810447',
];

const TEXT_FILES = [
  'src/data/platform-security.json',
  'src/data/recovery-playbooks.json',
  'src/data/content-snapshot.json',
  'src/data/threatGuides.ts',
  'public/data/recovery-playbooks.json',
  'convex/seedRecoveryNavigator.ts',
];

function rewriteText(text) {
  let out = text;
  out = out.split(DISCORD_OLD).join(DISCORD_NEW);
  out = out.split(DISCORD_MFA_OLD).join(DISCORD_MFA_NEW);
  out = out.split(EA_HACKED_OLD).join(EA_HACKED_NEW);
  out = out.split(EA_2FA_OLD).join(EA_2FA_NEW);
  out = out.split(EA_LOGIN).join('https://www.ea.com/');
  out = out.split(BITSKINS).join(BITSKINS_REPLACEMENT);
  out = out.replace(/https:\/\/help\.steampowered\.com\/(?!en\/)/g, 'https://help.steampowered.com/en/');
  out = out.replace(
    /https:\/\/www\.epicgames\.com\/help\/en-US\/c-Category_EpicAccount\/c-AccountSecurity/g,
    'https://www.epicgames.com/help/c-Category_EpicAccount/c-AccountSecurity?lang=en-US',
  );
  out = out.replace(
    /https:\/\/www\.epicgames\.com\/help\/en-US\/c-Category_EpicAccount\/c-EpicAccountSecurity/g,
    'https://www.epicgames.com/help/c-Category_EpicAccount/c-EpicAccountSecurity?lang=en-US',
  );
  const CANONICAL_LINKS = [
    ['https://www.ecfr.gov/current/title-47/section-64.2010', 'https://www.ecfr.gov/current/title-47/chapter-I/subchapter-B/part-64/subpart-U/section-64.2010'],
    ['https://support-valorant.riotgames.com/hc/en-us/articles/360044270174-Be-on-Your-Best-Behavior', 'https://support.riotgames.com/en-us/valorant/penalties/be-on-your-best-behavior'],
    ['https://support.discord.com/hc/en-us/articles/360037660611', 'https://support.discord.com/hc/en-us/articles/360037660611-Scam-Phishing-Bots'],
    ['https://support.discord.com/hc/en-us/articles/218410947', 'https://support.discord.com/hc/en-us/articles/218410947-How-to-Reset-or-Change-Your-Forgotten-Password-on-Discord'],
    ['https://ic3.gov/PSA/2025/PSA250429', 'https://www.ic3.gov/PSA/2025/PSA250429'],
    ['https://pcmag.com/news/malware-hidden-in-pirated-games-infects-400000-devices', 'https://www.pcmag.com/news/malware-hidden-in-pirated-games-infects-400000-devices'],
    ['https://malwarebytes.com/blog/threat-intel/2026/06/pirated-pc-games-are-delivering-password-stealing-malware', 'https://www.malwarebytes.com/blog/threat-intel/2026/06/pirated-pc-games-are-delivering-password-stealing-malware'],
    ['https://forbes.com/sites/zakdoffman/2025/08/19/microsoft-windows-warning-stop-playing-these-free-pc-games', 'https://www.forbes.com/sites/zakdoffman/2025/08/19/microsoft-windows-warning-stop-playing-these-free-pc-games'],
    ['https://support-valorant.riotgames.com/hc/en-us/articles/10088435639571-Troubleshooting-the-VAN-9001-VAN-9003-or-VAN-9090-Error-on-Windows-11-VALORANT', 'https://support.riotgames.com/en-us/valorant/support-tools/troubleshooting-the-van-9001-van-9003-or-van-9090-error-on-windows-11-valorant'],
    ['https://www.microsoft.com/research/publication/how-effective-is-multifactor-authentication-at-deterring-cyberattacks/', 'https://www.microsoft.com/en-us/research/publication/how-effective-is-multifactor-authentication-at-deterring-cyberattacks/'],
    ['https://support.discord.com/hc/en-us/articles/25966860846231', 'https://support.discord.com/hc/en-us/articles/25966860846231-Security-Keys-Passkeys-and-Passwordless-Login-on-Discord'],
    ['https://gamingpassword.net/blog/multi-factor-authentication-gamers.html', 'https://gamingpassword.net/blog/multi-factor-authentication-gamers'],
    ['https://blix.gg/news/what-is-an-api-scam-and-how-do-i-prevent-it', 'https://blix.gg/blog/news/what-is-an-api-scam-and-how-do-i-prevent-it'],
  ];
  for (const [from, to] of CANONICAL_LINKS) out = out.split(from).join(to);
  out = out.replace(
    /https:\/\/www\.(bleepingcomputer|techrepublic)\.com\/([^"'<\s]+?)(?<!\/)(?=["'\s<])/g,
    'https://www.$1.com/$2/',
  );
  for (const id of BROKEN_IMAGE_IDS) {
    const re = new RegExp(`https://images\\.unsplash\\.com/${id}[^"'\\s]*`, 'g');
    out = out.replace(re, 'https://thegridnexus.com/og-image.jpg');
  }
  return out;
}

for (const rel of TEXT_FILES) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) continue;
  const before = fs.readFileSync(file, 'utf8');
  const after = rewriteText(before);
  if (after !== before) {
    fs.writeFileSync(file, after);
    console.log(`updated ${rel}`);
  } else {
    console.log(`unchanged ${rel}`);
  }
}

const snapshotPath = path.join(root, 'src', 'data', 'content-snapshot.json');
const snapshot = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));
const items = Array.isArray(snapshot) ? snapshot : snapshot.items;
let seoHits = 0;
for (const doc of items) {
  if (!doc?.slug) continue;
  if (rewrites.titles[doc.slug]) {
    doc.metaTitle = rewrites.titles[doc.slug];
    seoHits += 1;
  }
  if (rewrites.descriptions[doc.slug]) {
    doc.seoDescription = rewrites.descriptions[doc.slug];
    seoHits += 1;
  }
}
fs.writeFileSync(snapshotPath, JSON.stringify(snapshot, null, 2) + '\n');
console.log(`applied ${seoHits} snapshot SEO field updates`);
void EA_SIGNIN;
