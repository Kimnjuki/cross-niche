#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (entry.name === 'index.html') acc.push(full);
  }
  return acc;
}

function urlFromFile(file) {
  const rel = path.relative(DIST, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  return '/' + rel.replace(/\/index\.html$/, '');
}

function decode(s) {
  return String(s)
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

const htmlFiles = walk(DIST);
const inlinks = new Map();
const pages = [];

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const url = urlFromFile(file);
  const robots = (html.match(/name="robots" content="([^"]+)"/) || [])[1] || '';
  const title = decode((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '');
  const meta = decode((html.match(/name="description" content="([^"]*)"/) || [])[1] || '');
  const h1 = decode(((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '').replace(/<[^>]+>/g, ''));
  const indexable = !robots.includes('noindex');
  pages.push({ url, title, meta, h1, indexable, titleLen: title.length, metaLen: meta.length, ellipsis: title.includes('…') });

  const hrefs = [...html.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1].replace(/\/$/, '') || '/');
  for (const href of new Set(hrefs)) {
    if (!inlinks.has(href)) inlinks.set(href, new Set());
    if (href !== url) inlinks.get(href).add(url);
  }
}

const sitemap = fs.readFileSync(path.join(ROOT, 'public', 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>https:\/\/thegridnexus\.com([^<]*)<\/loc>/g)].map((m) => m[1] || '/');

const orphans = sitemapUrls
  .map((u) => ({ url: u, inlinks: (inlinks.get(u === '/' ? '/' : u.replace(/\/$/, '') || '/') || new Set()).size }))
  .filter((row) => row.inlinks === 0);

const longTitles = pages.filter((p) => p.indexable && (p.titleLen > 60 || p.ellipsis));
const longMetas = pages.filter((p) => p.indexable && p.metaLen > 160);
const meta156 = pages.filter((p) => p.indexable && p.metaLen > 155 && p.metaLen <= 160);

const expectedTitles = {
  '/article/passkeys-for-gamers-platform-support': 'Passkeys for Gamers: Steam, Discord, PSN & Xbox Support',
  '/article/discord-token-theft-qr-login-scams': 'Discord Token Theft & QR-Login Scams Explained',
  '/guides/valorant-van-9005-fix': 'Fix Valorant VAN 9005: UEFI, TPM & VBS | The Grid Nexus',
  '/platforms/discord/security': 'Discord Account Security & 2FA Guide | The Grid Nexus',
  '/data': 'Gaming Security Data: Grades, Verdicts & Recovery',
};

const titleChecks = Object.entries(expectedTitles).map(([url, expected]) => {
  const page = pages.find((p) => p.url === url);
  return { url, expected, actual: page?.title || null, ok: page?.title === expected };
});

console.log(
  JSON.stringify(
    {
      htmlPages: pages.length,
      indexable: pages.filter((p) => p.indexable).length,
      sitemap: sitemapUrls.length,
      orphanSitemapUrls: orphans,
      longTitleCount: longTitles.length,
      longTitles: longTitles.slice(0, 25).map((p) => ({ url: p.url, len: p.titleLen, title: p.title })),
      longMetaCount: longMetas.length,
      longMetas: longMetas.slice(0, 20).map((p) => ({ url: p.url, len: p.metaLen })),
      meta156to160: meta156.length,
      titleChecks,
      sampleInlinks: {
        '/games/call-of-duty': (inlinks.get('/games/call-of-duty') || new Set()).size,
        '/readiness/valorant': (inlinks.get('/readiness/valorant') || new Set()).size,
        '/compare/nordvpn-vs-expressvpn': (inlinks.get('/compare/nordvpn-vs-expressvpn') || new Set()).size,
        '/best/hardware-keys': (inlinks.get('/best/hardware-keys') || new Set()).size,
        '/recover/nintendo': (inlinks.get('/recover/nintendo') || new Set()).size,
        '/recover/riot-games': (inlinks.get('/recover/riot-games') || new Set()).size,
        '/anti-cheat': (inlinks.get('/anti-cheat') || new Set()).size,
        '/roadmap': (inlinks.get('/roadmap') || new Set()).size,
        '/startups': (inlinks.get('/startups') || new Set()).size,
        '/explore': (inlinks.get('/explore') || new Set()).size,
        '/tools/download-check': (inlinks.get('/tools/download-check') || new Set()).size,
      },
    },
    null,
    2,
  ),
);
