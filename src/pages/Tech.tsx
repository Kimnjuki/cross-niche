import { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { ArticleGrid } from '@/components/articles/ArticleGrid';
import { ViewToggle } from '@/components/ui/view-toggle';
import { mockArticles } from '@/data/mockData';
import { useContentByFeed } from '@/hooks/useContent';
import { mapContentToArticles } from '@/lib/contentMapper';
import { Cpu } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { SEOHead } from '@/components/seo/SEOHead';
import { getPageMetadata } from '@/lib/seo/pageMetadata';
import { Link } from 'react-router-dom';
import { LandingPageTracker } from '@/components/analytics/LandingPageTracker';

export default function Tech() {
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'compact'>('grid');
  const { data: techContent, isLoading } = useContentByFeed('innovate', 30);

  const techArticles = !isLoading && techContent && techContent.length > 0
    ? mapContentToArticles(techContent)
    : !isLoading
      ? mockArticles.filter(a => a.niche === 'tech')
      : [];
  const meta = getPageMetadata('/tech');

  return (
    <Layout>
      <LandingPageTracker pageType="category" articlesViewed={techArticles.length} />
      <SEOHead
        title={meta.title}
        description={meta.description}
        url={typeof window !== 'undefined' ? `${window.location.origin}/tech` : '/tech'}
      />
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl gradient-tech">
              <Cpu className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-4xl text-tech">Technology</h1>
              <p className="text-muted-foreground">Technology, Hardware & Innovation</p>
            </div>
          </div>
          <div className="prose prose-lg max-w-2xl">
            <p className="text-lg text-muted-foreground mb-4">
              Stay ahead of the curve with comprehensive technology news, in-depth hardware reviews, and expert analysis of the latest innovations. From cutting-edge processors and AI breakthroughs to cloud computing and emerging tech trends, we deliver actionable insights for professionals and enthusiasts alike.
            </p>
            <p className="text-base text-muted-foreground">
              Our technology coverage spans artificial intelligence, machine learning, cloud infrastructure, cybersecurity tools, and the evolving landscape of digital transformation. Whether you're tracking the latest GPU releases, understanding quantum computing advances, or exploring the future of software development, you'll find authoritative coverage here.
            </p>
          </div>
          <p className="mt-4 text-sm text-muted-foreground border-l-2 border-tech/40 pl-3">
            The Grid Nexus primary focus is <Link to="/gaming" className="text-primary hover:underline font-medium">gaming security for players</Link>. Technology coverage supports that mission.
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <Link to="/ai-pulse" className="text-primary hover:underline">AI & Machine Learning</Link>
            <span className="text-muted-foreground">•</span>
            <Link to="/tech" className="text-primary hover:underline">Cloud Computing</Link>
            <span className="text-muted-foreground">•</span>
            <Link to="/guides" className="text-primary hover:underline">Tech Guides</Link>
            <span className="text-muted-foreground">•</span>
            <Link to="/blog" className="text-primary hover:underline">All Articles</Link>
          </div>
        </div>

        {/* View toggle (Ars / WIRED style) */}
        <div className="flex justify-end mb-6">
          <ViewToggle value={viewMode} onChange={setViewMode} ariaLabel="Article layout" />
        </div>

        {/* Articles Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-64 w-full" />
            ))}
          </div>
        ) : (
          <ArticleGrid articles={techArticles} columns={3} viewMode={viewMode} />
        )}

        {/* Orphan rescue links */}
        <section className="mt-12">
          <h2 className="font-display font-bold text-2xl mb-4">More Tech & AI Coverage</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/article/ai-driven-continuous-threat-exposure-management-ctem-2026" className="text-sm hover:underline">AI-Driven CTEM 2026</Link>
            <Link to="/article/ai-driven-digital-twin-security-critical-systems-2026" className="text-sm hover:underline">AI Digital Twin Security</Link>
            <Link to="/article/ai-driven-endpoint-device-security-intelligence-edr-2026" className="text-sm hover:underline">AI-Driven EDR Intelligence</Link>
            <Link to="/article/ai-driven-threat-detection-response-2026-cybersecurity-roadmap" className="text-sm hover:underline">AI Threat Detection Roadmap</Link>
            <Link to="/article/ai-enabled-security-awareness-training-adaptive-learning-2026" className="text-sm hover:underline">AI Security Awareness Training</Link>
            <Link to="/article/ai-enhanced-game-security-anti-cheat-machine-learning-2026" className="text-sm hover:underline">AI Anti-Cheat ML</Link>
            <Link to="/article/generative-ai-cybersecurity-llm-soc-automation-2026" className="text-sm hover:underline">Generative AI SOC Automation</Link>
            <Link to="/article/secure-ai-assisted-game-design-balance-analytics-2026" className="text-sm hover:underline">Secure AI Game Design</Link>
          </div>
        </section>
      </div>
    </Layout>
  );
}
