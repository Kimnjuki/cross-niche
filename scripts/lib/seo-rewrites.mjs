import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { publicArticleSlug, sourceArticleSlug } from './article-slug-aliases.mjs';

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../src/data/seo-rewrites-2026-12-21.json');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));

function lookup(map, slug) {
  if (!map || !slug) return undefined;
  return map[slug] || map[sourceArticleSlug(slug)] || map[publicArticleSlug(slug)];
}

export function rewriteTitle(slug) {
  return lookup(data.titles, slug);
}

export function rewriteDescription(slug) {
  return lookup(data.descriptions, slug);
}

export function rewriteH1(slug, fallback) {
  return lookup(data.h1s, slug) || fallback;
}

export function rewriteInBrief(slug) {
  return lookup(data.inBrief, slug) || [];
}
