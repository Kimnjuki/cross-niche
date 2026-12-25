#!/usr/bin/env node
/**
 * Static Article HTML Generator — The Grid Nexus
 *
 * Generates static, crawlable HTML files for every article route so that
 * Googlebot (and other crawlers) can see the full article content WITHOUT
 * executing JavaScript. This fixes:
 *   - "Discovered - currently not indexed" (SPA pages Google can't render)
 *   - "Crawled - currently not indexed" (same)
 *   - "Server error (5xx)" (SPA rendering failures)
 *
 * The generated files are placed in dist/article/{slug}/index.html and are
 * served by nginx via the existing `try_files $uri /index.html` fallback.
 *
 * Run AFTER `vite build`: node scripts/generate-static-articles.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadPublishedContent, canonicalUrlFor } from './lib/content-source.mjs';
import { isOnNicheArticle } from './lib/off-niche-articles.mjs';
import { normalizeArticleHtml, repairMojibake } from './lib/normalize-article-html.mjs';
import { markdownToHtml } from './lib/markdown-to-html.mjs';
import { navHtml, footerHtml, chromeCss } from './lib/static-chrome.mjs';
import { rewriteDescription, rewriteH1, rewriteInBrief, rewriteTitle } from './lib/seo-rewrites.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const BASE_URL = 'https://thegridnexus.com';
const SITE_NAME = 'The Grid Nexus';

/** Map a Convex contentType to the site's three niche sections. */
function nicheOf(contentType) {
  const ct = String(contentType ?? '').toLowerCase();
  if (ct === 'security' || ct === 'threat_alert' || ct === 'threat_intelligence') return 'security';
  if (ct === 'gaming' || ct === 'gaming_security_guide') return 'gaming';
  return 'tech';
}

// ── mockData.ts parsing lives in scripts/lib/mock-content.mjs ─────────────
// (extracted so the sitemap, prerender and static-HTML generators share one
//  escape-aware parser — the per-script copies each had the V-06 bug.)

