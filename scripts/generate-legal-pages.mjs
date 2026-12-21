#!/usr/bin/env node
/**
 * Emit full HTML for legal / about / contact routes so crawlers see the same
 * policy text a visitor reads, instead of a ~50-word SPA shell.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { staticShell } from './lib/static-chrome.mjs';
import { getRouteMetadata } from './lib/route-metadata.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const distDir = path.join(projectRoot, 'dist');

const PAGES = [
  { route: '/terms', source: 'src/pages/Terms.tsx' },
  { route: '/privacy', source: 'src/pages/Privacy.tsx' },
  { route: '/about', source: 'src/pages/About.tsx' },
  { route: '/contact', source: 'src/pages/Contact.tsx' },
];

function decodeJsxText(raw) {
  return String(raw)
    .replace(/\{\s*new Date\(\)[\s\S]*?\}/g, '21 December 2026')
    .replace(/\{['"`] ['"`]\}/g, ' ')
    .replace(/\{[^}]+\}/g, ' ')
    .replace(/&ldquo;/g, '"')
    .replace(/&rdquo;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractArticle(tsx) {
  const chunks = [];
  const re = /<(h1|h2|h3|p|li|CardTitle)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi;
  let match;
  while ((match = re.exec(tsx)) !== null) {
    const tag = match[1].toLowerCase() === 'cardtitle' ? 'h2' : match[1].toLowerCase();
    const text = decodeJsxText(match[3]);
    if (!text || text.length < 2) continue;
    chunks.push(`<${tag}>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</${tag}>`);
  }
  return chunks.join('\n');
}

function writePage(route, sourceRel) {
  const meta = getRouteMetadata(route);
  if (!meta) throw new Error(`Missing route metadata for ${route}`);
  const tsx = fs.readFileSync(path.join(projectRoot, sourceRel), 'utf8');
  let article = extractArticle(tsx);
  if (route === '/contact') {
    article += `
    <h2>How to reach the editors</h2>
    <p>Use this page for corrections, editorial tips, press enquiries, partnerships, advertising, privacy questions and secure tip routes. Include the URL of the page you are writing about, the claim you want checked, and any primary source we should read. We do not recover accounts, we never ask for passwords or 2FA codes, and we do not sell personal data collected through this form.</p>
    <p>Email the desk at kimnjuki2@gmail.com if the form is unavailable. Mark urgent security corrections clearly in the subject line so they can be reviewed first. Typical response time is 48 hours on business days.</p>`;
  }
  if (article.split(/\s+/).filter(Boolean).length < 80) {
    throw new Error(`${route} extracted body is too thin (${article.split(/\s+/).filter(Boolean).length} words)`);
  }
  const canonical = `https://thegridnexus.com${route}`;
  const body = `<article>
    <h1>${meta.h1.replace(/&/g, '&amp;')}</h1>
    ${article}
    <p><a href="/contact">Contact</a> · <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></p>
  </article>`;
  const html = staticShell(meta.title, meta.description, canonical, body, {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: meta.title,
    description: meta.description,
    url: canonical,
  });
  const outDir = path.join(distDir, route.replace(/^\//, ''));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

if (!fs.existsSync(distDir)) {
  throw new Error('dist/ not found — run vite build first.');
}

for (const page of PAGES) writePage(page.route, page.source);
console.log(`Generated ${PAGES.length} legal/about pages.`);
