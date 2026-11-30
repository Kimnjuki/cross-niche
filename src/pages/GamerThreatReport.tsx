import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Link } from 'react-router-dom';

export default function GamerThreatReport() {
  return (
    <Layout>
      <SEOHead
        title="Gamer Threat Report | Weekly Gaming Security Threats | The Grid Nexus"
        description="Weekly gamer threat report — actively exploited vulnerabilities affecting Windows, Chrome, GPU drivers and game platforms, ranked by gamer impact with CVE IDs and fixes."
        url="https://thegridnexus.com/gamer-threat-report"
        type="website"
        section="threats"
      />

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="text-center mb-12">
          <h1 className="font-display font-bold text-4xl md:text-5xl mb-4 text-slate-900">
            Gamer threat report — threats that affect players
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Actively-exploited vulnerabilities that affect gamers, triaged by gamer impact instead of raw CVSS score. Weekly updates with CVE IDs, platform tags, dates and plain-language fixes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          <div className="bg-muted/50 p-6 rounded-xl border border-border/30">
            <div className="text-2xl font-bold text-slate-900 mb-1">60+</div>
            <div className="text-sm text-muted-foreground">Tracked threats</div>
          </div>
          <div className="bg-muted/50 p-6 rounded-xl border border-border/30">
            <div className="text-2xl font-bold text-emerald-400 mb-1">12</div>
            <div className="text-sm text-muted-foreground">Added in 7 days</div>
          </div>
          <div className="bg-muted/50 p-6 rounded-xl border border-border/30">
            <div className="text-2xl font-bold text-rose-400 mb-1">8</div>
            <div className="text-sm text-muted-foreground">Act-now tier</div>
          </div>
          <div className="bg-muted/50 p-6 rounded-xl border border-border/30">
            <div className="text-2xl font-bold text-purple-400 mb-1">24</div>
            <div className="text-sm text-muted-foreground">Gaming-specific</div>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="font-bold text-2xl mb-6">Highest-impact threats</h2>
          <div className="space-y-4">
            {[
              {
                cve: 'CVE-2026-XXXX',
                title: 'Windows Print Spooler Remote Code Execution',
                severity: 'Critical',
                score: 98,
                platforms: ['Windows', 'PC Gaming'],
                action: 'Apply security update immediately via Windows Update',
              },
              {
                cve: 'CVE-2026-XXXX',
                title: 'Chrome V8 Engine Type Confusion',
                severity: 'High',
                score: 85,
                platforms: ['Windows', 'Mac', 'Linux'],
                action: 'Update Chrome to the latest version',
              },
              {
                cve: 'CVE-2026-XXXX',
                title: 'NVIDIA GPU Driver Privilege Escalation',
                severity: 'High',
                score: 82,
                platforms: ['Windows', 'Linux'],
                action: 'Update NVIDIA graphics drivers',
              },
            ].map((t, i) => (
              <div key={i} className="border border-border rounded-xl p-6 hover:border-tech/50 transition-colors group">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-bold ${t.score >= 80 ? 'text-rose-400 border border-rose-400/20' : 'text-emerald-400 border border-emerald-400/20'}`}
                    >
                      {t.severity}
                    </span>
                    <span className="text-2xl font-mono font-bold text-slate-900">{t.score}</span>
                  </div>
                  <span className="text-xs font-mono text-tech">{t.cve}</span>
                </div>
                <h3 className="font-bold text-lg mb-2">{t.title}</h3>
                <div className="flex flex-wrap gap-2 mb-3">
                  {t.platforms.map((p, j) => (
                    <span key={j} className="text-xs px-2 py-1 rounded bg-muted border border-border/30 text-muted-foreground">
                      {p}
                    </span>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  <strong className="text-tech">What to do:</strong> {t.action}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-muted/50 p-8 rounded-xl border border-border/30">
          <h2 className="font-bold text-xl mb-4">How we score</h2>
          <p className="text-muted-foreground mb-4">
            The <strong className="text-tech">Gamer Impact Score</strong> (0–100) combines six transparent factors:
            exploitation confidence, attack reach, user interaction, platform gamer share, gaming-surface relevance,
            and recency. Tiers: <strong className="text-rose-400">Act now</strong> 80–100 · <strong className="text-orange-400">Patch soon</strong> 60–79 · <strong className="text-yellow-400">Monitor</strong> 35–59 · <strong className="text-slate-400">Low relevance</strong> 0–34.
          </p>
          <p className="text-sm text-muted-foreground">
            Scores are a heuristic based on public CISA KEV data — not a substitute for the vendor advisory. Verify before acting.
            <Link to="/methodology" className="text-tech hover:underline ml-1">Full methodology</Link>.
          </p>
        </div>

        <div className="mt-12 text-center">
          <Link to="/tools/threat-scanner" className="px-6 py-3 bg-tech text-white rounded-lg font-medium hover:bg-tech/90 transition-colors">
            Use the Threat Scanner →
          </Link>
        </div>
      </div>
    </Layout>
  );
}