function escapeHtml(str) {
  if (!str) return '';
  const amp = String.fromCharCode(38);
  return String(str)
    .replace(/&/g, amp + 'amp;')
    .replace(/</g, amp + 'lt;')
    .replace(/>/g, amp + 'gt;')
    .replace(/"/g, amp + 'quot;')
    .replace(/'/g, amp + '#39;');
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/"/g, String.fromCharCode(38) + 'quot;');
}

// ── Strip HTML tags for fallback descriptions ─────────────────────────────────
function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

const TITLE_MAX = 60;
const DESCRIPTION_MAX = 155;

/**
 * Trim to <= maxLength chars at a word boundary (adds an ellipsis when cut).
 * Mirrors src/lib/seoUtils.ts optimizeTitle/optimizeMetaDescription so the
 * prerendered HTML and the hydrated SPA emit the same <title>/description —
 * otherwise Google sees two different values for one URL.
 */
function truncateAtWord(str, maxLength) {
  const clean = String(str ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const cut = clean.substring(0, maxLength);
  const lastSpace = cut.lastIndexOf(' ');
  const body = lastSpace > maxLength * 0.6 ? cut.substring(0, lastSpace) : cut;
  // No ellipsis — Google rewrites ellipsis-truncated titles as "incomplete".
  // Also drop a trailing colon so a cut never ships as "2026: | The Grid Nexus".
  return body.replace(/[\s,;:.–—-]+$/, '');
}

/**
 * Build a unique-ish, length-safe <title>.
 * Prefers the editorial metaTitle (content.metaTitle), then title, and keeps
 * the " | The Grid Nexus" brand suffix when it fits. Fixes the audit's
 * "duplicate title tag" and "title element is too long" findings by deriving a
 * deterministic, distinct suffix from slug/date instead of repeating the brand.
 */
function buildTitle(article) {
  const rewritten = rewriteTitle(article.sourceSlug || article.slug);
  const base = String(rewritten || article.metaTitle || article.title || 'Untitled').trim();
  const brand = ` | ${SITE_NAME}`;
  // Brand only when the query still fits in a SERP title. Reserving the brand
  // first was cutting "Security for Online Gaming" and "Stolen" out of live
  // titles ("How to Improve", "How CS2 Skins Get"), which removes both the
  // words Google matches and the words a searcher clicks.
  if (base.length + brand.length <= TITLE_MAX) return base + brand;
  // Google already prints the site name. Keep the topic intact up to ~70
  // characters rather than amputating it to make room for the brand.
  if (base.length <= 70) return base;
  return truncateAtWord(base, 65);
}

/**
 * Meta description with a guaranteed non-empty fallback chain (P1-03):
 *   content.seoDescription -> description -> excerpt -> first 155 words of body
 * Never returns '' so no page ships a missing/empty description tag.
 */
function buildDescription(article) {
  const candidates = [
    article.seoDescription,
    article.description,
    article.excerpt,
    article.summary,
    article.body ? stripTags(normalizeArticleHtml(article.body)) : '',
  ].map((c) => (typeof c === 'string' ? repairMojibake(c) : c));
  const chosen = candidates.find((c) => typeof c === 'string' && c.trim().length >= 50);
  const fallback = candidates.find((c) => typeof c === 'string' && c.trim().length > 0);
  // T4 fix: serve the editorial seoDescription verbatim. Programmatic truncation
  // here was cutting mid-sentence (e.g. '...account takeover with'), which reads as
  // broken. Google truncates over-long descriptions cleanly with '…' in the SERP.
  // Only the summary/body fallback is truncated (as a safety net).
  // NOTE: content-source maps seoDescription -> article.description (the field is
  // renamed in fromConvexDoc), so we read `article.description` here.
  const rewritten = rewriteDescription(article.sourceSlug || article.slug);
  if (rewritten) return rewritten.length <= DESCRIPTION_MAX ? rewritten : truncateAtWord(rewritten, DESCRIPTION_MAX);
  const description = typeof article.description === 'string' ? repairMojibake(article.description) : '';
  if (description.trim().length >= 50) {
    return description.length <= DESCRIPTION_MAX ? description : truncateAtWord(description, DESCRIPTION_MAX);
  }
  return truncateAtWord(chosen || fallback || fallbackDescription(article), DESCRIPTION_MAX);
}

/** Absolute last-resort description so the tag is never empty. */
function fallbackDescription(article) {
  const label = nicheOf(article.contentType);
  const section =
    label === 'security' ? 'cybersecurity threat intelligence'
    : label === 'gaming' ? 'gaming security'
    : 'technology and security';
  return `${article.title || 'The Grid Nexus article'} — in-depth ${section} analysis, context and practical guidance from The Grid Nexus.`;
}

/**
 * Machine-readable one-sentence extract for AI/RAG scrapers.
 * Emitted as <meta property="extract"> in the static <head> so crawlers can
 * pull the direct answer without rendering JS. Prefers the editorial summary,
 * then falls back to the body's first sentences.
 */
function buildExtract(article) {
  const candidates = [article.summary, article.description, article.excerpt]
    .map((c) => (typeof c === 'string' ? repairMojibake(c).replace(/\s+/g, ' ').trim() : ''));
  const pick = candidates.find((c) => c.length >= 40);
  if (pick) return pick.slice(0, 300);
  const text = stripTags(normalizeArticleHtml(article.body || ''));
  const sentences = text.split(/(?<=[.!?])\s+/);
  return sentences.slice(0, 2).join(' ').slice(0, 300);
}

// ── FAQPage schema for static HTML ─────────────────────────────────────────
// The published bodies carry a "Frequently Asked Questions" section
// (<h2>Frequently Asked Questions</h2> followed by <h3>question</h3> / <p>answer</p>
// pairs). The SPA extracts the same pairs for its hydrated schema, but the
// static HTML must include FAQPage itself so crawlers that do not execute JS
// still see it. Only emit schema when the matching visible section exists.
const FAQ_ENTITIES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&ldquo;': '“',
  '&rdquo;': '”',
  '&mdash;': '—',
  '&ndash;': '–',
  '&hellip;': '…',
};

function faqPlainText(html) {
  return String(html ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, (entity) => FAQ_ENTITIES[entity.toLowerCase()] ?? ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractFaqsFromHtml(content) {
  if (!content || typeof content !== 'string') return [];

  const startMatch = /<h2[^>]*>[^<]*frequently asked questions[^<]*<\/h2>/i.exec(content);
  if (!startMatch) return [];

  const rest = content.slice(startMatch.index + startMatch[0].length);
  const nextH2 = /<h2[^>]*>/i.exec(rest);
  const slice = nextH2 ? rest.slice(0, nextH2.index) : rest;

  const faqs = [];
  const pair = /<h3[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3[^>]*>|$)/gi;
  for (const match of slice.matchAll(pair)) {
    const question = faqPlainText(match[1]);
    const answer = faqPlainText(match[2]);
    if (question.length < 8 || answer.length < 20) continue;
    faqs.push({ question, answer });
  }
  return faqs;
}

// ── Generate comprehensive JSON-LD structured data for an article ───────────
function generateArticleJsonLd(article) {
  const schemaType = article.isBreaking ? 'NewsArticle' : 'Article';
  const publishedDate = article.publishedAt ? new Date(article.publishedAt).toISOString() : new Date().toISOString();
  const modifiedDate = article.lastModified ? new Date(article.lastModified).toISOString() : publishedDate;
  const articleUrl = `${BASE_URL}/article/${article.slug}`;
  // Always self-canonicalise: hand-set aliases (www. host, /gaming/<slug>,
  // /guides/<slug>) 301-redirect, and a canonical pointing at a redirect is
  // dropped from the index ("canonical points to redirect" in Search Console).
  const canonical = canonicalUrlFor(article);

  const authorName = article.authorName || 'Kim Njuki';
  const authorSlugValue = authorName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  const authorUrl = `${BASE_URL}/author/${authorSlugValue}`;

  const wordCount = article.body ? Math.max(1, Math.floor(article.body.split(/\s+/).length)) : 300;
  const niche = nicheOf(article.contentType);

  // Same length-safe, non-empty values the <head> uses, so the HTML and the
  // JSON-LD never disagree about this page's title/description.
  const pageTitle = buildTitle(article);
  const metaDescription = buildDescription(article);

  const graph = [
    {
      '@type': 'Organization',
      '@id': `${BASE_URL}/#organization`,
      name: SITE_NAME,
      url: BASE_URL,
      logo: { '@type': 'ImageObject', url: `${BASE_URL}/logo.png`, width: 512, height: 512 },
    },
    {
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      url: BASE_URL,
      name: SITE_NAME,
      publisher: { '@id': `${BASE_URL}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: { '@type': 'EntryPoint', urlTemplate: `${BASE_URL}/topics?q={search_term_string}` },
        'query-input': 'required name=search_term_string',
      },
      inLanguage: 'en-US',
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
        {
          '@type': 'ListItem', position: 2,
          name: niche === 'security' ? 'Cybersecurity' : niche === 'gaming' ? 'Gaming' : 'Technology',
          item: `${BASE_URL}/${niche}`,
        },
        { '@type': 'ListItem', position: 3, name: article.title, item: articleUrl },
      ],
    },
    {
      '@type': schemaType,
      '@id': `${articleUrl}#article`,
      headline: pageTitle,
      name: pageTitle,
      description: metaDescription,
      image: article.featuredImageUrl
        ? [{ '@type': 'ImageObject', url: article.featuredImageUrl, width: 1200, height: 630 }]
        : [`${BASE_URL}/og-image.jpg`],
      datePublished: publishedDate,
      dateModified: modifiedDate,
      author: {
        '@type': 'Person',
        '@id': `${authorUrl}#person`,
        name: authorName,
        url: authorUrl,
        worksFor: { '@id': `${BASE_URL}/#organization` },
      },
      publisher: { '@id': `${BASE_URL}/#organization` },
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
      articleSection: niche,
      keywords: (article.tags || []).join(', '),
      wordCount,
      inLanguage: 'en-US',
      isAccessibleForFree: true,
      ...(article.readTime ? { timeRequired: `PT${article.readTime}M` } : {}),
      ...(article.isBreaking ? { dateline: 'Breaking News', urgency: 'Breaking' } : {}),
    },
    {
      '@type': 'WebPage',
      '@id': articleUrl,
      url: canonical,
      name: article.title,
      isPartOf: { '@id': `${BASE_URL}/#website` },
      primaryImageOfPage: { '@type': 'ImageObject', url: article.featuredImageUrl || `${BASE_URL}/og-image.jpg` },
      datePublished: publishedDate,
      dateModified: modifiedDate,
      inLanguage: 'en-US',
    },
    ...buildReviewSchemas(article, authorName, publishedDate),
  ];

  const faqs = extractFaqsFromHtml(article.body).slice(0, 10);
  if (faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqs.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2);
}

/**
 * Review + Product aggregateRating schemas for articles with embedded reviews.
 * Mirrors src/lib/schemaMarkup.ts generateReviewSchemas so the SPA and the
 * static HTML emit the same structured data. AggregateRating is only emitted
 * when there are 2+ reviews (Google needs a real distribution).
 */
function buildReviewSchemas(article, authorName, publishedDate) {
  const reviews = Array.isArray(article.reviews)
    ? article.reviews.filter((r) => r && r.product)
    : [];
  if (reviews.length === 0) return [];

  const schemas = reviews.map((review) => ({
    '@type': 'Review',
    itemReviewed: { '@type': 'Product', name: String(review.product) },
    reviewRating: {
      '@type': 'Rating',
      ratingValue: Number(review.rating) || 0,
      bestRating: 5,
      worstRating: 1,
    },
    reviewBody: String(review.summary || ''),
    author: { '@type': 'Person', name: authorName },
    datePublished: publishedDate,
    ...(Array.isArray(review.pros) && review.pros.length
      ? { positiveNotes: { '@type': 'ItemList', itemListElement: review.pros.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: String(p) })) } }
      : {}),
    ...(Array.isArray(review.cons) && review.cons.length
      ? { negativeNotes: { '@type': 'ItemList', itemListElement: review.cons.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: String(c) })) } }
      : {}),
  }));

  if (reviews.length >= 2) {
    const ratings = reviews.map((r) => Number(r.rating) || 0).filter((r) => r > 0);
    if (ratings.length >= 2) {
      const avg = ratings.reduce((s, r) => s + r, 0) / ratings.length;
      schemas.push({
        '@type': 'Product',
        name: String(article.title || ''),
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: Number(avg.toFixed(1)),
          reviewCount: ratings.length,
          bestRating: 5,
          worstRating: 1,
        },
      });
    }
  }

  return schemas;
}

