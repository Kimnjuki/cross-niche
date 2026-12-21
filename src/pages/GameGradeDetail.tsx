import { useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { PlayerFunnelStrip } from '@/components/navigation/PlayerFunnelStrip';
import { useParams, Link } from 'react-router-dom';
import gameLibrary from '@/data/game-library.json';
import { getReadinessCard } from '@/lib/antiCheat/readinessCards';
import { optimizeMetaDescription } from '@/lib/seoUtils';

type GameRecord = {
  slug: string;
  name: string;
  securityGrade: string;
  securityNotes?: string;
  platforms?: string[];
  genres?: string[];
  publisher?: string;
  releaseYear?: number;
  approximateCostUSD?: number;
};

const GAMES = gameLibrary.games as GameRecord[];

const GRADE_COLORS: Record<string, string> = {
  A: '#22c55e',
  B: '#a3e635',
  C: '#facc15',
  D: '#fb923c',
  F: '#f87171',
};

const READINESS_BY_GAME: Record<string, string> = {
  'counter-strike-2': 'cs2',
  'call-of-duty': 'warzone',
};

const RECOVER_BY_GAME: Record<string, string> = {
  steam: 'steam',
  discord: 'discord',
  fortnite: 'epic-games',
  valorant: 'riot-games',
  'league-of-legends': 'riot-games',
  'apex-legends': 'ea',
  xbox: 'xbox',
  'playstation-network': 'playstation',
  'nintendo-switch-online': 'nintendo',
  'counter-strike-2': 'steam',
  minecraft: 'xbox',
};

const PLATFORM_BY_GAME: Record<string, string> = {
  steam: 'steam',
  discord: 'discord',
  fortnite: 'epic-games',
  valorant: 'riot-games',
  'league-of-legends': 'riot-games',
  'apex-legends': 'ea',
  xbox: 'xbox',
  'playstation-network': 'playstation',
  'nintendo-switch-online': 'nintendo',
  'counter-strike-2': 'steam',
  minecraft: 'xbox',
};

function verdictFor(grade: string) {
  if (grade === 'A') return 'Strong documented protections';
  if (grade === 'B') return 'Good documented protections';
  return 'Documented gaps to address';
}

export default function GameGradeDetail() {
  const { game = '' } = useParams();
  const details = GAMES.find((item) => item.slug === game);
  const grade = details?.securityGrade || 'C';
  const notes = details
    ? details.securityNotes || `${details.name} security guidance is document-based. Enable the strongest 2FA the publisher offers.`
    : '';
  const pageUrl = details ? `https://thegridnexus.com/games/${details.slug}` : 'https://thegridnexus.com/games';

  useEffect(() => {
    if (!details) {
      document.getElementById('game-grade-schema')?.remove();
      return;
    }
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': ['VideoGame', 'SoftwareApplication'],
      '@id': `${pageUrl}#game`,
      name: details.name,
      url: pageUrl,
      description: notes,
      genre: details.genres || [],
      gamePlatform: (details.platforms || []).join(', '),
      publisher: details.publisher ? { '@type': 'Organization', name: details.publisher } : undefined,
      datePublished: details.releaseYear ? String(details.releaseYear) : undefined,
      applicationCategory: 'GameApplication',
      operatingSystem: (details.platforms || []).join(', ') || 'Windows',
      offers: {
        '@type': 'Offer',
        price: typeof details.approximateCostUSD === 'number' ? details.approximateCostUSD : 0,
        priceCurrency: 'USD',
      },
      additionalProperty: [
        { '@type': 'PropertyValue', name: 'Nexus Security Grade', value: grade },
        { '@type': 'PropertyValue', name: 'Assessment basis', value: 'Documented security controls and breach history — not a safety certification' },
        { '@type': 'PropertyValue', name: 'Methodology', value: 'https://thegridnexus.com/methodology' },
      ],
    };
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'game-grade-schema';
    script.text = JSON.stringify(jsonLd);
    document.getElementById('game-grade-schema')?.remove();
    document.head.appendChild(script);
    return () => {
      document.getElementById('game-grade-schema')?.remove();
    };
  }, [details, grade, notes, pageUrl]);

  if (!details) {
    return (
      <Layout>
        <SEOHead title="Page Not Found | The Grid Nexus" description="The page you are looking for does not exist." url="https://thegridnexus.com/games" type="website" noindex />
        <div className="container mx-auto px-4 py-12 max-w-3xl">
          <h1 className="font-display font-bold text-4xl mb-4">Game not found</h1>
          <p className="text-muted-foreground mb-4">The security grade page you requested is not available.</p>
          <Link to="/games" className="text-tech hover:underline">Browse all grades →</Link>
        </div>
      </Layout>
    );
  }

  const readinessId = READINESS_BY_GAME[details.slug] || details.slug;
  const hasReadiness = Boolean(getReadinessCard(readinessId));
  const recoverSlug = RECOVER_BY_GAME[details.slug];
  const platformSlug = PLATFORM_BY_GAME[details.slug];

  return (
    <Layout>
      <SEOHead
        title={`${details.name} Security Grade ${grade} | The Grid Nexus`}
        description={optimizeMetaDescription(`${details.name} security grade ${grade}. ${notes}`, 155)}
        url={pageUrl}
        type="website"
        section="games"
      />

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="flex items-center gap-2 mb-6">
          <Link to="/games" className="text-sm text-muted-foreground hover:text-tech transition-colors">
            Security Grades
          </Link>
          <span className="text-sm text-muted-foreground">/</span>
          <span className="text-sm font-medium">{details.name}</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/3">
            <div className="flex items-center gap-4 mb-8">
              <span
                className="px-4 py-2 rounded-full text-2xl font-bold text-black"
                style={{ backgroundColor: GRADE_COLORS[grade] || GRADE_COLORS.C }}
              >
                {grade}
              </span>
              <div>
                <h1 className="font-display font-bold text-3xl mb-1">{details.name}</h1>
                <p className="text-muted-foreground text-sm">{verdictFor(grade)}</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="border border-border rounded-xl p-6">
                <h2 className="font-bold text-lg mb-4">Security notes</h2>
                <p className="text-muted-foreground">{notes}</p>
              </div>

              <div className="border border-border rounded-xl p-6">
                <h2 className="font-bold text-lg mb-4">Platforms</h2>
                <p className="text-muted-foreground">{(details.platforms ?? []).join(', ') || 'See publisher documentation'}</p>
              </div>
            </div>
          </div>

          <div className="lg:w-2/3">
            <div className="border border-border rounded-xl p-6">
              <h2 className="font-bold text-lg mb-4">Protect your account</h2>
              <ol className="list-decimal list-inside space-y-4 text-muted-foreground">
                <li><strong>Enable two-factor authentication.</strong> Use an authenticator app rather than SMS where possible.</li>
                <li><strong>Use a unique password.</strong> Never reuse passwords across gaming platforms.</li>
                <li><strong>Only download from official stores.</strong> Avoid free-currency or free-skins sites that bundle malware.</li>
                <li><strong>Save your recovery codes.</strong> Store them offline in a secure location.</li>
                <li><strong>Review linked accounts.</strong> Remove any unfamiliar console or platform connections.</li>
              </ol>
            </div>

            <div className="mt-6 border border-border rounded-xl p-6">
              <h2 className="font-bold text-lg mb-4">Related resources</h2>
              <div className="space-y-3">
                {hasReadiness && (
                  <Link to={`/readiness/${readinessId}`} className="flex items-center gap-2 text-tech font-medium hover:underline">
                    {details.name} pre-play readiness card →
                  </Link>
                )}
                {recoverSlug && (
                  <>
                    <Link to={`/recover/${recoverSlug}`} className="flex items-center gap-2 text-tech font-medium hover:underline">
                      {details.name} account recovery →
                    </Link>
                    <Link to={recoverSlug === 'nintendo' ? '/recover/nintendo/account-stolen' : `/recover/${recoverSlug}/account-stolen`} className="flex items-center gap-2 text-tech font-medium hover:underline">
                      Account stolen recovery →
                    </Link>
                  </>
                )}
                {platformSlug && (
                  <Link to={`/platforms/${platformSlug}/security`} className="flex items-center gap-2 text-tech font-medium hover:underline">
                    Platform security hub →
                  </Link>
                )}
                <Link to="/recover" className="flex items-center gap-2 text-tech font-medium hover:underline">
                  All account recovery guides →
                </Link>
                <Link to="/tools/gaming-security-checkup" className="flex items-center gap-2 text-tech font-medium hover:underline">
                  Run security checkup →
                </Link>
                <Link to="/tools/scam-check" className="flex items-center gap-2 text-tech font-medium hover:underline">
                  Check a suspicious link →
                </Link>
                <Link to="/methodology" className="flex items-center gap-2 text-tech font-medium hover:underline">
                  View grading methodology →
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 p-8 rounded-xl bg-muted/50 border border-border/30">
          <h2 className="font-bold text-lg mb-4">Important disclaimer</h2>
          <p className="text-muted-foreground text-sm">
            This security grade is document-based guidance based on published information about two-factor authentication support, breach history, and documented protections. It is not a safety certification, not a live scan of your device or account, and does not guarantee that your account cannot be compromised. Always follow official platform guidance and practice good security hygiene.
          </p>
        </div>

        <PlayerFunnelStrip current="/games" />
      </div>
    </Layout>
  );
}
