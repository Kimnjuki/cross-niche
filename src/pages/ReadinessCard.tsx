import { Link, useParams } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getReadinessCard } from '@/lib/antiCheat/readinessCards';
import { ArrowLeft, ExternalLink, Shield } from 'lucide-react';

export default function ReadinessCardPage() {
  const { gameId = '' } = useParams<{ gameId: string }>();
  const card = getReadinessCard(gameId);

  if (!card) {
    return (
      <Layout>
        <SEOHead
          title="Readiness Card Not Found | The Grid Nexus"
          description="That security readiness card is not in the launch-scope matrix yet."
          url="https://thegridnexus.com/readiness"
          type="website"
          noindex
        />
        <div className="container mx-auto px-4 py-16 max-w-2xl text-center">
          <h1 className="text-2xl font-bold mb-3">Card not found</h1>
          <p className="text-muted-foreground mb-6">
            We only publish readiness cards for titles in the Anti-Cheat Compatibility Matrix.
          </p>
          <Button asChild>
            <Link to="/readiness">Browse readiness cards</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const title = `${card.title} Readiness Card | The Grid Nexus`;
  const description = `${card.title} day-one security readiness: ${card.antiCheat.join(', ')} gates, Secure Boot/TPM, known errors, and official sources. Document-based, not a live scan.`;

  return (
    <Layout>
      <SEOHead
        title={title}
        description={description}
        keywords={[
          card.title,
          'security readiness',
          'secure boot',
          'TPM 2.0',
          ...card.antiCheat,
        ]}
        canonical={`https://thegridnexus.com/readiness/${card.id}`}
        type="article"
      />

      <article className="container mx-auto px-4 py-10 max-w-3xl">
        <Link
          to="/readiness"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          All readiness cards
        </Link>

        <header className="mb-8">
          <div className="inline-flex items-center gap-2 text-sm text-gaming mb-3">
            <Shield className="h-4 w-4" />
            Security Readiness Card
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight mb-2">
            {card.title}
          </h1>
          <p className="text-muted-foreground">
            {card.publisher} · {card.releaseStatus} · updated {card.lastUpdated}
          </p>
          <div className="flex flex-wrap gap-1.5 mt-3">
            {card.antiCheat.map((ac) => (
              <Badge key={ac} variant="secondary" className="font-mono text-xs">
                {ac}
              </Badge>
            ))}
            {card.enforcementScope && (
              <Badge variant="outline" className="text-xs">
                {card.enforcementScope.replace(/_/g, ' ')}
              </Badge>
            )}
          </div>
          {card.enforcementNotes && (
            <p className="mt-4 text-sm border-l-2 border-gaming/40 pl-3 text-muted-foreground">
              {card.enforcementNotes}
            </p>
          )}
        </header>

        <section className="mb-8">
          <h2 className="font-semibold text-lg mb-3">Windows hardware gates</h2>
          <dl className="grid gap-2 sm:grid-cols-2">
            {card.windowsGates.map((g) => (
              <div key={g.label} className="rounded-lg border p-3">
                <dt className="text-xs text-muted-foreground">{g.label}</dt>
                <dd className="text-sm font-medium mt-0.5">{g.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border p-4">
            <h2 className="font-semibold mb-2">Linux</h2>
            <p className="text-sm text-muted-foreground">{card.linuxSupport}</p>
          </div>
          <div className="rounded-lg border p-4">
            <h2 className="font-semibold mb-2">Steam Deck</h2>
            <p className="text-sm text-muted-foreground">{card.steamDeckSupport}</p>
          </div>
        </section>

        {card.knownErrors.length > 0 && (
          <section className="mb-8">
            <h2 className="font-semibold text-lg mb-3">Known error codes</h2>
            <ul className="space-y-2">
              {card.knownErrors.map((e) => (
                <li key={e.code} className="rounded-lg border p-3 text-sm">
                  <span className="font-mono font-medium">{e.code}</span>
                  <span className="text-muted-foreground"> — {e.meaning}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mb-8">
          <h2 className="font-semibold text-lg mb-3">Risk signals</h2>
          <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
            {card.riskSignals.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="font-semibold text-lg mb-3">Recommended actions</h2>
          <ol className="list-decimal pl-5 space-y-1 text-sm">
            {card.recommendedActions.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
        </section>

        {card.accountAdvice.length > 0 && (
          <section className="mb-8">
            <h2 className="font-semibold text-lg mb-3">Account & recovery</h2>
            <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
              {card.accountAdvice.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </section>
        )}

        {card.officialSources.length > 0 && (
          <section className="mb-8">
            <h2 className="font-semibold text-lg mb-3">Official sources</h2>
            <ul className="space-y-2">
              {card.officialSources.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-gaming hover:underline"
                  >
                    {s.label}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <span className="text-xs text-muted-foreground ml-2">
                    verified {s.verifiedAt} · {s.status}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="flex flex-wrap gap-3 pt-2 border-t">
          <Button asChild>
            <Link to={card.matrixHref}>Run personalized readiness scan</Link>
          </Button>
          {(card.id === 'cs2' || card.id === 'warzone' || card.id === 'valorant' || card.id === 'fortnite' || card.id === 'apex-legends' || card.id === 'league-of-legends' || card.id === 'pubg' || card.id === 'escape-from-tarkov' || card.id === 'destiny-2' || card.id === 'rust' || card.id === 'lost-ark' || card.id === 'overwatch-2' || card.id === 'rocket-league' || card.id === 'helldivers-2' || card.id === 'gta-online' || card.id === 'world-of-warcraft' || card.id === 'diablo-4' || card.id === 'final-fantasy-xiv' || card.id === 'path-of-exile-2' || card.id === 'warframe' || card.id === 'genshin-impact' || card.id === 'roblox' || card.id === 'minecraft') && (
            <Button asChild variant="outline">
              <Link to={`/games/${card.id === 'cs2' ? 'counter-strike-2' : card.id === 'warzone' ? 'call-of-duty' : card.id}`}>
                {card.title} security grade
              </Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link to="/guides/enable-tpm-2-0-and-secure-boot-gaming-pc">TPM / Secure Boot guide</Link>
          </Button>
        </div>

        <p className="text-xs text-muted-foreground mt-8">
          Launchers: {card.launchers.join(', ')}. Requirements change — re-check official sources
          before relying on this card.
        </p>
      </article>
    </Layout>
  );
}