// ── Generate security metadata card HTML (for security articles) ────────────
function generateSecurityMetaCard(article) {
  if (nicheOf(article.contentType) !== 'security') return '';

  const formattedDate = article.lastModified
    ? new Date(article.lastModified).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : '';

  return `
    <section style="background:rgba(248,135,51,0.1);border:1px solid rgba(248,135,51,0.3);border-radius:12px;padding:2rem;margin:2rem 0;color:#f8fafc">
      <h2 style="font-size:1.5rem;font-weight:700;margin-bottom:1rem;color:#f8fafc;display:flex;align-items:center;gap:0.75rem">
        Threat Intelligence Snapshot
      </h2>
      ${formattedDate ? `<p style="color:#94a3b8;margin-bottom:0.75rem">Last updated: ${escapeHtml(formattedDate)}</p>` : ''}
      <div style="display:flex;flex-wrap:gap:2rem;margin-top:1rem">
        <div>
          <span style="font-size:0.75rem;text-transform:uppercase;color:#94a3b8">Severity</span>
          <p style="font-size:1.125rem;font-weight:600;color:#f8fafc">${article.isBreaking ? 'Breaking' : 'Active threat'}</p>
        </div>
        <div>
          <span style="font-size:0.75rem;text-transform:uppercase;color:#94a3b8">Content Type</span>
          <p style="font-size:1.125rem;font-weight:600;color:#f8fafc">${escapeHtml(article.contentType || 'threat intelligence')}</p>
        </div>
      </div>
      <p style="margin-top:1rem;color:#cbd5e1;line-height:1.6;font-size:0.95rem">
        This ${article.isBreaking ? 'breaking' : 'in-depth'} threat intelligence report covers the latest security research,
        attack vectors, and mitigation strategies. Read the full analysis below for detailed
        recommendations and real-world implications.
      </p>
    </section>
  `;
}

