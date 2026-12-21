import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useConvexDisabled } from '@/components/SafeConvexProvider';
import { articlesToContentItems, articleToContentItem } from '@/lib/contentMapper';
import { mockArticles } from '@/data/mockData';
import { contentCache } from './useContentCache';
import { publicArticleSlug, sourceArticleSlug } from '@/lib/articleSlugAliases';
import { selfHostedImageUrl, selfHostedImagesInText } from '@/lib/selfHostedImages';
import { articleDisplayDescription, articleDisplayTitle } from '@/data/article-seo-overrides';

// ContentItem type – compatible with Convex content query results
export interface ContentItem {
  id: string;
  title: string;
  metaTitle?: string;
  seoDescription?: string;
  slug: string;
  body: string | null;
  excerpt: string | null;
  summary: string | null;
  status: string;
  published_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  featured_image_url: string | null;
  read_time_minutes: number | null;
  is_featured: boolean | null;
  is_breaking: boolean | null;
  security_score: number | null;
  content_type: string | null;
  author_id: string | null;
  author_name?: string;
  feed_slug?: string;
  feed_name?: string;
  feed_id?: number | null;
  niches?: string[];
  tags?: string[];
  view_count?: number | null;
  canonical_url?: string | null;
  noindex?: boolean;
}

export type Niche = { idNum: number; name: string; colorCode?: string };
export type Feed = { _id: string; slug: string; name: string; isActive?: boolean; displayOrder?: number };

function toContentItem(row: Record<string, unknown> | null): ContentItem | null {
  if (!row || typeof row !== 'object') return null;
  // Convex content table uses camelCase (publishedAt, featuredImageUrl, contentType, isFeatured, isBreaking)
  const publishedAt = row.published_at ?? row.publishedAt;
  const publishedAtStr =
    publishedAt != null
      ? typeof publishedAt === 'number'
        ? new Date(publishedAt).toISOString()
        : String(publishedAt)
      : null;
  const createdAt = row.created_at ?? row._creationTime;
  const createdAtStr =
    createdAt != null
      ? typeof createdAt === 'number'
        ? new Date(createdAt).toISOString()
        : String(createdAt)
      : null;
  return {
    id: String(row.id ?? row._id ?? ''),
    title: String(row.title ?? ''),
    metaTitle: articleDisplayTitle(
      String(row.slug ?? ''),
      row.metaTitle != null ? String(row.metaTitle) : String(row.title ?? ''),
    ),
    seoDescription: articleDisplayDescription(
      String(row.slug ?? ''),
      row.seoDescription != null ? String(row.seoDescription) : '',
    ) || (row.seoDescription != null ? String(row.seoDescription) : undefined),
    slug: publicArticleSlug(String(row.slug ?? '')),
    body: row.body != null ? selfHostedImagesInText(String(row.body)) : null,
    excerpt:
      articleDisplayDescription(
        String(row.slug ?? ''),
        row.seoDescription != null
          ? String(row.seoDescription)
          : row.excerpt != null
            ? String(row.excerpt)
            : '',
      ) ||
      (row.seoDescription != null
        ? String(row.seoDescription)
        : row.excerpt != null
          ? String(row.excerpt)
          : null),
    summary: row.summary != null ? String(row.summary) : null,
    status: String(row.status ?? 'draft'),
    published_at: publishedAtStr,
    created_at: createdAtStr,
    updated_at: row.updated_at != null ? String(row.updated_at) : null,
    featured_image_url: (() => {
      const raw =
        row.featured_image_url != null ? String(row.featured_image_url) : row.featuredImageUrl != null ? String(row.featuredImageUrl) : null;
      if (!raw) return null;
      return selfHostedImageUrl(raw);
    })(),
    read_time_minutes:
      typeof row.read_time_minutes === 'number'
        ? row.read_time_minutes
        : typeof row.estimatedReadingTimeMinutes === 'number'
          ? row.estimatedReadingTimeMinutes
          : 5,
    is_featured: row.is_featured === true || row.isFeatured === true,
    is_breaking: row.is_breaking === true || row.isBreaking === true,
    security_score:
      typeof row.security_score === 'number' ? row.security_score : typeof row.securityScore === 'number' ? row.securityScore : null,
    content_type: row.content_type != null ? String(row.content_type) : row.contentType != null ? String(row.contentType) : 'article',
    author_id: row.authorId != null ? String(row.authorId) : row.author_id != null ? String(row.author_id) : null,
    author_name: row.author_name != null ? String(row.author_name) : (row as any).author != null ? String((row as any).author) : 'Anonymous',
    feed_slug: row.feed_slug != null ? String(row.feed_slug) : undefined,
    feed_name: row.feed_name != null ? String(row.feed_name) : undefined,
    feed_id: row.feed_id != null ? Number(row.feed_id) : null,
    niches: Array.isArray(row.niches) ? row.niches.map(String) : [],
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    view_count: typeof row.view_count === 'number' ? row.view_count : typeof row.viewCount === 'number' ? row.viewCount : 0,
    canonical_url: row.canonical_url != null ? String(row.canonical_url) : row.canonicalUrl != null ? String(row.canonicalUrl) : null,
    noindex: row.noindex === true,
  };
}

