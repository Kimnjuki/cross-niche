import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { listReadinessCards } from '@/lib/antiCheat/readinessCards';
import { ChevronRight, Shield } from 'lucide-react';

const CARDS = listReadinessCards();

export default function ReadinessHub() {
  return (
    <Layout>
      <SEOHead
        title="New-Game Security Readiness Cards | The Grid Nexus"
        description="Pre-launch and day-one security readiness cards: anti-cheat gates, Secure Boot/TPM, known errors, scam risks, and official recovery links — document-based, no credentials."
        keywords={[
          'game security readiness',
          'anti-cheat requirements',
          'secure boot games',
          'TPM 2.0 gaming',
          'day one security checklist',
        ]}
        canonical="https://thegridnexus.com/readiness"
        type="website"
      />

      <div className="container mx-auto px-4 py-10 max-w-5xl">
        <header className="mb-10">
          <div className="inline-flex items-center gap-2 text-sm text-gaming mb-3">
            <Shield className="h-4 w-4" />
            Security Readiness Cards
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight mb-3">
            Know the gates before launch day
          </h1>
          <p className="text-muted-foreground max-w-2xl">
            Each card summarizes anti-cheat hardware gates, known error codes, account risks, and
            official sources for a major title. Document-based — not a live PC scan or safety
            certification.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/tools/anti-cheat-matrix">Run interactive matrix scan</Link>
            </Button>
            <Button asChild variant="outline">
              <a href="/data/anti-cheat-matrix.json">Download matrix JSON</a>
            </Button>
          </div>
        </header>

        <div className="grid gap-3 sm:grid-cols-2">
          {CARDS.map((card) => (
            <Link
              key={card.id}
              to={`/readiness/${card.id}`}
              className="rounded-xl border p-4 hover:border-gaming/50 hover:bg-gaming/5 transition-colors group"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <h2 className="font-semibold leading-tight group-hover:text-gaming transition-colors">
                    {card.title}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {card.publisher} · {card.releaseStatus}
                    {card.enforcementScope
                      ? ` · ${card.enforcementScope.replace(/_/g, ' ')}`
                      : ''}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {card.antiCheat.map((ac) => (
                  <Badge key={ac} variant="secondary" className="text-[10px] font-mono">
                    {ac}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-3 line-clamp-2">
                {card.windowsGates
                  .slice(0, 3)
                  .map((g) => `${g.label}: ${g.value}`)
                  .join(' · ') || 'Requirements unverified'}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </Layout>
  );
}