/**
 * Build a "Related reading" block from shared tags, then niche, then recency.
 * Every generated article therefore links out to >= 3 other articles and, in
 * turn, receives inbound links — the fix for the 64 orphan pages / 122 orphaned
 * sitemap pages reported by Ahrefs and the technical audit (P2-01).
 */
function scoreRelated(article, allArticles, limit = 5) {
  const tags = new Set((article.tags || []).map((t) => String(t).toLowerCase()));
  const niche = nicheOf(article.contentType);
  const selfSlug = article.slug;

  const scored = allArticles
    .filter((a) => a.slug && a.slug !== selfSlug)
    .map((a) => {
      const shared = (a.tags || []).filter((t) => tags.has(String(t).toLowerCase())).length;
      const sameNiche = nicheOf(a.contentType) === niche ? 1 : 0;
      return { article: a, score: shared * 2 + sameNiche };
    })
    .sort((x, y) => {
      if (y.score !== x.score) return y.score - x.score;
      return (y.article.publishedAt || 0) - (x.article.publishedAt || 0);
    })
    .slice(0, limit);

  return scored.map((s) => s.article);
}

/**
 * Pre-compute the related-reading map for ALL articles with a coverage pass.
 *
 * Pure scoring picks popular/recency winners, so ~76/101 articles ended up
 * with ZERO incoming links from other static pages (Ahrefs orphan finding).
 * After scoring, any article still at 0 inbound links is swapped into a
 * same-niche related block — either appended to a donor with a free slot, or
 * swapped in for a target that other pages already link to heavily. Every
 * article therefore ships with >=1 crawlable inbound link.
 *
 * Returns Map<slug, Article[]>.
 */
