import { lazy, Suspense, Component, type ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";

/** Preserve path params when collapsing legacy aliases to canonical routes. */
function RedirectWithParam({
  toPrefix,
  param = 'platform',
}: {
  toPrefix: string;
  param?: string;
}) {
  const params = useParams();
  const value = params[param];
  return <Navigate to={value ? `${toPrefix}/${value}` : toPrefix} replace />;
}
import { AuthProvider } from "@/contexts/AuthContext";
import { EnhancedErrorBoundary } from "@/components/error/EnhancedErrorBoundary";
import { GA4PageTracker } from "./components/analytics/GA4PageTracker";
import { ThemeProvider } from "./components/theme/ThemeProvider";

import { LoadingState } from "./components/LoadingState";
import { isChunkLoadErrorMessage, shouldReloadForChunkError } from "@/lib/chunkReload";

/**
 * Catches dynamic import (chunk) 404 errors that occur when the browser has
 * cached the old index.html but a new deploy replaced the asset filenames.
 * Triggers a hard-reload (TTL-gated) to fetch fresh assets.
 */
class ChunkErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: isChunkLoadErrorMessage(error.message) };
  }

  componentDidCatch(error: Error) {
    if (isChunkLoadErrorMessage(error.message) && shouldReloadForChunkError()) {
      window.location.reload();
    }
  }

  render() {
    if (this.state.hasError) {
      return <LoadingState />;
    }
    return this.props.children;
  }
}

