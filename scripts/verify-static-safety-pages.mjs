#!/usr/bin/env node
/**
 * Verify generated /safety pages and their internal links — The Grid Nexus
 *
 * Checks that every safety verdict has a static page, that each page's visible
 * FAQ matches its FAQPage JSON-LD, and that every recovery/game/safety internal
 * link resolves in dist/. Run after `npm run build` (or after the safety and
 * recovery generators):
 *
 *   node scripts/verify-static-safety-pages.mjs
 *
 * Exit code 0 when all checks pass, 1 otherwise.
 */
import fs from 'fs';
import path from 'path';
import {
  assertVerdictCoverage,
  recoveryLinksForVerdict,
} from './lib/safety-recovery-links.mjs';

const ROOT = process.cwd();
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/safety-verdicts.json'), 'utf8'));
const verdicts = data.verdicts ?? [];
const recovery = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/recovery-playbooks.json'), 'utf8')).pages ?? [];
const recoveryPages = new Set(recovery.map((p) => `/recover/${p.platform.slug}/${p.playbook.scenario}`));

assertVerdictCoverage(verdicts);

let failures = 0;
const fail = (message) => {
  failures++;
  console.error(`FAIL: ${message}`);
};

const jsonLdScripts = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((match) => {
    try {
      return JSON.parse(match[1]);
    } catch {
      fail('invalid JSON-LD');
      return null;
    }
  });

const hasGraph = (ld, type) =>
  ld?.['@graph']?.some((node) => node['@type'] === type) ?? ld?.['@type'] === type;

const articleSection = (html) => {
  const start = html.indexOf('<article>');
  const end = html.indexOf('</article>', start);
  return start >= 0 && end > start ? html.slice(start, end) : html;
};

for (const verdict of verdicts) {
  const file = path.join(ROOT, 'dist/safety', verdict.slug, 'index.html');
  if (!fs.existsSync(file)) {
    fail(`missing ${path.relative(ROOT, file)}`);
    continue;
  }

  const html = fs.readFileSync(file, 'utf8');
  if (html.includes('undefined') || html.includes('NaN')) fail(`${verdict.slug}: undefined/NaN in output`);

  const lds = jsonLdScripts(html).filter(Boolean);
  const faq = lds.find((ld) => hasGraph(ld, 'FAQPage'));
  if (!lds.some((ld) => hasGraph(ld, 'WebPage'))) fail(`${verdict.slug}: missing WebPage`);
  if (!faq) fail(`${verdict.slug}: missing FAQPage`);
  if (!lds.some((ld) => hasGraph(ld, 'BreadcrumbList'))) fail(`${verdict.slug}: missing BreadcrumbList`);

  const schemaFaqs = faq?.['@graph']?.find((node) => node['@type'] === 'FAQPage')?.mainEntity?.length ?? 0;
  const visibleFaqs = (html.match(/<div class="faq">/g) ?? []).length;
  if (schemaFaqs !== visibleFaqs) fail(`${verdict.slug}: visible FAQ ${visibleFaqs} != schema ${schemaFaqs}`);

  const article = articleSection(html);
  const links = [...article.matchAll(/href="(\/[^"]*)"/g)].map((match) => match[1]);
  for (const link of new Set(links)) {
    if (link.startsWith('/recover/')) {
      const parts = link.split('/');
      const isHub = parts.length === 3 && parts[2] !== '' && !parts[2].includes('.');
      if (isHub) {
        if (!fs.existsSync(path.join(ROOT, 'dist', link, 'index.html'))) fail(`${verdict.slug}: missing recovery hub ${link}`);
      } else if (!recoveryPages.has(link)) {
        fail(`${verdict.slug}: recovery link not in data: ${link}`);
      } else if (!fs.existsSync(path.join(ROOT, 'dist', link, 'index.html'))) {
        fail(`${verdict.slug}: missing dist page ${link}`);
      }
    }

    if (link.startsWith('/safety/') && link !== '/safety') {
      const slug = link.slice('/safety/'.length).replace(/\/index\.html$/, '');
      if (!verdicts.some((v) => v.slug === slug)) fail(`${verdict.slug}: invalid safety link ${link}`);
      else if (!fs.existsSync(path.join(ROOT, 'dist', link, 'index.html'))) fail(`${verdict.slug}: missing dist page ${link}`);
    }

    if (link.startsWith('/games/')) {
      const slug = link.slice('/games/'.length);
      if (!fs.existsSync(path.join(ROOT, 'dist/games', slug, 'index.html'))) fail(`${verdict.slug}: missing game page ${link}`);
    }
  }

  const recoveryLinks = [...article.matchAll(/href="(\/recover\/[^"]+)"/g)].map((match) => match[1]);
  const expectedRecoveryLinks = recoveryLinksForVerdict(verdict, recovery);
  if (expectedRecoveryLinks.length) {
    for (const link of expectedRecoveryLinks.slice(0, 8)) {
      if (!article.includes(`href="${link.url}"`)) fail(`${verdict.slug}: missing recovery link ${link.url}`);
    }
  } else if (!article.includes('href="/recover"')) {
    fail(`${verdict.slug}: no recovery playbook or /recover hub link`);
  }
}

const walkFiles = (dir) => {
  if (!fs.existsSync(dir)) return [];
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkFiles(full));
    else if (entry.name === 'index.html') files.push(full);
  }
  return files;
};

const recoveryDistDir = path.join(ROOT, 'dist/recover');
for (const file of walkFiles(recoveryDistDir)) {
  const html = fs.readFileSync(file, 'utf8');
  const rel = path
    .relative(path.join(ROOT, 'dist'), file)
    .replace(/index\.html$/, '')
    .replace(/\\/g, '/');
  const isPlatformHub = rel.split('/').filter(Boolean).length === 2;

  if (rel === 'recover' || rel === 'recover/') {
    if (!html.includes('Safety verdicts behind these guides')) fail(`${rel}: missing safety section`);
  } else if (isPlatformHub) {
    if (!html.includes('Safety verdicts for')) fail(`${rel}: missing platform safety section`);
  } else if (!html.includes('Related safety verdict')) {
    fail(`${rel}: missing related safety section`);
  }

  for (const link of new Set([...html.matchAll(/href="(\/safety\/[^"]+)"/g)].map((match) => match[1]))) {
    const slug = link.replace('/safety/', '').replace(/\/$/, '');
    if (!slug || !fs.existsSync(path.join(ROOT, 'dist', link, 'index.html'))) {
      fail(`${rel}: missing safety page ${link}`);
    }
  }

  for (const [, raw] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(raw);
    } catch {
      fail(`${rel}: invalid JSON-LD`);
    }
  }
}

const hub = fs.readFileSync(path.join(ROOT, 'dist/safety/index.html'), 'utf8');
if (!hub.includes('FAQPage')) fail('hub: missing FAQPage');
const hubVerdictLinks = new Set(
  [...hub.matchAll(/href="(\/safety\/[a-z0-9-]+)"/g)].map((match) => match[1]),
);
for (const verdict of verdicts) {
  if (!hubVerdictLinks.has(`/safety/${verdict.slug}`)) fail(`hub: missing link to ${verdict.slug}`);
}

console.log(`Verified ${verdicts.length} safety verdict pages + hub.`);
console.log(failures === 0 ? 'ALL CHECKS PASSED' : `${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);