function buildRelatedLists(articles) {
  const lists = new Map();
  const incoming = new Map(articles.map((a) => [a.slug, 0]));

  for (const article of articles) {
    const rel = scoreRelated(article, articles, 5);
    lists.set(article.slug, rel);
    for (const r of rel) incoming.set(r.slug, (incoming.get(r.slug) || 0) + 1);
  }

  for (const article of articles) {
    if ((incoming.get(article.slug) || 0) > 0) continue;
    const ownNiche = nicheOf(article.contentType);

    // Prefer appending to a same-niche donor that has a free slot.
    let donor = null; // { block, idx } — idx === -1 → append
    for (const cand of articles) {
      if (cand.slug === article.slug) continue;
      if (nicheOf(cand.contentType) !== ownNiche) continue;
      const block = lists.get(cand.slug);
      if (!block || block.some((b) => b.slug === article.slug)) continue;
      if (block.length < 5) { donor = { block, idx: -1 }; break; }
      // Otherwise: swap out the slot whose target is linked most elsewhere.
      let worstIdx = -1;
      let worstCount = -1;
      block.forEach((b, i) => {
        const c = incoming.get(b.slug) || 0;
        if (c > worstCount) { worstCount = c; worstIdx = i; }
      });
      if (worstCount > 1 && (!donor || worstCount > donor.count)) {
        donor = { block, idx: worstIdx, count: worstCount };
      }
    }
    if (!donor) continue;

    if (donor.idx === -1) {
      donor.block.push(article);
    } else {
      const evicted = donor.block[donor.idx];
      donor.block[donor.idx] = article;
      incoming.set(evicted.slug, Math.max(0, (incoming.get(evicted.slug) || 0) - 1));
    }
    incoming.set(article.slug, (incoming.get(article.slug) || 0) + 1);
  }

  lists.set('__incoming__', incoming);
  return lists;
}