// Lazy-loaded routes for better initial load and smaller bundles
const Index = lazy(() => import("./pages/Index"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ArticlePage = lazy(() => import("./pages/Article"));
const Tech = lazy(() => import("./pages/Tech"));
const Security = lazy(() => import("./pages/Security"));
const Gaming = lazy(() => import("./pages/Gaming"));
const Guides = lazy(() => import("./pages/Guides"));
const GuideDetail = lazy(() => import("./pages/GuideDetail"));
const RoadmapV3 = lazy(() => import("./pages/RoadmapV3"));
const RoadmapFeature = lazy(() => import("./pages/RoadmapFeature"));
const BlogSeries = lazy(() => import("./pages/BlogSeries"));
const Explore = lazy(() => import("./pages/Explore"));
const Topics = lazy(() => import("./pages/Topics"));
const Tutorials = lazy(() => import("./pages/Tutorials"));
const News = lazy(() => import("./pages/News"));
const AIPulse = lazy(() => import("./pages/AIPulse"));
const BreachSim = lazy(() => import("./pages/BreachSim"));
const LiveThreatDashboard = lazy(() => import("./pages/LiveThreatDashboard"));
const SecurityScore = lazy(() => import("./pages/SecurityScore"));
const SubscriptionPlans = lazy(() => import("./pages/SubscriptionPlans"));
const SubscriptionManagement = lazy(() => import("./pages/SubscriptionManagement"));
const CommunityForums = lazy(() => import("./pages/CommunityForums"));
const SecurityScanner = lazy(() => import("./pages/SecurityScanner"));
const APIAccess = lazy(() => import("./pages/APIAccess"));
const SecurityHub = lazy(() => import("./pages/SecurityHub"));
const ToolsHub = lazy(() => import("./pages/ToolsHub"));
const MobileApp = lazy(() => import("./pages/MobileApp"));
const PodcastPlatform = lazy(() => import("./pages/PodcastPlatform"));
const Videos = lazy(() => import("./pages/Videos"));
const NotificationsPage = lazy(() => import("./pages/Notifications"));
const SettingsPage = lazy(() => import("./pages/Settings"));
const AdvancedSearch = lazy(() => import("./components/search/AdvancedSearch"));
const LiveUpdatesFeed = lazy(() => import("./components/live/LiveUpdatesFeed"));
const SignInSignUp = lazy(() => import("./components/auth/SignInSignUp"));
const NewsletterVerify = lazy(() => import("./pages/NewsletterVerify"));
const Newsletter = lazy(() => import("./pages/Newsletter"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const Editorial = lazy(() => import("./pages/Editorial"));
const Methodology = lazy(() => import("./pages/Methodology"));
const Media = lazy(() => import("./pages/Media"));
const Disclosure = lazy(() => import("./pages/Disclosure"));
const Reviews = lazy(() => import("./pages/Reviews"));
const Startups = lazy(() => import("./pages/Startups"));
const QualityGuidelines = lazy(() => import("./pages/QualityGuidelines"));
const ContentPolicy = lazy(() => import("./pages/ContentPolicy"));
const CommunityGuidelines = lazy(() => import("./pages/CommunityGuidelines"));
const Sitemap = lazy(() => import("./pages/Sitemap"));
const NexusIntersection = lazy(() => import("./pages/NexusIntersectionEnhanced"));
const Author = lazy(() => import("./pages/Author"));
const AuthorsIndex = lazy(() => import("./pages/AuthorsIndex"));
const Bookmarks = lazy(() => import("./pages/Bookmarks"));
const Profile = lazy(() => import("./pages/Profile"));
// Nexus AI Features
const NexusGuard = lazy(() => import("./pages/tools/NexusGuard"));
const SecurityBriefingRoom = lazy(() => import("./pages/SecurityBriefingRoom"));
const VRCyberTraining = lazy(() => import("./pages/VRCyberTraining"));
const SteamScanner = lazy(() => import("./pages/tools/SteamScanner"));
const NexusPath = lazy(() => import("./pages/learn/NexusPath"));
const NexusPulse = lazy(() => import("./pages/pulse/NexusPulse"));
// Security Tools Suite
const IOCLookup = lazy(() => import("./pages/tools/IOCLookup"));
const GamingSecurityCheckup = lazy(() => import("./pages/tools/GamingSecurityCheckup"));
const ScamChecker = lazy(() => import("./pages/ScamChecker"));
const BreachExplainer = lazy(() => import("./pages/tools/BreachExplainer"));
const AIToolFinder = lazy(() => import("./pages/tools/AIToolFinder"));
const PatchRiskTracker = lazy(() => import("./pages/tools/PatchRiskTracker"));
const AntiCheatMatrix = lazy(() => import("./pages/tools/AntiCheatMatrix"));
const ReadinessHub = lazy(() => import("./pages/ReadinessHub"));
const ReadinessCard = lazy(() => import("./pages/ReadinessCard"));
const ZeroTrustQuiz = lazy(() => import("./pages/tools/ZeroTrustQuiz"));
const ExploitRiskMeter = lazy(() => import("./pages/tools/ExploitRiskMeter"));
const PCBuilder = lazy(() => import("./pages/tools/PCBuilder"));
// Nexus v3.0 AI Tools
const SentimentAnalyzer = lazy(() => import("./pages/tools/SentimentAnalyzer"));
const NewsPersonalizer = lazy(() => import("./pages/tools/NewsPersonalizer"));
const RecommendationEngine = lazy(() => import("./pages/tools/RecommendationEngine"));
const ThreatScanner = lazy(() => import("./pages/tools/ThreatScanner"));
const CommunityModerator = lazy(() => import("./pages/tools/CommunityModerator"));
const GamingCopilot = lazy(() => import("./pages/tools/GamingCopilot"));
const ReleasePredictor = lazy(() => import("./pages/tools/ReleasePredictor"));
// Nexus v3.0 AI Modules
const NexusSecurityProfilePage = lazy(() => import("./pages/NexusSecurityProfile"));
const CommunityThreats = lazy(() => import("./pages/CommunityThreats"));
const NexusStudio = lazy(() => import("./pages/NexusStudio"));
const GamingSecurityHub = lazy(() => import("./pages/GamingSecurityHub"));

// Recovery hub routes (canonical /recover)
const RecoveryHub = lazy(() => import("./pages/RecoveryHub"));
const RecoveryPlatform = lazy(() => import("./pages/RecoveryPlatform"));
const RecoveryPlaybook = lazy(() => import("./pages/RecoveryPlaybook"));

// Security grade routes (canonical /games)
const GamesHub = lazy(() => import("./pages/GamesHub"));
const GameGradeDetail = lazy(() => import("./pages/GameGradeDetail"));

// Static hub SPAs (navbar Links hit these; nginx still serves crawlable shells on full load)
const PlatformsHub = lazy(() => import("./pages/PlatformsHub"));
const PlatformSecurityDetail = lazy(() => import("./pages/PlatformSecurityDetail"));
const SafetyHub = lazy(() => import("./pages/SafetyHub"));
const SafetyVerdictDetail = lazy(() => import("./pages/SafetyVerdictDetail"));
const DataHub = lazy(() => import("./pages/DataHub"));
const PrivacyTools = lazy(() => import("./pages/TrustPages").then((m) => ({ default: m.PrivacyTools })));
const EditorialStandards = lazy(() => import("./pages/TrustPages").then((m) => ({ default: m.EditorialStandards })));
const Corrections = lazy(() => import("./pages/TrustPages").then((m) => ({ default: m.Corrections })));
const SecurityDisclosure = lazy(() => import("./pages/TrustPages").then((m) => ({ default: m.SecurityDisclosure })));
const AntiCheatTransparency = lazy(() => import("./pages/TrustPages").then((m) => ({ default: m.AntiCheatTransparency })));
const DownloadCheck = lazy(() => import("./pages/TrustPages").then((m) => ({ default: m.DownloadCheck })));
const ReportThreat = lazy(() => import("./pages/TrustPages").then((m) => ({ default: m.ReportThreat })));
const ParentsGuide = lazy(() => import("./pages/TrustPages").then((m) => ({ default: m.ParentsGuide })));

// Threat report routes
const GamerThreatReport = lazy(() => import("./pages/GamerThreatReport"));
const ThreatDetail = lazy(() => import("./pages/ThreatDetail"));

// Comparison routes
const BestCategory = lazy(() => import("./pages/BestCategory"));
const CompareHeadToHead = lazy(() => import("./pages/CompareHeadToHead"));

// Pillar Pages
const ZeroTrustArchitecture = lazy(() => import("./pages/PillarPages/ZeroTrustArchitecture"));
const GamingSecurityPillar = lazy(() => import("./pages/PillarPages/GamingSecurity"));
const AIThreatIntelligencePillar = lazy(() => import("./pages/PillarPages/AIThreatIntelligence"));

// Research & Reports
const Research = lazy(() => import("./pages/Research"));

// Comparison & Gap Analysis
const Comparisons = lazy(() => import("./pages/Comparisons"));
const KeywordGapAnalysis = lazy(() => import("./pages/KeywordGapAnalysis"));

// SEO Tools
const SEOChecklist = lazy(() => import("./pages/SEOChecklist"));

const queryClient = new QueryClient();

const App = () => (
  <EnhancedErrorBoundary>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <GA4PageTracker />
              <ChunkErrorBoundary>
              <Suspense fallback={<LoadingState />}>
                <Routes>
                    <Route path="/" element={<Index />} />
                    {/* Legacy homepage prototypes — collapse to canonical home */}
                    <Route path="/original-index" element={<Navigate to="/" replace />} />
                    <Route path="/simple" element={<Navigate to="/" replace />} />
                    <Route path="/enhanced" element={<Navigate to="/" replace />} />
                    <Route path="/enhanced-simple" element={<Navigate to="/" replace />} />
                    <Route path="/tech" element={<Tech />} />
                    <Route path="/tech/:slug" element={<ArticlePage />} />
                     <Route path="/security" element={<Security />} />
                     <Route path="/security/:slug" element={<ArticlePage />} />
                     <Route path="/gaming" element={<Gaming />} />
                    <Route path="/gaming/security-guides" element={<Navigate to="/gaming/security" replace />} />
                    <Route path="/gaming/security" element={<GamingSecurityHub />} />
                     <Route path="/gaming/:slug" element={<ArticlePage />} />
                     <Route path="/article/:slug" element={<ArticlePage />} />
                     <Route path="/news" element={<News />} />
                     {/* Legacy aliases handled by vercel.json 301 redirects */}
                     <Route path="/explore" element={<Explore />} />
                    <Route path="/topics" element={<Topics />} />
                    <Route path="/guides" element={<Guides />} />
                    <Route path="/guides/:slug" element={<GuideDetail />} />
                     <Route path="/tutorials" element={<Tutorials />} />
                     <Route path="/blog" element={<BlogSeries />} />
                     {/* Legacy aliases handled by vercel.json 301 redirects: /blog-series, /articles, /live, /ai, /security-tools */}
                     <Route path="/roadmap" element={<RoadmapV3 />} />
                    <Route path="/roadmap/:featureId" element={<RoadmapFeature />} />
                    <Route path="/breach-sim" element={<BreachSim />} />
                    <Route path="/security-score" element={<SecurityScore />} />
                    <Route path="/live-threat-dashboard" element={<LiveThreatDashboard />} />
                    {/* P0 honesty: shells redirect — no fake product surfaces in the primary graph */}
                    <Route path="/subscription" element={<Navigate to="/newsletter" replace />} />
                     <Route path="/subscription/management" element={<Navigate to="/newsletter" replace />} />
                     <Route path="/forums" element={<Navigate to="/404" replace />} />
                    <Route path="/tools/security-scanner" element={<Navigate to="/tools" replace />} />
                    <Route path="/tools" element={<ToolsHub />} />
                    <Route path="/tools/security-hub" element={<Navigate to="/tools" replace />} />
                    <Route path="/tools-old" element={<Navigate to="/tools" replace />} />
                    <Route path="/api" element={<Navigate to="/" replace />} />
                    <Route path="/mobile" element={<Navigate to="/" replace />} />
                    <Route path="/podcasts" element={<Navigate to="/" replace />} />
                    <Route path="/search" element={<AdvancedSearch />} />
                    <Route path="/live-updates" element={<LiveUpdatesFeed />} />
                     <Route path="/ai-pulse" element={<AIPulse />} />
                     <Route path="/signin/*" element={<SignInSignUp />} />
                     <Route path="/signup/*" element={<SignInSignUp />} />
                      <Route path="/newsletter/verify" element={<NewsletterVerify />} />
                      <Route path="/newsletter" element={<Newsletter />} />
                      {/* Company / legal pages */}
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/privacy" element={<Privacy />} />
                    <Route path="/terms" element={<Terms />} />
                    <Route path="/editorial" element={<Editorial />} />
                    <Route path="/methodology" element={<Methodology />} />
                    <Route path="/media" element={<Media />} />
                    <Route path="/disclosure" element={<Disclosure />} />
                    <Route path="/reviews" element={<Reviews />} />
                    <Route path="/videos" element={<Videos />} />
                    <Route path="/startups" element={<Startups />} />
                    <Route path="/quality-guidelines" element={<QualityGuidelines />} />
                    <Route path="/content-policy" element={<ContentPolicy />} />
                    <Route path="/community-guidelines" element={<CommunityGuidelines />} />
                     {/* Pillar Pages */}
                     <Route path="/pillar/zero-trust-architecture" element={<ZeroTrustArchitecture />} />
                     <Route path="/pillar/gaming-security" element={<GamingSecurityPillar />} />
                     <Route path="/pillar/ai-threat-intelligence" element={<AIThreatIntelligencePillar />} />

                     {/* Research & Reports */}
                     <Route path="/research/state-of-gaming-security-2026" element={<Research />} />

                     {/* Comparison & Gap Analysis */}
                     <Route path="/comparisons" element={<Comparisons />} />
                     <Route path="/keyword-gap-analysis" element={<KeywordGapAnalysis />} />

                     {/* SEO Tools */}
                     <Route path="/seo-checklist" element={<SEOChecklist />} />

                    {/* Utility pages */}
                    <Route path="/sitemap" element={<Sitemap />} />
                    <Route path="/nexus-intersection" element={<NexusIntersection />} />
                    {/* User account pages */}
                    <Route path="/author" element={<AuthorsIndex />} />
                    <Route path="/author/:authorSlug" element={<Author />} />
                    <Route path="/bookmarks" element={<Bookmarks />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/notifications" element={<NotificationsPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    {/* Nexus AI Features */}
                    <Route path="/tools/nexusguard" element={<NexusGuard />} />
<Route path="/tools/security-briefing" element={<SecurityBriefingRoom />} />
<Route path="/tools/vr-cyber-training" element={<VRCyberTraining />} />
                     <Route path="/tools/steam-scanner" element={<SteamScanner />} />
                     <Route path="/learn/nexus-path" element={<NexusPath />} />
                     <Route path="/pulse/nexus-pulse" element={<NexusPulse />} />
                    {/* Security Tools Suite */}
                    <Route path="/tools/ioc-lookup" element={<Navigate to="/tools" replace />} />
                    <Route path="/tools/scam-check" element={<ScamChecker />} />
                    <Route path="/tools/gaming-security-checkup" element={<GamingSecurityCheckup />} />
                    <Route path="/tools/breach-explainer" element={<BreachExplainer />} />
                    <Route path="/tools/ai-tool-finder" element={<Navigate to="/tools" replace />} />
                    <Route path="/tools/patch-risk-tracker" element={<PatchRiskTracker />} />
                    <Route path="/tools/anti-cheat-matrix" element={<AntiCheatMatrix />} />
                    <Route path="/readiness" element={<ReadinessHub />} />
                    <Route path="/readiness/:gameId" element={<ReadinessCard />} />
                    <Route path="/tools/zero-trust-quiz" element={<ZeroTrustQuiz />} />
                    <Route path="/tools/exploit-risk-meter" element={<ExploitRiskMeter />} />
                    <Route path="/tools/pc-builder" element={<PCBuilder />} />
                    <Route path="/tools/sentiment-analyzer" element={<Navigate to="/tools" replace />} />
                    <Route path="/tools/news-personalizer" element={<Navigate to="/tools" replace />} />
                    <Route path="/tools/recommendation-engine" element={<Navigate to="/tools" replace />} />
                    <Route path="/tools/threat-scanner" element={<Navigate to="/tools" replace />} />
                    <Route path="/tools/community-moderator" element={<Navigate to="/tools" replace />} />
                    <Route path="/tools/gaming-copilot" element={<GamingCopilot />} />
                    <Route path="/tools/release-predictor" element={<Navigate to="/tools" replace />} />
                    <Route path="/security-profile" element={<Navigate to="/tools/gaming-security-checkup" replace />} />
                    <Route path="/community-threats" element={<Navigate to="/threats" replace />} />
                    <Route path="/article/sim-swapping-gaming-accounts-protection" element={<Navigate to="/article/sim-swap-attack-defense-gaming-accounts" replace />} />
                    <Route path="/article/twitch-streamer-security-guide-doxxing-swatting" element={<Navigate to="/article/doxxing-swatting-protection-streamers" replace />} />
                    <Route path="/article/fake-game-cheats-malware-account-stealer" element={<Navigate to="/article/fake-game-cheats-infostealer-malware" replace />} />
                    <Route path="/article/roblox-parents-guide-account-security-safety" element={<Navigate to="/article/roblox-account-security-parental-controls" replace />} />
                    <Route path="/article/discord-malware-gamers-how-to-stay-safe" element={<Navigate to="/article/discord-token-theft-qr-login-scams" replace />} />
                    <Route path="/article/game-account-security-anti-phishing-2026-gaming-platforms" element={<Navigate to="/article/ultimate-guide-steam-xbox-playstation-discord-security" replace />} />
                    <Route path="/article/akzonobel-data-breach-targets-us-operations-supply-chain-cyberattacks-and-zero-trust-security-in-the" element={<Navigate to="/article/akzonobel-data-breach-zero-trust" replace />} />
                    <Route path="/article/crimson-collective-steals-570gb-from-red-hat-gitlab-nsa-and-dod-credentials-exposed-in-massive-repos" element={<Navigate to="/article/crimson-collective-red-hat-gitlab" replace />} />
                    <Route path="/article/icewarp-rce-vulnerability-cve-2025-14500-over-1200-email-servers-exposed-to-unauthenticated-remote-c" element={<Navigate to="/article/icewarp-rce-cve-2025-14500" replace />} />
                    <Route path="/nexus-studio" element={<Navigate to="/" replace />} />

                    {/* Recovery Hub Routes (canonical /recover) */}
                    <Route path="/recover" element={<RecoveryHub />} />
                    <Route path="/recover/:platform/:scenario" element={<RecoveryPlaybook />} />
                    <Route path="/recover/:platform" element={<RecoveryPlatform />} />
                    <Route path="/recovery" element={<Navigate to="/recover" replace />} />
                    <Route path="/recovery/:platform" element={<RedirectWithParam toPrefix="/recover" param="platform" />} />

                    {/* Games / security grades (canonical /games) */}
                    <Route path="/games" element={<GamesHub />} />
                    <Route path="/games/:game" element={<GameGradeDetail />} />
                    <Route path="/security-grades" element={<Navigate to="/games" replace />} />
                    <Route path="/security-grades/:game" element={<RedirectWithParam toPrefix="/games" param="game" />} />

                    {/* Platform + safety hubs (fixes GA4 SPA 404s from navbar Links) */}
                    <Route path="/platforms" element={<PlatformsHub />} />
                    <Route path="/platforms/:platform/security" element={<PlatformSecurityDetail />} />
                    <Route path="/safety" element={<SafetyHub />} />
                    <Route path="/safety/:slug" element={<SafetyVerdictDetail />} />
                    <Route path="/data" element={<DataHub />} />
                    <Route path="/privacy/tools" element={<PrivacyTools />} />
                    <Route path="/editorial-standards" element={<EditorialStandards />} />
                    <Route path="/corrections" element={<Corrections />} />
                    <Route path="/security-disclosure" element={<SecurityDisclosure />} />
                    <Route path="/anti-cheat" element={<AntiCheatTransparency />} />
                    <Route path="/tools/download-check" element={<DownloadCheck />} />
                    <Route path="/report" element={<ReportThreat />} />
                    <Route path="/parents" element={<ParentsGuide />} />
                    <Route path="/compare" element={<Navigate to="/comparisons" replace />} />

                    {/* Threat Report Routes */}
                    <Route path="/threats" element={<GamerThreatReport />} />
                    <Route path="/gamer-threat-report" element={<Navigate to="/threats" replace />} />
                    <Route path="/threat/:slug" element={<ThreatDetail />} />

                    {/* Comparison Routes */}
                    <Route path="/best/:category" element={<BestCategory />} />
                    <Route path="/compare/:comparisonSlug" element={<CompareHeadToHead />} />

                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
              </ChunkErrorBoundary>
            </TooltipProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </EnhancedErrorBoundary>
);

export default App;
