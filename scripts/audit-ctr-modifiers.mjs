#!/usr/bin/env node
/**
 * CTR Modifier Audit Script — The Grid Nexus
 *
 * Scans every published article and flags editorial metaTitles that are missing
 * a CTR-boosting bracketed modifier:
 *
 *   [2026], [2026 Review], [Guide], [Breaking], [Security Alert]
 *
 * The audit suggests a modifier based on the title, tags and content type, and
 * builds a SERP-safe suggestion that never truncates a word or an open bracket.
 *
 * Usage:
 *   node scripts/audit-ctr-modifiers.mjs
 *   node scripts/audit-ctr-modifiers.mjs --json      # machine-readable output
 *   node scripts/audit-ctr-modifiers.mjs --fix        # write reports/ctr-modifier-titles.json
 *   node scripts/audit-ctr-modifiers.mjs --strict     # exit 1 when anything is missing
 *
 * `--fix` writes a review-ready patch report; it does not mutate content-snapshot
 * or Convex, because title changes need editorial sign-off.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadPublishedContent } from './lib/content-source.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const MODIFIER_PATTERNS = [
  { re: /\[2026\s*Review\]/i, mod: ' [2026 Review]' },
  { re: /\[Security\s*Alert\]/i, mod: ' [Security Alert]' },
  { re: /\[Breaking\]/i, mod: ' [Breaking]' },
  { re: /\[Guide\]/i, mod: ' [Guide]' },
  { re: /\[2026\]/i, mod: ' [2026]' },
];

const SUGGESTION_RULES = [
  { re: /\bguide\b|\bhow to\b|\btutorial\b|\bhandbook\b/i, mod: ' [Guide]' },
  { re: /\breview\b|\bvs\b|comparison\b|\bplaythrough\b/i, mod: ' [2026 Review]' },
  { re: /\bbreaking\b|\balert\b|\burgent\b|\boutage\b|\bdown\b/i, mod: ' [Breaking]' },
  { re: /\bvulnerab|\bbreach\b|\bzero[\s-]?day\b|\bleak\b|\bexploit\b|\binfo-stealer\b|\bransomware\b|\bmalware\b/i, mod: ' [Security Alert]' },
  { re: /\bbest\b|\btop\s*\d|\branked?\b|\bvs\b/i, mod: ' [2026]' },
];

const MAX_WITH_BRAND = 60;
const MAX_NO_BRAND = 70;
const BRAND_SUFFIX = /^(.*?\s\|\s)([^|]+)$/;

export function hasModifier(title) {
  return MODIFIER_PATTERNS.some((pattern) => pattern.re.test(String(title ?? '')));
}

export function suggestModifier(article) {
  const title = String(article.metaTitle || article.title || '').toLowerCase();
  const tags = (article.tags ?? []).map((tag) => String(tag).toLowerCase());
  const haystack = [title, ...tags, String(article.contentType ?? '').toLowerCase()].join(' ');

  for (const rule of SUGGESTION_RULES) {
    if (rule.re.test(haystack)) return rule.mod;
  }
  return ' [2026]';
}

/** Trim at a word boundary, never inside an open bracket, and tidy the tail. */
function truncateAtWord(value, max) {
  let out = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (out.length <= max) return out;

  const cut = out.slice(0, max);
  // Do not leave an unmatched '[' at the end (e.g. a suggested "[2026" clipped).
  const openBracket = cut.lastIndexOf('[');
  const closeBracket = cut.lastIndexOf(']');
  if (openBracket > closeBracket) {
    const trimmed = cut.slice(0, openBracket).replace(/[\s,;:–—-]+$/, '');
    out = trimmed;
  } else {
    const lastSpace = cut.lastIndexOf(' ');
    out = lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut;
  }

  out = out.replace(/[\s,;:.–—-]+$/, '');
  // If trimming exposed an unmatched bracket, drop back to the previous bracket.
  if (out.lastIndexOf('[') > out.lastIndexOf(']')) {
    const bracket = out.lastIndexOf('[');
    out = out.slice(0, bracket).replace(/[\s,;:.–—-]+$/, '');
  }
  return out;
}

function splitBrand(base) {
  const match = BRAND_SUFFIX.exec(String(base ?? '').trim());
  if (!match) return { base: String(base ?? '').trim(), brand: '' };
  return { base: match[1].trim(), brand: match[2].trim() };
}

/**
 * Append a modifier without ever exceeding the SERP budget and without cutting
 * the modifier itself. Prefers keeping the brand when it fits, otherwise drops
 * the brand and trims the query to a word boundary.
 */