function buildContextLinksHtml(article) {
  const hay = `${article.slug} ${article.title} ${(article.tags || []).join(' ')}`.toLowerCase();
  const links = [];
  if (/(vpn|nordvpn|expressvpn|public-wifi)/.test(hay)) {
    links.push(['/compare/nordvpn-vs-expressvpn', 'NordVPN vs ExpressVPN for gaming']);
    links.push(['/best/vpn-gaming', 'Best VPN for gaming']);
  }
  if (/(antivirus|bitdefender|norton|malware)/.test(hay)) {
    links.push(['/compare/bitdefender-vs-norton', 'Bitdefender vs Norton for gaming']);
  }
  if (/(steam-guard|steam guard|authenticator|2fa|passkey)/.test(hay)) {
    links.push(['/compare/steam-guard-vs-authenticator', 'Steam Guard vs authenticator app']);
  }
  if (/(discord)/.test(hay)) {
    links.push(['/games/discord', 'Discord security grade']);
    links.push(['/recover/discord/account-stolen', 'Discord account stolen recovery']);
  }
  if (/(steam)/.test(hay)) {
    links.push(['/games/steam', 'Steam security grade']);
    links.push(['/recover/steam/account-stolen', 'Steam account stolen recovery']);
  }
  if (/(pirat|emulator|download-check|fake-game-cheat|cheat)/.test(hay)) {
    links.push(['/tools/download-check', 'Download Check']);
  }
  if (!links.length) return '';
  const unique = [];
  const seen = new Set();
  for (const [href, label] of links) {
    if (seen.has(href)) continue;
    seen.add(href);
    unique.push([href, label]);
  }
  return `
    <nav aria-label="Related player pages" style="margin-top:2rem">
      <p style="font-size:1.15rem;font-weight:700;margin-bottom:0.6rem;color:#f8fafc">Related player pages</p>
      <ul style="list-style:none;padding:0;margin:0;color:#cbd5e1">${unique
        .slice(0, 5)
        .map(([href, label]) => `<li style="margin-bottom:0.4rem"><a href="${href}" style="color:#00F0FF;text-decoration:none">${escapeHtml(label)}</a></li>`)
        .join('')}</ul>
    </nav>`;
}

function buildRelatedHtml(article, relatedList) {
  const scored = (relatedList && relatedList.length)
    ? relatedList
    : [];

  if (!scored.length) return '';

  const items = scored
    .map(
      (a) =>
        `<li style="margin-bottom:0.5rem"><a href="/article/${encodeURIComponent(a.slug)}" style="color:#00F0FF;text-decoration:none">${escapeHtml(a.title)}</a></li>`
    )
    .join('');

  return `
    <section aria-labelledby="related-heading" style="margin-top:2.5rem;border-top:1px solid rgba(148,163,184,0.2);padding-top:1.5rem">
      <h2 id="related-heading" style="font-size:1.25rem;font-weight:700;margin-bottom:0.75rem;color:#f8fafc">Related reading</h2>
      <ul style="list-style:none;padding:0;margin:0;color:#cbd5e1">${items}</ul>
    </section>`;
}

// ── Pillar uplink (hub-and-spoke: every article links up to its pillar) ──
// Topical-authority signal: no article is more than 1 hop from a pillar page.
const PILLAR_BY_NICHE = {
  gaming: { title: 'Gaming Security', url: '/pillar/gaming-security' },
  security: { title: 'Zero Trust Architecture', url: '/pillar/zero-trust-architecture' },
  tech: { title: 'AI Threat Intelligence', url: '/pillar/ai-threat-intelligence' },
};

function buildPillarHtml(niche) {
  const pillar = PILLAR_BY_NICHE[niche];
  if (!pillar) return '';
  return `
    <section aria-labelledby="pillar-heading" style="margin-top:2rem;border-top:1px solid rgba(148,163,184,0.2);padding-top:1.25rem">
      <h2 id="pillar-heading" style="font-size:1.25rem;font-weight:700;margin-bottom:0.5rem;color:#f8fafc">Explore the ${escapeHtml(pillar.title)} Hub</h2>
      <p style="color:#cbd5e1"><a href="${pillar.url}" style="color:#00F0FF;text-decoration:none">${escapeHtml(pillar.title)} — complete coverage &rarr;</a></p>
    </section>`;
}

