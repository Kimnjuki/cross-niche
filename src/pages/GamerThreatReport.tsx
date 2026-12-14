import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { PlayerFunnelStrip } from '@/components/navigation/PlayerFunnelStrip';
import { MoneyHubLinks } from '@/components/navigation/MoneyHubLinks';
import { Link } from 'react-router-dom';
import threatData from '@/data/gamer-threats.json';

type Threat = (typeof threatData.threats)[number];

function impactTier(score: number) {
  if (score >= 80) return { label: 'Act now', className: 'text-rose-400 border-rose-400/20' };
  if (score >= 60) return { label: 'Patch soon', className: 'text-orange-400 border-orange-400/20' };
  if (score >= 35) return { label: 'Monitor', className: 'text-yellow-400 border-yellow-400/20' };
  return { label: 'Low relevance', className: 'text-slate-400 border-slate-400/20' };
}

export default function GamerThreatReport() {
  const threats = (threatData.threats as Threat[])
    .slice()
    .sort((a, b) => b.gamerImpactScore - a.gamerImpactScore)
    .slice(0, 12);
  const actNow = (threatData.threats as Threat[]).filter((t) => t.gamerImpactScore >= 80).length;

  return (
    <Layout>
      <SEOHead
        title="Gamer Threat Report | Weekly Gaming Security Threats | The Grid Nexus"
        description="Weekly gamer threat report — actively exploited vulnerabilities affecting Windows, Chrome, GPU drivers and game platforms, ranked by gamer impact with CVE IDs and fixes."
        url="https://thegridnexus.com/threats"
        type="website"
        section="threats"
      />

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Gamer Threat Report', href: '/threats' }]} />
        <div className="text-center mb-12">
          <h1 className="font-display font-bold text-4xl md:text-5xl mb-4 text-slate-900 dark:text-white">
            Gamer threat report — threats that affect players
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Actively-exploited vulnerabilities that affect gamers, triaged by gamer impact instead of raw CVSS score. CVE IDs, platform tags, and plain-language next steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          <div className="bg-muted/50 p-6 rounded-xl border border-border/30">
            <div className="text-2xl font-bold mb-1">{threatData.meta.count}</div>
            <div className="text-sm text-muted-foreground">Tracked threats</div>
          </div>
          <div className="bg-muted/50 p-6 rounded-xl border border-border/30">
            <div className="text-2xl font-bold text-rose-400 mb-1">{actNow}</div>
            <div className="text-sm text-muted-foreground">Act-now tier</div>
          </div>
          <div className="bg-muted/50 p-6 rounded-xl border border-border/30">
            <div className="text-2xl font-bold text-tech mb-1">CISA KEV</div>
            <div className="text-sm text-muted-foreground">Source catalog</div>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="font-bold text-2xl mb-6">Highest-impact threats</h2>
          <div className="space-y-4">
            {threats.map((t) => {
              const cve = t.cveIds?.[0] ?? 'CVE pending';
              const tier = impactTier(t.gamerImpactScore);
              return (
                <div key={`${cve}-${t.title}`} className="border border-border rounded-xl p-6 hover:border-tech/50 transition-colors">
                  <div className="flex items-start justify-between mb-2 gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold border ${tier.className}`}>
                        {tier.label}
                      </span>
                      <span className="text-2xl font-mono font-bold">{t.gamerImpactScore}</span>
                    </div>
                    <span className="text-xs font-mono text-tech shrink-0">{cve}</span>
                  </div>
                  <h3 className="font-bold text-lg mb-2">{t.title}</h3>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {t.gamingPlatforms.map((p) => (
                      <span key={p} className="text-xs px-2 py-1 rounded bg-muted border border-border/30 text-muted-foreground">
                        {p}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{t.description}</p>
                  {t.url && (
                    <a
                      href={t.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-tech hover:underline"
                    >
                      Official advisory →
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-muted/50 p-8 rounded-xl border border-border/30">
          <h2 className="font-bold text-xl mb-4">How we score</h2>
          <p className="text-muted-foreground mb-4">
            The <strong className="text-tech">Gamer Impact Score</strong> (0–100) combines exploitation confidence, attack reach, user interaction, platform gamer share, gaming-surface relevance, and recency.
            Tiers: <strong className="text-rose-400">Act now</strong> 80–100 · <strong className="text-orange-400">Patch soon</strong> 60–79 · <strong className="text-yellow-400">Monitor</strong> 35–59 · <strong className="text-slate-400">Low relevance</strong> 0–34.
          </p>
          <p className="text-sm text-muted-foreground">
            Scores are a heuristic based on public CISA KEV data — not a substitute for the vendor advisory.
            <Link to="/methodology" className="text-tech hover:underline ml-1">Full methodology</Link>.
          </p>
        </div>

        <div className="mt-12 flex flex-wrap gap-3 justify-center">
          <Link to="/tools/scam-check" className="px-6 py-3 bg-tech text-white rounded-lg font-medium hover:bg-tech/90 transition-colors">
            Check a suspicious link →
          </Link>
          <Link to="/tools/gaming-security-checkup" className="px-6 py-3 border border-border rounded-lg font-medium hover:border-tech transition-colors">
            Run security checkup →
          </Link>
          <Link to="/recover" className="px-6 py-3 border border-border rounded-lg font-medium hover:border-tech transition-colors">
            Account recovery →
          </Link>
        </div>

        <MoneyHubLinks current="/threats" />
        <PlayerFunnelStrip current="/threats" />
      </div>
    </Layout>
  );
}