function toContentItems(rows: unknown[] | undefined): ContentItem[] {
  if (!Array.isArray(rows)) return [];
  return rows.map((r) => toContentItem(r as Record<string, unknown>)).filter((x): x is ContentItem => x != null);
}

// Fetch all published content from Convex (or mock when Convex not configured)
export function usePublishedContent(limit = 20) {
  const isDisabled = useConvexDisabled();
  const cacheKey = `published-content-${limit}`;
  const cachedData = contentCache.get<ContentItem[]>(cacheKey);
  const rows = useQuery(api.content.getPublishedContent, isDisabled ? 'skip' : { limit });

  if (cachedData && !isDisabled) {
    return { data: cachedData, isLoading: false };
  }

  // Slugless rows are bundled demo fixtures; drop them before the ContentItem
  // round trip (articleToContentItem would give them pseudo-slugs like "game-1").
  const data = isDisabled
    ? articlesToContentItems(mockArticles.filter((a) => !!a.slug).slice(0, limit))
    : toContentItems(Array.isArray(rows) ? rows : []);
  
  // Cache the result
  if (data && !isDisabled) {
    contentCache.set(cacheKey, data, 30000); // Cache for 30 seconds
  }
  
  return { data, isLoading: !isDisabled && rows === undefined };
}

/** Visible content for homepage: published + featured only, newest first (getVisibleContent). */
export function useVisibleContent(limit = 24) {
  const isDisabled = useConvexDisabled();
  const cacheKey = `visible-content-${limit}`;
  const cachedData = contentCache.get<ContentItem[]>(cacheKey);
  const rows = useQuery(api.content.getVisibleContent, isDisabled ? 'skip' : { limit });

  if (cachedData && !isDisabled) {
    return { data: cachedData, isLoading: false };
  }

  const data = isDisabled
    ? articlesToContentItems(mockArticles.filter((a) => a.isFeatured).slice(0, limit))
    : toContentItems(Array.isArray(rows) ? rows : []);
  
  // Cache the result
  if (data && !isDisabled) {
    contentCache.set(cacheKey, data, 30000);
  }
  
  return { data, isLoading: !isDisabled && rows === undefined };
}

// Fetch content by feed slug (or mock when Convex not configured)
export function useContentByFeed(feedSlug: string, limit = 20): { data: ContentItem[]; isLoading: boolean } {
  const isDisabled = useConvexDisabled();
  const cacheKey = `content-by-feed-${feedSlug}-${limit}`;
  const cachedData = contentCache.get<ContentItem[]>(cacheKey);
  const rows = useQuery(api.content.getContentByFeed, isDisabled ? 'skip' : { feedSlug, limit });

  if (cachedData && cachedData.length > 0 && !isDisabled) {
    return { data: cachedData, isLoading: false };
  }

  const feedNiche = feedSlug === 'secured' ? 'security' : feedSlug === 'play' ? 'gaming' : 'tech';
  // Only slugless rows are bundled demo fixtures (game-1, tech-1, …). They must
  // be dropped BEFORE articleToContentItem runs: that mapper synthesises
  // `slug: article.slug ?? article.id`, so demos would otherwise round-trip
  // back as pseudo-slugs ("game-1") and pass slug checks downstream — which is
  // how GTA VI demo cards reached the Related Intelligence grid on production
  // (Convex is disabled in the Docker build, so this branch IS the data source).
  const data: ContentItem[] = isDisabled
    ? articlesToContentItems(
        mockArticles.filter((a) => a.niche === feedNiche && !!a.slug).slice(0, limit),
      )
    : toContentItems(Array.isArray(rows) ? rows : []);

  if (data.length > 0 && !isDisabled) {
    contentCache.set(cacheKey, data, 30000);
  }

  return { data, isLoading: !isDisabled && rows === undefined };
}