export function applyModifier(base, modifier) {
  const raw = String(base ?? '').trim();
  if (!raw) return String(modifier ?? '').trim();
  if (!modifier) return raw;

  const { base: query, brand } = splitBrand(raw);
  const modifierText = String(modifier).trim();
  const sep = brand ? ' | ' : '';

  const withBrand = `${query}${modifierText ? ` ${modifierText}` : ''}${sep}${brand}`;
  const withoutBrand = `${query}${modifierText ? ` ${modifierText}` : ''}`;

  const budget = brand ? MAX_WITH_BRAND : MAX_NO_BRAND;
  if (withBrand.length <= budget) return withBrand;
  if (withoutBrand.length <= budget) return withoutBrand;

  // The query is too long: trim it so the modifier fits, then re-add the brand
  // only if it still fits. Never truncate the modifier.
  const queryBudget = budget - (modifierText ? modifierText.length + 1 : 0) - (brand ? sep.length + brand.length : 0);
  const trimmedQuery = truncateAtWord(query, Math.max(10, queryBudget));
  const candidate = `${trimmedQuery}${modifierText ? ` ${modifierText}` : ''}${sep}${brand}`;
  if (candidate.length <= budget) return candidate;

  // Brand no longer fits; drop it and trim once more.
  const noBrandBudget = MAX_NO_BRAND - (modifierText ? modifierText.length + 1 : 0);
  const finalQuery = truncateAtWord(trimmedQuery, Math.max(10, noBrandBudget));
  return `${finalQuery}${modifierText ? ` ${modifierText}` : ''}`.trim();
}

export function buildSuggestion(article) {
  const current = String(article.metaTitle || article.title || '').trim();
  if (!current) return null;
  if (hasModifier(current)) return null;

  const modifier = suggestModifier(article);
  return {
    slug: article.slug,
    title: current,
    suggested: applyModifier(current, modifier),
    modifier,
    niche: article.contentType,
    publishedAt: article.publishedAt,
  };
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const json = args.has('--json');
  const fix = args.has('--fix');
  const strict = args.has('--strict');
  const outIndex = process.argv.indexOf('--out');
  const outPath = outIndex >= 0 ? process.argv[outIndex + 1] : null;

  const { items: articles } = await loadPublishedContent();
  const missing = articles
    .map(buildSuggestion)
    .filter(Boolean)
    .sort((a, b) => String(b.publishedAt ?? '').localeCompare(String(a.publishedAt ?? '')));

  const byModifier = new Map();
  for (const item of missing) {
    byModifier.set(item.modifier, (byModifier.get(item.modifier) ?? 0) + 1);
  }

  if (json) {
    const payload = {
      total: articles.length,
      missing: missing.length,
      byModifier: Object.fromEntries(byModifier),
      suggestions: missing,
    };
    const text = `${JSON.stringify(payload, null, 2)}\n`;
    if (outPath) {
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, text, 'utf-8');
      console.log(`Wrote CTR audit JSON to ${outPath}`);
    } else {
      process.stdout.write(text);
    }
  } else {
    console.log('\n📊 CTR Modifier Audit\n');
    console.log(`Total articles scanned: ${articles.length}`);
    console.log(`Missing CTR modifiers: ${missing.length}\n`);

    if (byModifier.size) {
      console.log('Suggested modifier mix:');
      for (const [modifier, count] of [...byModifier.entries()].sort((a, b) => b[1] - a[1])) {
        console.log(`  ${modifier.padEnd(18)} ${count}`);
      }
      console.log('');
    }

    if (!missing.length) {
      console.log('✅ All articles have CTR modifiers.');
      return;
    }

    for (const item of missing) {
      console.log(`  • ${item.slug}`);
      console.log(`    Current: ${item.title}`);
      console.log(`    Suggest: ${item.suggested}`);
      console.log(`    Modifier: ${item.modifier} | Niche: ${item.niche} | Published: ${item.publishedAt ?? 'unknown'}`);
      console.log('');
    }

    if (fix) {
      const outDir = path.join(projectRoot, 'reports');
      fs.mkdirSync(outDir, { recursive: true });
      const outPath = path.join(outDir, 'ctr-modifier-titles.json');
      fs.writeFileSync(
        outPath,
        `${JSON.stringify(
          {
            generatedAt: new Date().toISOString(),
            total: articles.length,
            missing: missing.length,
            suggestions: missing,
          },
          null,
          2,
        )}\n`,
        'utf-8',
      );
      console.log(`🔧 --fix: wrote ${missing.length} suggestions to ${outPath}`);
      console.log('   Apply them to metaTitle in content-snapshot.json or Convex after editorial review.');
    }
  }

  if (strict && missing.length > 0) process.exitCode = 1;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((error) => {
    console.error('❌ audit-ctr-modifiers failed:', error);
    process.exit(1);
  });
}