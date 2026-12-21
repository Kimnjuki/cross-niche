import rewrites from './seo-rewrites-2026-12-21.json';
import { publicArticleSlug, sourceArticleSlug } from '@/lib/articleSlugAliases';

type RewriteFile = {
  titles?: Record<string, string>;
  descriptions?: Record<string, string>;
  h1s?: Record<string, string>;
  inBrief?: Record<string, string[]>;
};

const data = rewrites as RewriteFile;

function lookup<T>(map: Record<string, T> | undefined, slug: string): T | undefined {
  if (!map) return undefined;
  return map[slug] ?? map[sourceArticleSlug(slug)] ?? map[publicArticleSlug(slug)];
}

export function articleDisplayH1(slug: string, fallback: string): string {
  return lookup(data.h1s, slug) || fallback;
}

export function articleDisplayTitle(slug: string, fallback: string): string {
  return lookup(data.titles, slug) || fallback;
}

export function articleDisplayDescription(slug: string, fallback: string): string {
  return lookup(data.descriptions, slug) || fallback;
}

export function articleInBrief(slug: string): string[] {
  return lookup(data.inBrief, slug) ?? [];
}
