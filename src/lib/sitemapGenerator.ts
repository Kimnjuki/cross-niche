/**
 * Dynamic Sitemap Generator
 * Generates XML sitemap for SEO optimization
 */

export interface SitemapUrl {
  loc: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

export interface Article {
  id: string;
  slug: string;
  publishedAt: string;
  updatedAt?: string;
}

/**
 * Generate XML sitemap string
 */
export function generateSitemapXML(urls: SitemapUrl[]): string {
  const urlEntries = urls.map(url => {
    const lastmod = url.lastmod ? `    <lastmod>${url.lastmod}</lastmod>\n` : '';
    const changefreq = url.changefreq ? `    <changefreq>${url.changefreq}</changefreq>\n` : '';
    const priority = url.priority !== undefined ? `    <priority>${url.priority}</priority>\n` : '';
    
    return `  <url>\n    <loc>${url.loc}</loc>\n${lastmod}${changefreq}${priority}  </url>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${urlEntries}
</urlset>`;
}

/**
 * All tool pages with SEO metadata for sitemap + cross-linking.
 * Central registry — update here when tools are added/removed.
 */
export const TOOL_PAGES = [
  { slug: '/tools/steam-scanner',           name: 'Steam Security Scanner',         priority: 0.8, changefreq: 'weekly' as const },
  { slug: '/tools/gaming-security-checkup', name: 'Gaming Security Checkup',        priority: 0.8, changefreq: 'weekly' as const },
  { slug: '/tools/scam-check',              name: 'Scam Check',                     priority: 0.8, changefreq: 'weekly' as const },
  { slug: '/tools/anti-cheat-matrix',       name: 'Anti-Cheat Compatibility Matrix', priority: 0.9, changefreq: 'daily' as const },
  { slug: '/readiness',                     name: 'Security Readiness Cards',       priority: 0.9, changefreq: 'daily' as const },
  { slug: '/tools/zero-trust-quiz',         name: 'Zero-Trust Readiness Quiz',      priority: 0.7, changefreq: 'monthly' as const },
] as const;

export type ToolPageSlug = typeof TOOL_PAGES[number]['slug'];

/** Generate sitemap entries for all tool pages */
export function getToolSitemapUrls(baseUrl: string = 'https://thegridnexus.com'): SitemapUrl[] {
  const today = new Date().toISOString().split('T')[0];
  return TOOL_PAGES.map((t) => ({
    loc: `${baseUrl}${t.slug}`,
    lastmod: today,
    changefreq: t.changefreq,
    priority: t.priority,
  }));
}

/**
 * Get base URLs for sitemap
 */
export function getBaseUrls(baseUrl: string = 'https://thegridnexus.com'): SitemapUrl[] {
  const today = new Date().toISOString().split('T')[0];
  
  return [
    { loc: `${baseUrl}/`,                 lastmod: today, changefreq: 'daily',   priority: 1.0 },
    { loc: `${baseUrl}/tech`,             lastmod: today, changefreq: 'daily',   priority: 0.9 },
    { loc: `${baseUrl}/security`,         lastmod: today, changefreq: 'daily',   priority: 0.9 },
    { loc: `${baseUrl}/gaming`,           lastmod: today, changefreq: 'daily',   priority: 0.9 },
    { loc: `${baseUrl}/news`,             lastmod: today, changefreq: 'daily',   priority: 0.9 },
    { loc: `${baseUrl}/blog`,             lastmod: today, changefreq: 'daily',   priority: 0.8 },
    { loc: `${baseUrl}/topics`,           lastmod: today, changefreq: 'daily',   priority: 0.9 },
    { loc: `${baseUrl}/guides`,           lastmod: today, changefreq: 'weekly',  priority: 0.7 },
    { loc: `${baseUrl}/tutorials`,        lastmod: today, changefreq: 'weekly',  priority: 0.7 },
    { loc: `${baseUrl}/reviews`,          lastmod: today, changefreq: 'weekly',  priority: 0.8 },
    { loc: `${baseUrl}/startups`,         lastmod: today, changefreq: 'daily',   priority: 0.7 },
    { loc: `${baseUrl}/tools`,            lastmod: today, changefreq: 'daily',   priority: 0.9 },
    { loc: `${baseUrl}/explore`,          lastmod: today, changefreq: 'daily',   priority: 0.85 },
    { loc: `${baseUrl}/recover`,          lastmod: today, changefreq: 'weekly',  priority: 0.9 },
    { loc: `${baseUrl}/games`,            lastmod: today, changefreq: 'weekly',  priority: 0.9 },
    { loc: `${baseUrl}/safety`,           lastmod: today, changefreq: 'weekly',  priority: 0.9 },
    { loc: `${baseUrl}/threats`,          lastmod: today, changefreq: 'daily',   priority: 0.85 },
    { loc: `${baseUrl}/about`,            lastmod: today, changefreq: 'monthly', priority: 0.5 },
    { loc: `${baseUrl}/contact`,          lastmod: today, changefreq: 'monthly', priority: 0.4 },
    { loc: `${baseUrl}/privacy`,          lastmod: today, changefreq: 'monthly', priority: 0.3 },
    { loc: `${baseUrl}/terms`,            lastmod: today, changefreq: 'monthly', priority: 0.3 },
    { loc: `${baseUrl}/editorial`,        lastmod: today, changefreq: 'monthly', priority: 0.4 },
    { loc: `${baseUrl}/disclosure`,       lastmod: today, changefreq: 'monthly', priority: 0.4 },
    { loc: `${baseUrl}/methodology`,      lastmod: today, changefreq: 'monthly', priority: 0.5 },
    { loc: `${baseUrl}/gaming/security`,  lastmod: today, changefreq: 'weekly',  priority: 0.85 },
  ];
}

/**
 * Convert articles to sitemap URLs
 * Single canonical pattern: /article/<slug> (P0-3). Niche-prefixed paths are
 * removed because they are duplicate-content sources; edge 301s point them to
 * /article/<slug>.
 */
export function articlesToSitemapUrls(articles: Article[], baseUrl: string = 'https://thegridnexus.com'): SitemapUrl[] {
  return articles.map(article => ({
    loc: `${baseUrl}/article/${article.slug ?? article.id ?? ''}`,
    lastmod: article.updatedAt 
      ? new Date(article.updatedAt).toISOString().split('T')[0]
      : new Date(article.publishedAt).toISOString().split('T')[0],
    changefreq: 'weekly' as const,
    priority: 0.7
  }));
}

/**
 * Generate complete sitemap with articles + tools
 */
export function generateCompleteSitemap(articles: Article[], baseUrl: string = 'https://thegridnexus.com'): string {
  const baseUrls = getBaseUrls(baseUrl);
  const toolUrls = getToolSitemapUrls(baseUrl);
  const articleUrls = articlesToSitemapUrls(articles, baseUrl);
  const allUrls = [...baseUrls, ...toolUrls, ...articleUrls];
  return generateSitemapXML(allUrls);
}