// Fetch content by niche name (or mock when Convex not configured)
export function useContentByNiche(nicheName: string, limit = 20) {
  const isDisabled = useConvexDisabled();
  const cacheKey = `content-by-niche-${nicheName}-${limit}`;
  const cachedData = contentCache.get<ContentItem[]>(cacheKey);
  const rows = useQuery(api.content.getPublishedContent, isDisabled ? 'skip' : { limit: limit * 2 });

  if (cachedData && !isDisabled) {
    return { data: cachedData, isLoading: false };
  }

  const niche = nicheName.toLowerCase() === 'tech' ? 'tech' : nicheName.toLowerCase() === 'security' ? 'security' : 'gaming';
  const data = isDisabled
    ? articlesToContentItems(mockArticles.filter((a) => a.niche === niche).slice(0, limit))
    : toContentItems(
        (rows ?? []).filter((r: Record<string, unknown>) =>
          (Array.isArray(r.niches) ? r.niches : []).some((n: string) => String(n).toLowerCase() === nicheName.toLowerCase())
        ).slice(0, limit)
      );
  
  // Cache the result
  if (data && !isDisabled) {
    contentCache.set(cacheKey, data, 30000); // Cache for 30 seconds
  }
  
  return { data, isLoading: !isDisabled && rows === undefined };
}

/** Content by niche ID (1=Tech, 2=Security, 3=Gaming). Uses getContentByNiche. */
export function useContentByNicheId(nicheId: number, limit = 30) {
  const isDisabled = useConvexDisabled();
  const cacheKey = `content-by-niche-id-${nicheId}-${limit}`;
  const cachedData = contentCache.get<ContentItem[]>(cacheKey);
  const rows = useQuery(api.content.getContentByNiche, isDisabled ? 'skip' : { niche: nicheId === 2 ? 'security' : nicheId === 3 ? 'gaming' : 'tech', limit });

  if (cachedData && !isDisabled) {
    return { data: cachedData, isLoading: false };
  }

  const feedNiche = nicheId === 2 ? 'security' : nicheId === 3 ? 'gaming' : 'tech';
  const data = isDisabled
    ? articlesToContentItems(mockArticles.filter((a) => a.niche === feedNiche).slice(0, limit))
    : toContentItems(rows ?? []);
  
  // Cache the result
  if (data && !isDisabled) {
    contentCache.set(cacheKey, data, 30000);
  }
  
  return { data, isLoading: !isDisabled && rows === undefined };
}

/** Featured content for homepage: published + isFeatured, sorted by publishedAt desc (getFeaturedContent). */
export function useFeaturedContent(limit = 24) {
  const isDisabled = useConvexDisabled();
  const cacheKey = `featured-content-${limit}`;
  const cachedData = contentCache.get<ContentItem[]>(cacheKey);
  const rows = useQuery(api.content.getFeaturedContent, isDisabled ? 'skip' : { limit });

  if (cachedData && !isDisabled) {
    return { data: cachedData, isLoading: false };
  }

  const data = isDisabled
    ? articlesToContentItems(mockArticles.filter((a) => a.isFeatured).slice(0, limit))
    : toContentItems(rows ?? []);
  
  // Cache the result
  if (data && !isDisabled) {
    contentCache.set(cacheKey, data, 30000);
  }
  
  return { data, isLoading: !isDisabled && rows === undefined };
}

/** Latest N published articles regardless of featured (getLatestContent). */
export function useLatestContent(limit = 10) {
  const isDisabled = useConvexDisabled();
  const cacheKey = `latest-content-${limit}`;
  const cachedData = contentCache.get<ContentItem[]>(cacheKey);
  const rows = useQuery(api.content.getLatestContent, isDisabled ? 'skip' : { limit });

  if (cachedData && !isDisabled) {
    return { data: cachedData, isLoading: false };
  }

  const data = isDisabled
    ? articlesToContentItems(mockArticles.slice(0, limit))
    : toContentItems(rows ?? []);
  
  // Cache the result
  if (data && !isDisabled) {
    contentCache.set(cacheKey, data, 30000); // Cache for 30 seconds
  }
  
  return { data, isLoading: !isDisabled && rows === undefined };
}

/** All published content for archive/explore (getAllPublishedContent). */
export function useAllPublishedContent(limit = 30) {
  const isDisabled = useConvexDisabled();
  const result = useQuery(api.content.listAll, isDisabled ? 'skip' : {});
  const data = isDisabled
    ? articlesToContentItems(mockArticles.slice(0, limit))
    : toContentItems(result?.slice(0, limit) ?? []);
  return {
    data,
    isLoading: !isDisabled && result === undefined,
  };
}