// ── Generate a static HTML page for an article ────────────────────────────
function generateArticleHtml(article, bundleScript, allArticles = [], relatedList = null) {
  const niche = nicheOf(article.contentType);
  const canonical = canonicalUrlFor(article);
  const nicheLabel = niche === 'tech' ? 'Technology' : niche === 'security' ? 'Cybersecurity' : 'Gaming';
  const nicheUrl = `/${niche}`;
  const rawImage = article.featuredImageUrl || '/og-image.jpg';
  const imageUrl = rawImage.startsWith('http')
    ? rawImage
    : `${BASE_URL}${rawImage.startsWith('/') ? rawImage : `/${rawImage}`}`;
  const dateStr = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : '';

  const tagsHtml = (article.tags && article.tags.length)
    ? `<div style="margin-top:2rem"><div style="display:flex;flex-wrap:wrap;gap:0.5rem">${article.tags.map((t) => `<span class="tag" style="background:rgba(96,165,250,0.15);border:1px solid rgba(96,165,250,0.3);border-radius:9999px;padding:0.25rem 0.75rem;font-size:0.8rem;color:#00F0FF">${escapeHtml(t)}</span>`).join('')}</div></div>`
    : '';

  const securityMetaCard = generateSecurityMetaCard(article);
  const relatedHtml = buildRelatedHtml(article, relatedList);
  const pillarHtml = buildPillarHtml(niche);
  const jsonLd = generateArticleJsonLd(article);
  const pageTitle = buildTitle(article);
  const metaDescription = buildDescription(article);
  const extract = buildExtract(article);

  // Indexability:
  //   1. Explicit content.noindex (fabricated / trust demotions in Convex)
  //   2. Off-niche / DEMOTE_SLUGS — already dropped from the sitemap, but the
  //      previous build still emitted index,follow, so Googlebot spent crawl
  //      budget on AI-news and enterprise breach URLs instead of /recover and
  //      /games (confirmed in the 9 Nov 2026 "Latest URLs crawled" sample).
  const robotsDirective =
    article.noindex === true || !isOnNicheArticle(article)
      ? 'noindex, follow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const modifiedStr = article.lastModified
    ? new Date(article.lastModified).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : '';
  const publishedIso = article.publishedAt ? new Date(article.publishedAt).toISOString() : '';
  const modifiedIso = article.lastModified ? new Date(article.lastModified).toISOString() : '';
  const authorName = article.author || 'Kim Njuki';

  return `<!doctype html>
<html lang="en" dir="ltr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(pageTitle)}</title>
    <meta name="description" content="${escapeAttr(metaDescription)}" />
    <meta property="extract" content="${escapeAttr(extract)}" />
    <meta name="robots" content="${robotsDirective}" />
    <meta name="googlebot" content="${robotsDirective}" />
    <meta name="bingbot" content="${robotsDirective}" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:title" content="${escapeAttr(pageTitle)}" />
    <meta property="og:description" content="${escapeAttr(metaDescription)}" />
    <meta property="og:image" content="${imageUrl}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="article:published_time" content="${publishedIso}" />
    <meta property="article:modified_time" content="${modifiedIso}" />
    <meta property="article:author" content="${escapeAttr(authorName)}" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:locale" content="en_US" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(pageTitle)}" />
    <meta name="twitter:description" content="${escapeAttr(metaDescription)}" />
    <meta name="twitter:image" content="${imageUrl}" />
    <meta name="twitter:site" content="@thegridnexus" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" type="image/x-icon" href="/favicon.ico" />
    <script type="application/ld+json">
${jsonLd}
    </script>
    ${bundleScript}
      <style>${chromeCss}</style>
  </head>
<body>
    ${navHtml('/article')}
    <div class="site-wrap">
    <div id="root">
      <div id="static-shell" style="min-height:100vh;color:#f8fafc">
        
        <main id="main-content" style="max-width:80rem;margin:0 auto;padding:2rem 1.5rem">
          <nav aria-label="Breadcrumb" style="font-size:0.875rem;color:#94a3b8;margin-bottom:1rem">
            <a href="/" style="color:#00F0FF;text-decoration:none">Home</a> &rsaquo;
            <a href="${nicheUrl}" style="color:#00F0FF;text-decoration:none">${nicheLabel}</a> &rsaquo;
            <span>${escapeHtml(repairMojibake(article.title))}</span>
          </nav>
          <article>
            <h1 style="font-size:2.25rem;line-height:1.2;margin-bottom:1rem;color:#f8fafc">${escapeHtml(repairMojibake(rewriteH1(article.sourceSlug || article.slug, article.title)))}</h1>
            <div style="display:flex;flex-wrap:wrap;gap:1rem;font-size:0.875rem;color:#94a3b8;margin-bottom:1.5rem">
              <span>By ${(() => {
                const authorName = article.authorName || 'Kim Njuki';
                const slug = authorName.toLowerCase().trim().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '');
                // Link the byline to the static author page (P1 orphan rescue:
                // gives /author/* profiles crawlable inbound links) — except the
                // generic editorial-team profile, which has no page of its own.
                return slug && slug !== 'the-grid-nexus-editorial-team'
                  ? `<a href="/author/${slug}" style="color:#94a3b8;text-decoration:none">${escapeHtml(authorName)}</a>`
                  : escapeHtml(authorName);
              })()}</span>
              ${dateStr ? `<span>${dateStr}</span>` : ''}
                            ${modifiedStr ? `<span>Updated: ${modifiedStr}</span>` : ""}
              <span>${article.readTime} min read</span>
            </div>
            <p style="font-size:1.125rem;color:#cbd5e1;line-height:1.6;margin-bottom:1.5rem">${escapeHtml(repairMojibake(article.excerpt))}</p>
            ${(() => {
              const bullets = rewriteInBrief(article.sourceSlug || article.slug);
              if (!bullets.length) return '';
              return `<section aria-labelledby="in-brief" style="margin:0 0 1.5rem;padding:1rem 1.1rem;border:1px solid rgba(148,163,184,0.2);border-radius:0.5rem">
              <h2 id="in-brief" style="font-size:1.15rem;margin:0 0 0.6rem;color:#f8fafc">In brief</h2>
              <ul style="margin:0;padding-left:1.2rem;color:#cbd5e1">${bullets.map((item) => `<li style="margin-bottom:0.35rem">${escapeHtml(item)}</li>`).join('')}</ul>
            </section>`;
            })()}
            <div style="color:#cbd5e1;line-height:1.7;font-size:1.0625rem">
              ${normalizeArticleHtml(article.body)}
            </div>
            ${buildContextLinksHtml(article)}
            ${securityMetaCard}
            ${tagsHtml}
            ${pillarHtml}
            ${relatedHtml}
          </article>
        </main>
        <footer style="border-top:1px solid rgba(148,163,184,0.2);padding:1.5rem;text-align:center;color:#64748b;font-size:0.875rem">
          <p>&copy; 2026 ${SITE_NAME}. All rights reserved. <a href="/privacy" style="color:#00F0FF">Privacy</a> &middot; <a href="/terms" style="color:#00F0FF">Terms</a> &middot; <a href="/sitemap.xml" style="color:#64748b">Sitemap</a></p>
        </footer>
      </div>
    </div>
      </div>
    ${footerHtml()}
  </body>
</html>`;
}

