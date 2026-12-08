import { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { ArticleGrid } from '@/components/articles/ArticleGrid';
import { ViewToggle } from '@/components/ui/view-toggle';
import { GameSecurityCard } from '@/components/games/GameSecurityCard';
import { mockArticles } from '@/data/mockData';
import { useContentByFeed } from '@/hooks/useContent';
import { mapContentToArticles } from '@/lib/contentMapper';
import { Badge } from '@/components/ui/badge';
import { Gamepad2, Shield, Info, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SecurityToolsStrip } from '@/components/security/SecurityToolsStrip';
import { GamingNewsletterSignup } from '@/components/gaming/GamingNewsletterSignup';
import { Skeleton } from '@/components/ui/skeleton';
import { SEOHead } from '@/components/seo/SEOHead';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { getPageMetadata } from '@/lib/seo/pageMetadata';
import { LandingPageTracker } from '@/components/analytics/LandingPageTracker';

// Sample security ratings for Nexus Risk-to-Reward (nexus-001). Replace with Convex useQuery(api.securityRatings.list) when frontend uses Convex.
const SAMPLE_SECURITY_RATINGS = [
  { gameTitle: 'Sample Game A', nexusSecurityScore: 85, funFactor: 88, dataEncryption: true, accountMFA: true, dataSharingPolicy: 'standard' as const },
  { gameTitle: 'Sample Game B', nexusSecurityScore: 62, funFactor: 92, dataEncryption: true, accountMFA: false, dataSharingPolicy: 'extensive' as const },
  { gameTitle: 'Sample Game C', nexusSecurityScore: 94, funFactor: 75, dataEncryption: true, accountMFA: true, dataSharingPolicy: 'minimal' as const },
];

export default function Gaming() {
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'compact'>('grid');
  const { data: gamingContent, isLoading } = useContentByFeed('play', 30);

  const gamingArticles = !isLoading && gamingContent && gamingContent.length > 0
    ? mapContentToArticles(gamingContent)
    : !isLoading
      ? mockArticles.filter(a => a.niche === 'gaming')
      : [];

  // Tier Board data: group games by letter grade derived from securityScore (0-100)
  const gradeFor = (score: number | undefined): 'A' | 'B' | 'C' | 'D' | 'F' => {
    if (score == null) return 'F';
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  };

  // Tier Board data: group games by grade
  const gradeGroups = {
    A: gamingArticles.filter(g => gradeFor(g.securityScore) === 'A'),
    B: gamingArticles.filter(g => gradeFor(g.securityScore) === 'B'),
    C: gamingArticles.filter(g => gradeFor(g.securityScore) === 'C'),
    D: gamingArticles.filter(g => gradeFor(g.securityScore) === 'D'),
    F: gamingArticles.filter(g => gradeFor(g.securityScore) === 'F'),
  };
  const meta = getPageMetadata('/gaming');

  return (
    <Layout>
      <LandingPageTracker pageType="category" articlesViewed={gamingArticles.length} />
      <SEOHead
        title={meta.title}
        description={meta.description}
        url={typeof window !== 'undefined' ? `${window.location.origin}/gaming` : '/gaming'}
      />
      <div className="container mx-auto px-4 py-12">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Gaming Security', href: '/gaming' }]} />
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl gradient-gaming">
              <Gamepad2 className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="font-display font-bold text-4xl text-gaming">Gaming Security</h1>
              <p className="text-muted-foreground">Protect your game, your account, your data.</p>
            </div>
          </div>
          <div className="prose prose-lg max-w-2xl">
            <p className="text-lg text-muted-foreground mb-4">
              Gaming security intelligence for players. We cover account takeovers, in-game scams, platform vulnerabilities, and the data-privacy practices of the games you play — with plain-language verdicts and step-by-step guidance you can act on today.
            </p>
            <p className="text-base text-muted-foreground">
              Every game we cover gets a <strong>Nexus Security Score</strong> — a rating of its data encryption, MFA support, and data-sharing practices. Know which platforms protect you before you hand over your personal data. For industry data, see the <a href="https://www.theesa.com/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Entertainment Software Association</a>.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <Link to="/gaming/security" className="text-primary hover:underline">Gaming Security Hub</Link>
            <span className="text-muted-foreground">•</span>
            <Link to="/security-score" className="text-primary hover:underline">Check Your Score</Link>
            <span className="text-muted-foreground">•</span>
            <Link to="/breach-sim" className="text-primary hover:underline">Breach Simulator</Link>
            <span className="text-muted-foreground">•</span>
            <Link to="/gaming/security" className="text-primary hover:underline font-medium">Security Guides</Link>
            <span className="text-muted-foreground">•</span>
            <Link to="/blog" className="text-primary hover:underline">All Articles</Link>
          </div>
        </div>

        {/* Gaming Security Guides callout */}
        <div className="bg-security/5 border border-security/20 rounded-xl p-5 mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="p-2 rounded-lg bg-security/10 shrink-0">
            <BookOpen className="h-6 w-6 text-security" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm mb-0.5">New: Gaming Security Guides</p>
            <p className="text-sm text-muted-foreground">
              Step-by-step guides on account security, 2FA, threat awareness, and PC hardening — for every skill level.
            </p>
          </div>
          <Link
            to="/gaming/security"
            className="shrink-0 inline-flex items-center gap-1.5 text-sm font-medium text-security hover:underline"
          >
            View all guides →
          </Link>
        </div>

        {/* Tools strip */}
        <SecurityToolsStrip className="mb-8" heading="Free security tools for gamers" />

        {/* Nexus Risk-to-Reward: Games with Security Ratings (nexus-001) */}
        <section className="mb-12">
          <h2 className="font-display font-bold text-2xl text-gaming mb-4 flex items-center gap-2">
            <Shield className="h-6 w-6" />
            Games with Security Ratings
          </h2>
          <p className="text-muted-foreground mb-6 max-w-2xl">
            Fun Factor vs Security Risk — radar view and Nexus Security Score (Encryption, MFA, Privacy).
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SAMPLE_SECURITY_RATINGS.map((r) => (
              <GameSecurityCard
                key={r.gameTitle}
                gameTitle={r.gameTitle}
                nexusSecurityScore={r.nexusSecurityScore}
                funFactor={r.funFactor}
                dataEncryption={r.dataEncryption}
                accountMFA={r.accountMFA}
                dataSharingPolicy={r.dataSharingPolicy}
              />
            ))}
          </div>
        </section>

        {/* Security Score Info */}
        <div className="bg-gaming/5 border border-gaming/20 rounded-xl p-6 mb-12">
          <div className="flex items-start gap-4">
            <div className="p-2 rounded-lg bg-gaming/10">
              <Shield className="h-6 w-6 text-gaming" />
            </div>
            <div className="flex-1">
              <h3 className="font-display font-semibold text-lg mb-2">Security Score Rating</h3>
              <p className="text-muted-foreground mb-4">
                We rate every game's security practices including data collection, account protection, and privacy policies.
              </p>
              <div className="flex flex-wrap gap-3">
                <Badge className="bg-gaming text-gaming-foreground">90-100: Excellent</Badge>
                <Badge variant="secondary">70-89: Good</Badge>
                <Badge variant="outline">50-69: Fair</Badge>
                <Badge variant="destructive">Below 50: Poor</Badge>
              </div>
              <Link 
                to="/security-score" 
                className="inline-flex items-center gap-1 text-sm text-gaming hover:underline mt-4"
              >
                <Info className="h-4 w-4" />
                Learn more about our methodology
              </Link>
            </div>
          </div>
        </div>

        {/* Gaming Newsletter Signup */}
        <div className="mb-8">
          <GamingNewsletterSignup source="listing" />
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
          <ArticleGrid articles={gamingArticles} columns={3} viewMode={viewMode} />
        )}

        {/* Orphan rescue links */}
        <section className="mt-12">
          <h2 className="font-display font-bold text-2xl mb-4">More Gaming Coverage</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/article/steam-deck-2-specs-release-date-leaks" className="text-sm hover:underline">Steam Deck 2 Specs & Leaks</Link>
            <Link to="/article/gaming-pc-security-hardening-guide" className="text-sm hover:underline">Gaming PC Security Hardening</Link>
            <Link to="/article/game-recommendations-by-security-score-finding-safe-multiplayer-games" className="text-sm hover:underline">Game Recommendations by Security Score</Link>
            <Link to="/article/arc-raiders-flashpoint-update-2026-extraction-shooter-embark-studios" className="text-sm hover:underline">Arc Raiders Flashpoint Update</Link>
            <Link to="/article/dead-by-daylight-all-kill-update-march-2026-trickster-rework-k-pop" className="text-sm hover:underline">Dead by Daylight Update</Link>
            <Link to="/article/death-stranding-2-on-the-beach-pc-launch-march-2026-steam-review" className="text-sm hover:underline">Death Stranding 2 Review</Link>
            <Link to="/article/helldivers-2-force-of-law-warbond-new-weapons-armor-and-what-it-means-for-the-live-service-shooter-m" className="text-sm hover:underline">Helldivers 2 Warbond</Link>
            <Link to="/article/how-we-predict-game-release-dates-signal-analysis" className="text-sm hover:underline">How We Predict Game Release Dates</Link>
            <Link to="/article/personalized-gaming-security-news-feed-how-to-stay-informed" className="text-sm hover:underline">Personalized Gaming Security News Feed</Link>
          </div>
        </section>
      </div>
    </Layout>
  );
}