// Fetch single content by slug or id (Convex uses slug; URL param may be id or slug)
// Always fall back to mock when Convex returns null so full-view article always can show.
export function useContentBySlug(slugOrId: string, options?: { enabled?: boolean }) {
  const isDisabled = useConvexDisabled();
  const enabled = (options?.enabled !== undefined ? options.enabled : !!slugOrId) && slugOrId.length > 0;
  // Hooks must always be called (React Rules of Hooks) — but we wrap in skip
  // so Convex doesn't actually hang for mock-backed articles.
  const lookupSlug = sourceArticleSlug(slugOrId);
  const row = useQuery(api.content.getContentBySlug, isDisabled || !enabled ? 'skip' : { slug: lookupSlug });
  const bySlugOrId = mockArticles.find((a) => (a.slug ?? a.id) === slugOrId || (a.slug ?? a.id) === lookupSlug);
  const fromMock = bySlugOrId ? articleToContentItem(bySlugOrId) : null;
  // Prefer mock when available — don't wait for Convex to hang
  // (return value mirrors what a resolved hook shape would give)
  if (fromMock) {
    return { data: fromMock, isLoading: false };
  }
  const fromConvex = row != null ? toContentItem(row as Record<string, unknown>) : null;
  const data: ContentItem | null = fromConvex ?? null;
  const isLoading = !isDisabled && enabled && row === undefined;
  return { data, isLoading };
}

// Mock niches when Convex not configured
const MOCK_NICHES: Niche[] = [
  { idNum: 1, name: 'Tech' },
  { idNum: 2, name: 'Security' },
  { idNum: 3, name: 'Gaming' },
];

// Fetch all niches from Convex (or mock when Convex not configured)
export function useNiches() {
  const isDisabled = useConvexDisabled();
  const rows = useQuery(api.content.listNiches, isDisabled ? 'skip' : {});
  const data = isDisabled ? MOCK_NICHES : (rows ?? []) as Niche[];
  return { data, isLoading: !isDisabled && rows === undefined };
}

// Mock feeds when Convex not configured
const MOCK_FEEDS: Feed[] = [
  { _id: 'innovate', slug: 'innovate', name: 'Tech' },
  { _id: 'secured', slug: 'secured', name: 'Security' },
  { _id: 'play', slug: 'play', name: 'Gaming' },
];

// Fetch all active feeds from Convex (or mock when Convex not configured)
export function useFeeds() {
  const isDisabled = useConvexDisabled();
  const rows = useQuery(api.content.listFeeds, isDisabled ? 'skip' : {});
  const data = isDisabled ? MOCK_FEEDS : (rows ?? []) as Feed[];
  return { data, isLoading: !isDisabled && rows === undefined };
}

// Fetch trending content from Convex (or mock when Convex not configured)
export function useTrendingContent(limit = 6) {
  const isDisabled = useConvexDisabled();
  const rows = useQuery(api.content.getTrendingContent, isDisabled ? 'skip' : { limit });
  const data = isDisabled
    ? articlesToContentItems(mockArticles.slice(0, limit))
    : toContentItems(rows ?? undefined);
  return { data, isLoading: !isDisabled && rows === undefined };
}

/** Related content by shared tags (Internal Linking Bridge for orphan page fix).
 * contentId must be a Convex content document ID (from contentData.id when loaded from Convex), not a URL slug. */
function isConvexContentId(id: string | null | undefined): id is string {
  return typeof id === 'string' && id.length >= 20 && !/\s/.test(id);
}

export function useRelatedContent(contentId: string | null | undefined, limit = 6) {
  const isDisabled = useConvexDisabled();
  const skip = isDisabled || !isConvexContentId(contentId);
  const rows = useQuery(api.content.getRelated, skip ? 'skip' : { contentId: contentId as any, limit });
  const data = toContentItems(rows ?? []);
  return { data, isLoading: !isDisabled && !skip && rows === undefined };
}

/** Production hostname: hide all debug/diagnostics UI (AdSense + technical sanitization). */
function isProductionHost(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hostname === 'thegridnexus.com';
}

/** Diagnostics: published count and connection (for debugging why Convex articles don't show).
 * On production (thegridnexus.com), returns null diagnostics so no "Content debug" / "Demo mode" UI is shown. */
export function useContentDiagnostics() {
  const isDisabled = useConvexDisabled();
  const diagnostics = useQuery(api.content.diagnostics, isDisabled ? 'skip' : {});
  const hideForProduction = isProductionHost();
  return {
    isConvexDisabled: isDisabled,
    diagnostics: hideForProduction || isDisabled ? null : diagnostics ?? null,
    isLoading: !hideForProduction && !isDisabled && diagnostics === undefined,
  };
}