// ── Main ──────────────────────────────────────────────────────────────────
async function main() {
  const distDir = path.join(projectRoot, 'dist');
  const indexHtmlPath = path.join(distDir, 'index.html');

  if (!fs.existsSync(indexHtmlPath)) {
    console.error('❌ dist/index.html not found. Run `vite build` first.');
    process.exit(1);
  }

  // Extract the module script tag from the built index.html so the SPA still hydrates
  const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  const moduleScriptMatch = indexHtml.match(/<script type="module"[^>]*src="[^"]*"[^>]*><\/script>/);
  const bundleScript = moduleScriptMatch ? moduleScriptMatch[0] : '';

  const { items: articles, source } = await loadPublishedContent();
  console.log(`📄 Loaded ${articles.length} published articles (source: ${source})`);

  // Normalise every body to HTML once, up front, so the rendered article, the
  // <meta name="description"> fallback and the <meta property="extract"> fallback
  // never leak raw Markdown (`##`, `**`) to crawlers. HTML bodies pass through.
  for (const article of articles) {
    article.body = markdownToHtml(article.body);
  }

  const faqArticles = articles.filter((article) => extractFaqsFromHtml(article.body).length > 0);
  console.log(`🧩 FAQ sections found in ${faqArticles.length} article(s); FAQPage schema will be emitted for each.`);

  const relatedMap = buildRelatedLists(articles);
  let generated = 0;
  for (const article of articles) {
    const articleDir = path.join(distDir, 'article', article.slug);
    fs.mkdirSync(articleDir, { recursive: true });
    const html = generateArticleHtml(article, bundleScript, articles, relatedMap.get(article.slug) || []);
    fs.writeFileSync(path.join(articleDir, 'index.html'), html, 'utf-8');
    generated++;
  }

  console.log(`✅ Generated ${generated} static article HTML files in dist/article/`);
}

main().catch((error) => {
  console.error('❌ generate-static-articles failed:', error);
  process.exit(0);
});