import { useParams, Link } from 'react-router-dom';
import { useMemo, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { mockArticles } from '@/data/mockData';
import { findMockArticleBySlug, filterMockByNiche } from '@/lib/findMockArticle';
import { useContentBySlug, useContentByFeed, usePublishedContent, useRelatedContent } from '@/hooks/useContent';
import type { ContentItem } from '@/hooks/useContent';
import { mapContentToArticle, mapContentToArticles } from '@/lib/contentMapper';
import { articleDisplayH1, articleInBrief } from '@/data/article-seo-overrides';
import { NexusScrollBridge } from '@/components/nexus/NexusScrollBridge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CommentSection } from '@/components/comments/CommentSection';
import { ArticleCard } from '@/components/articles/ArticleCard';
import { ArticleSkeleton } from '@/components/articles/ArticleSkeleton';
import {
  ArrowLeft,
  Clock,
  Bookmark,
  Shield,
  AlertTriangle,
  Star,
  Play,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useReadingTracker, useUserBehavior } from '@/hooks/useUserBehavior';
import { AITools } from '@/components/ai/AITools';
import { EnhancedShareBar } from '@/components/sharing/EnhancedShareBar';
import { SEOHead } from '@/components/seo/SEOHead';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { FAQSection } from '@/components/seo/FAQSection';
import { FAQSchema } from '@/components/seo/FAQSchema';
import { QuickAnswer } from '@/components/seo/QuickAnswer';
import { TableOfContents } from '@/components/seo/TableOfContents';
import { TLDREndBlock } from '@/components/seo/TLDREndBlock';
import { RelatedArticles } from '@/components/RelatedArticles';
import { NextArticle } from '@/components/gaming/NextArticle';
import { LazyImage } from '@/components/ui/lazy-image';
import { AdPlacement } from '@/components/ads/AdPlacement';
import { AdsterraNative } from '@/components/ads/AdsterraNative';
import { authorProfiles, getAuthorProfile } from '@/data/authorData';
import { generatePersonSchema } from '@/lib/schemaMarkup';
import { AuthorCredentialCard } from '@/components/seo/AuthorCredentialCard';
import { cn, authorSlug } from '@/lib/utils';
import {
  trackArticleView,
  trackArticleReadTime,
  trackSocialShare,
  trackRelatedArticleClick,
} from '@/lib/analytics/ga4';
import { getPlaceholderByNiche, secureImageUrl } from '@/lib/placeholderImages';
import { prepareArticleContent } from '@/lib/markdownToHtml';
import { extractFaqsFromHtml } from '@/lib/articleFaqs';
import { formatSecurityScore } from '@/lib/securityScore';
import { getRelatedClusterContent } from '@/lib/seo/topicClusters';
import type { Article as ArticleType } from '@/types';

const nicheStyles = {
  tech: { badge: 'bg-tech/10 text-tech border-tech/20', color: 'text-tech' },
  security: { badge: 'bg-security/10 text-security border-security/20', color: 'text-security' },
  gaming: { badge: 'bg-gaming/10 text-gaming border-gaming/20', color: 'text-gaming' },
};

const nicheLabels = { tech: 'Innovate', security: 'Secured', gaming: 'Play' };
const nicheRoutes = { tech: '/tech', security: '/security', gaming: '/gaming' };

// Safe article ID helper
const getArticleId = (a: ArticleType | null | undefined): string =>
  (a as ArticleType & { _id?: string })?._id ?? a?.id ?? a?.slug ?? '';

const PLACEHOLDER_TITLE_PATTERNS = [
  /^Sec\s+\d+(\s*\|.*)?$/i,
  /^Tech\s+\d+(\s*\|.*)?$/i,
  /^Game\s+\d+(\s*\|.*)?$/i,
  /^Rivacy(\s*\|.*)?$/i,
];

function isPlaceholderTitle(title: string | undefined): boolean {
  if (!title) return false;
  return PLACEHOLDER_TITLE_PATTERNS.some((pattern) => pattern.test(title.trim()));
}

export default function Article() {
  const params = useParams<{ slug?: string; id?: string }>();
  const rawSlugOrId = (params.slug ?? params.id ?? '').trim();
  // Guard against literal "undefined"/"null" path segments from bad template links
  // (historically produced /tech/undefined in GSC as noindex 404 shells).
  const slugOrId =
    !rawSlugOrId || rawSlugOrId === 'undefined' || rawSlugOrId === 'null'
      ? ''
      : rawSlugOrId;

  // All hooks must run unconditionally (no early return before hooks — fixes React #300)
  const { data: contentData, isLoading } = useContentBySlug(slugOrId, { enabled: slugOrId.length > 0 });
  const feedSlug = contentData?.feed_slug ?? '';
  const { data: relatedContent } = useContentByFeed(feedSlug, 4);
  const { data: publishedForCross } = usePublishedContent(30);
  const convexContentId = contentData?.id ?? null;
  const { data: relatedByTags } = useRelatedContent(convexContentId, 6);
  const { user, toggleBookmark } = useAuth();

  // 2. MEMOIZED ARTICLE MAPPING
  const article: ArticleType | null = useMemo(() => {
    if (contentData) {
      return mapContentToArticle(contentData) ?? null;
    }
    if (!slugOrId) return null;
    return findMockArticleBySlug(mockArticles, slugOrId) ?? null;
  }, [contentData, slugOrId]);

  // 3. SAFE ARTICLE ID (compute before using in hooks/memos)
  const articleId = getArticleId(article);
  const hasArticle = !!article && !!articleId;

  // 4. RELATED ARTICLES (feed-based fallback)
  const relatedArticles = useMemo(() => {
    if (!article) return [];
    const convexArticles = relatedContent ? mapContentToArticles(relatedContent as ContentItem[]) : [];
    // Demo articles are a last resort only. Mixing them into a live article page
    // recommended GTA VI previews with invented "85/5" scores to readers of a
    // security guide, and those mock rows also polluted the tag-based block.
    const mockFallback =
      convexArticles.length === 0 ? filterMockByNiche(mockArticles, article?.niche ?? '') : [];
    const combined: ArticleType[] = [...convexArticles, ...mockFallback];
    const seen = new Set<string>();
    return combined
      .filter((a): a is ArticleType => {
        if (!a) return false;
        // Rows without a slug are bundled demo fixtures (game-1, tech-1, …).
        // In production Convex is disabled, so this fallback IS the data source:
        // surfacing them rendered "GTA VI …" demo cards and pseudo-id links that
        // resolve to nothing on a live article page. Real rows always carry a slug.
        if (!a.slug) return false;
        const id = getArticleId(a);
        if (!id || id === articleId || seen.has(id)) return false;
        seen.add(id);
        return true;
      })
      .slice(0, 6);
  }, [relatedContent, article, articleId]);

  // 4b. RELATED INTELLIGENCE (tag-based from Convex, fixes orphan pages)
  const relatedIntelligence = useMemo(() => {
    const byTags = relatedByTags ? mapContentToArticles(relatedByTags) : [];
    const seen = new Set<string>();
    const fromTags = byTags.filter((a) => {
      if (!a) return false;
      const id = getArticleId(a);
      if (!id || id === articleId || seen.has(id)) return false;
      seen.add(id);
      return true;
    });
    if (fromTags.length >= 3) return fromTags.slice(0, 6);
    for (const a of relatedArticles) {
      const id = getArticleId(a);
      if (id && !seen.has(id)) {
        seen.add(id);
        fromTags.push(a);
        if (fromTags.length >= 6) break;
      }
    }
    return fromTags;
  }, [relatedByTags, relatedArticles, articleId]);

  // 5. CROSS SECTION ARTICLE (for cross-niche internal linking / SEO)
  const crossSectionArticle = useMemo(() => {
    if (!article || !articleId) return null;
    
    // Get Convex articles if available
    const convexArticles = publishedForCross ? mapContentToArticles(publishedForCross as ContentItem[]) : [];
    
    // Only fall back to the bundled demo set when Convex returned nothing.
    const combined = convexArticles.length > 0 ? convexArticles : mockArticles;
    // Slugless rows are bundled demo fixtures (game-1, tech-1, …). Drop them
    // from the final selection regardless of branch: with Convex disabled —
    // which is how production ships — usePublishedContent maps mockArticles
    // INTO convexArticles, so guarding only the fallback branch is not enough.
    //
    // Find an article from a DIFFERENT niche (cross-section linking)
    const other = combined.find(
      (a) =>
        a && a.slug && getArticleId(a) && a.niche !== article.niche && getArticleId(a) !== articleId
    );
    return other && getArticleId(other) ? other : null;
  }, [article, articleId, publishedForCross]);

  // 5b. FAQS
  // The published bodies already render their own "Frequently Asked Questions"
  // section, so the visible FAQ block is only added when the CMS supplies
  // structured FAQs. Otherwise the pairs are parsed from the body for FAQPage
  // schema only — never replaced by the boilerplate fallback questions.
  const faqs = useMemo(() => {
    if (!article) return [];
    if (article.faqs && article.faqs.length > 0) return article.faqs;
    return extractFaqsFromHtml(article.content);
  }, [article]);

  // 6. BEHAVIOR TRACKING HOOKS (must always be called, unconditionally)
  const { trackArticleBookmark, trackArticleShare } = useUserBehavior(user?.id ?? 'demo-user');

  // 6b. GA4 article tracking (when article is loaded)
  useEffect(() => {
    if (!hasArticle || !article) return;
    trackArticleView(articleId, article.title ?? 'Untitled', article.niche);
    trackArticleReadTime(articleId, article.readTime ?? 5);
  }, [articleId, hasArticle]);

  // 7. READING TRACKER (only track if article exists and has id)
  useReadingTracker(hasArticle ? article : undefined, user?.id ?? 'demo-user');

  // 8. LOADING STATE - AFTER ALL HOOKS
  if (isLoading) {
    return <ArticleSkeleton />;
  }

  // 8b. PLACEHOLDER / TEST CONTENT GUARD
  if (hasArticle && isPlaceholderTitle(article.title)) {
    return (
      <Layout>
        <SEOHead
          title="Page Not Found | The Grid Nexus"
          description="The page you're looking for doesn't exist."
          noindex={true}
        />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="font-display font-bold text-4xl mb-4">Page Not Found</h1>
          <p className="text-muted-foreground mb-8">The page you're looking for doesn't exist.</p>
          <Button asChild>
            <Link to="/">Go Home</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  // 9. NOT FOUND STATE - AFTER ALL HOOKS
  if (!hasArticle) {
    return (
      <Layout>
        <SEOHead
          title="Article Not Found | The Grid Nexus"
          description="The article you're looking for doesn't exist."
          noindex={true}
        />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="font-display font-bold text-4xl mb-4">Article Not Found</h1>
          <p className="text-muted-foreground mb-8">The article you're looking for doesn't exist.</p>
          <Button asChild>
            <Link to="/">Go Home</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  // 11. SAFE DERIVED VALUES (article is guaranteed to exist here)
  const safeNiche: 'tech' | 'security' | 'gaming' =
    article.niche === 'tech' || article.niche === 'security' || article.niche === 'gaming'
      ? article.niche
      : 'tech';
  const styles = nicheStyles[safeNiche];
  const tags = Array.isArray(article.tags) ? article.tags : [];
  const isBookmarked = user?.bookmarks?.includes(articleId);
  const securityScoreLabel = formatSecurityScore(article.securityScore);

  // 12. RENDER (article is guaranteed to exist and have an ID)
  return (
    <Layout>
      {/* Build author schema from article author */}
      {(() => {
        const authName = article.author ?? 'The Grid Nexus Editorial Team';
        const authSlug = authorSlug(authName);
        const authInfo = authorProfiles[authSlug];
        const authorSchema = authInfo ? {
          name: authName,
          jobTitle: authInfo.jobTitle,
          description: authInfo.bio,
          imageUrl: authInfo.imageUrl,
          sameAs: authInfo.sameAs,
          expertise: authInfo.expertise?.length ? authInfo.expertise : undefined,
        } : {
          name: authName,
          jobTitle: 'Contributor',
        };
        return <script
          type="application/ld+json"
          id="author-schema"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [generatePersonSchema(authorSchema)],
            }),
          }}
        />;
      })()}

      <SEOHead
        title={undefined}
        description={undefined}
        keywords={tags}
        image={article.imageUrl ?? getPlaceholderByNiche(article.niche, article.slug ?? article.id)}
        url={`${window.location.origin}/article/${article.slug ?? articleId}`}
        type="article"
        article={{ ...article, impactLevel: article.impactLevel ?? 'low', isBreaking: article.isBreaking ?? false }}
        publishedTime={article.publishedAt}
        author={article.author ?? 'The Grid Nexus Editorial Team'}
        section={safeNiche}
        tags={tags}
        autoGenerate={true}
        canonicalUrl={article.canonicalUrl || undefined}
        noindex={article.noindex === true}
        reviews={article.reviews}
      />

      <article className="container mx-auto px-4 py-8 bg-background text-foreground">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: nicheLabels[safeNiche], href: nicheRoutes[safeNiche] },
            { label: article.title ?? 'Untitled', href: window.location.pathname },
          ]}
        />

        <Link
          to={nicheRoutes[safeNiche]}
          className={cn('inline-flex items-center gap-2 mb-6 hover:opacity-80 transition-opacity', styles.color)}
          aria-label={`View more ${nicheLabels[safeNiche]} articles`}
        >
          <ArrowLeft className="h-4 w-4" />
          View more {nicheLabels[safeNiche]} articles
        </Link>

        <header className="max-w-4xl mb-8">
          <h1 className="font-display font-bold text-4xl md:text-5xl mb-4 text-foreground">
            {articleDisplayH1(article.slug ?? '', article.title || 'Untitled Article')}
          </h1>
          <div className="flex flex-wrap gap-2 mb-4">
            <Badge className={styles.badge}>{nicheLabels[safeNiche]}</Badge>
            {article.isSponsored && <Badge variant="topic">Sponsored</Badge>}
            {article.impactLevel && (
              <Badge variant={article.impactLevel === 'high' ? 'breaking' : 'topic'} className="gap-1">
                <AlertTriangle className="h-3 w-3" />
                {article.impactLevel.toUpperCase()} IMPACT
              </Badge>
            )}
            {securityScoreLabel !== null && (
              <Badge className="bg-gaming/10 text-gaming border-gaming/20 gap-1">
                <Shield className="h-3 w-3" />
                Security Score: {securityScoreLabel}
              </Badge>
            )}
          </div>

          {/* h1 removed — already rendered above (was causing duplicate H1 crawl error) */}

          <p className="text-xl text-muted-foreground mb-6">
            {article.excerpt ?? ''}
          </p>

          <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
            <Link
              to={`/author/${authorSlug(article.author ?? '')}`}
              className="font-medium text-foreground hover:underline"
            >
              {article.author ?? 'Anonymous'}
            </Link>
            <span>
              {article.publishedAt
                ? new Date(article.publishedAt).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : '—'}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {article.readTime ?? 5} min read
            </span>
          </div>
        </header>

        <AuthorCredentialCard
          profile={getAuthorProfile(article.author ?? '')}
          className="max-w-4xl mx-auto"
        />

        {articleInBrief(article.slug ?? '').length > 0 && (
          <section className="max-w-4xl mb-8 rounded-lg border border-white/10 p-4" aria-labelledby="in-brief">
            <h2 id="in-brief" className="font-display text-xl font-semibold mb-2">In brief</h2>
            <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
              {articleInBrief(article.slug ?? '').map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        <div className="max-w-4xl mb-8">
          <LazyImage
            src={secureImageUrl(article.imageUrl, getPlaceholderByNiche(article.niche, article.slug ?? article.id))}
            alt={article.title ?? 'Article'}
            fallbackSrc={getPlaceholderByNiche(article.niche, article.slug ?? article.id)}
            className="w-full aspect-video rounded-xl"
            priority
          />
        </div>

        <div className="max-w-4xl mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <EnhancedShareBar article={article} variant="inline" />
            </div>

            <div className="flex justify-end">
              {user && (
                <Button
                  variant={isBookmarked ? 'primary' : 'secondary'}
                  size="lg"
                  onClick={toggleBookmark.bind(null, articleId)}
                  className="gap-2 w-full lg:w-auto"
                >
                  <Bookmark className={cn('h-5 w-5', isBookmarked && 'fill-current')} />
                  {isBookmarked ? 'Saved' : 'Save Article'}
                </Button>
              )}
            </div>
          </div>
        </div>

        <EnhancedShareBar article={article} variant="floating" />

        <NexusScrollBridge
          currentNiche={safeNiche}
          crossSectionArticle={crossSectionArticle}
          className="max-w-4xl"
        >
          <div className="mb-12">
            {/* Quick Answer — structured for AI Overviews & Featured Snippets */}
            <QuickAnswer
              question={`What is ${article.title ?? 'this article about'}?`}
              answer={article.excerpt || `Expert analysis and coverage of ${article.title ?? 'this topic'} from The Grid Nexus.`}
              keyPoints={tags.length > 0 ? tags.slice(0, 5).map(t => `Coverage includes: ${t}`) : undefined}
            />

            {/* Table of Contents — signals topic depth to Google */}
            <TableOfContents content={article.content} />

            <div className="prose prose-lg max-w-none dark:prose-invert" data-article-content>
              <div
                className="text-lg leading-relaxed text-foreground article-content"
                dangerouslySetInnerHTML={{
                  __html: prepareArticleContent(article.content) || prepareArticleContent(article.excerpt) || '<p class="text-muted-foreground">No content available for this article.</p>',
                }}
              />
            </div>

            <AdPlacement 
              position="in-article" 
              contentLength={article.content ? article.content.split(/\s+/).length : 0}
              hasSubstantialContent={!!article.content && article.content.length > 500}
            />

            {/* Adsterra Native #1 — mid-article, right after body/AdSense.
                Highest-earning article slot: reader is engaged, dwell peak. */}
            <div className="my-8">
              <AdsterraNative slot="inArticle" label="Sponsored — article mid-content" />
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-8">
                {tags.map((tag) => (
                  <Badge key={tag} variant="topic">{tag}</Badge>
                ))}
              </div>
            )}
          </div>

          <div className="mb-12">
            <TLDREndBlock
              content={article.content || article.excerpt || ''}
              articleTitle={article.title}
            />
          </div>

          <div className="mb-12">
            <AITools
              articleContent={article.content ?? article.excerpt ?? ''}
              articleTitle={article.title ?? 'Article'}
            />
          </div>

          {(article.reviews?.length ?? 0) > 0 && (
            <div className="mb-12">
              <h2 className="font-display font-bold text-2xl mb-4">
                Expert Reviews
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(article.reviews ?? []).map((review) => (
                  <Card key={review.id} className="border border-border">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{review.product}</CardTitle>
                        <div className="flex items-center gap-1 text-sm">
                          <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                          <span className="font-semibold">{review.rating}</span>
                        </div>
                      </div>
                      <CardDescription className="text-sm">
                        {review.summary}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        Pros: {(review.pros ?? []).join(', ') || '—'}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Cons: {(review.cons ?? []).join(', ') || '—'}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {(article.videos?.length ?? 0) > 0 && (
            <div className="mb-12">
              <h2 className="font-display font-bold text-2xl mb-4">
                Related Videos
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(article.videos ?? []).map((video) => (
                  <Card key={video.id} className="border border-border">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                          <Play className="h-5 w-5 text-foreground" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{video.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {video.duration ? `${video.duration}` : 'Video'}
                          </p>
                        </div>
                      </div>
                      {video.url && (
                        <a
                          href={video.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm text-primary mt-3 inline-block hover:underline"
                        >
                          Watch video
                        </a>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <div className="mb-16">
            <CommentSection articleId={articleId} />
          </div>

          {/* Adsterra Native #2 — end-of-article, before Topic Cluster /
              Related Intelligence. Second-best article slot: intent handoff. */}
          <div className="mb-12">
            <AdsterraNative slot="endOfArticle" label="Sponsored — end of article" />
          </div>

          {/* Topic Cluster Links - Hub-and-Spoke Internal Linking */}
          {(() => {
            const cluster = getRelatedClusterContent(
              article.tags || [],
              safeNiche
            );
            if (cluster) {
              return (
                <section className="border-t border-border pt-12 mb-12" aria-label="Topic Cluster">
                  <h2 className="font-display font-bold text-2xl mb-4">
                    Explore {cluster.hub.title}
                  </h2>
                  <p className="text-muted-foreground mb-6">
                    Dive deeper into this topic with our comprehensive coverage:
                  </p>
                  <div className="bg-muted/30 rounded-lg p-6 mb-6">
                    <h3 className="font-semibold text-lg mb-4">
                      <Link to={cluster.hub.url} className="text-primary hover:underline">
                        {cluster.hub.title} →
                      </Link>
                    </h3>
                    <p className="text-muted-foreground mb-4">{cluster.hub.description}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {cluster.spokes.map((spoke, idx) => (
                        <Link
                          key={idx}
                          to={spoke.url}
                          className="text-sm text-primary hover:underline flex items-center gap-2"
                        >
                          <span>•</span>
                          <span>{spoke.title}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </section>
              );
            }
            return null;
          })()}

          {relatedIntelligence.length > 0 && (
            <section className="border-t border-border pt-12" aria-label="Related Intelligence">
              <h2 className="font-display font-bold text-2xl mb-4">
                Related Intelligence
              </h2>
              <p className="text-muted-foreground mb-8">
                Discover connected player-security coverage — grades, threats, recovery, and guides that help you act next.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {relatedIntelligence
                  .filter((r): r is ArticleType => r != null && !!getArticleId(r))
                  .map((related) => (
                    <ArticleCard
                      key={getArticleId(related) || related.title}
                      article={related}
                      onArticleClick={() =>
                        trackRelatedArticleClick(
                          articleId,
                          getArticleId(related),
                          related.title ?? undefined
                        )
                      }
                    />
                  ))}
              </div>
              <div className="text-center">
                <Link
                  to={nicheRoutes[safeNiche]}
                  className="text-primary hover:underline font-medium"
                  aria-label={`View all ${nicheLabels[safeNiche]} articles`}
                >
                  View all {nicheLabels[safeNiche]} articles →
                </Link>
              </div>
            </section>
          )}
        </NexusScrollBridge>

        <NextArticle
          currentSlug={article.slug || articleId}
          niche={safeNiche}
          articles={relatedIntelligence}
        />

        {/*
          The article body already ships its own "Frequently Asked Questions"
          section. A visible FAQ block is therefore only rendered when the CMS
          supplies structured FAQs; otherwise the parsed pairs are emitted as
          FAQPage structured data only. The old behaviour appended three
          auto-generated questions ("How does this relate to gaming?") and the
          page ended up repeating the phrase several times.
        */}
        {faqs.length > 0 &&
          (article.faqs && article.faqs.length > 0 ? (
            <FAQSection faqs={faqs} title="Frequently Asked Questions" />
          ) : (
            <FAQSchema faqs={faqs} />
          ))}

        <RelatedArticles
          currentSlug={article.slug || articleId}
          category={safeNiche}
        />
      </article>
    </Layout>
  );
}
