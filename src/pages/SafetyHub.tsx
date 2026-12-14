import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { PlayerFunnelStrip } from '@/components/navigation/PlayerFunnelStrip';
import { MoneyHubLinks } from '@/components/navigation/MoneyHubLinks';
import { Link } from 'react-router-dom';
import safetyData from '@/data/safety-verdicts.json';

type Verdict = (typeof safetyData.verdicts)[number];

const VERDICT_STYLES: Record<string, string> = {
  safe: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  cautious: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  avoid: 'bg-red-500/15 text-red-400 border-red-500/30',
};

export default function SafetyHub() {
  const verdicts = safetyData.verdicts as Verdict[];

  return (
    <Layout>
      <SEOHead
        title="Is It Safe? Gamer Safety Console | The Grid Nexus"
        description="Evidence-based safety verdicts for mod sites, key resellers, skin traders, free cheats, and common gaming scam categories."
        url="https://thegridnexus.com/safety"
        type="website"
        section="safety"
      />

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Is it safe?', href: '/safety' }]} />
        <div className="text-center mb-12">
          <h1 className="font-display font-bold text-4xl md:text-5xl mb-4 text-slate-900 dark:text-white">
            Check gaming safety. Act in minutes.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Category-level verdicts for the downloads, trades, and services gamers get asked about most. Not a live scan of your device.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          <a
            href="/recover"
            className="p-5 rounded-xl border border-red-500/30 bg-red-500/5 hover:border-red-500/50 transition-colors"
          >
            <h2 className="font-bold text-white mb-1">My account may be hacked</h2>
            <p className="text-sm text-muted-foreground">Recover it platform by platform before the attacker locks you out.</p>
          </a>
          <Link
            to="/tools/scam-check"
            className="p-5 rounded-xl border border-amber-500/30 bg-amber-500/5 hover:border-amber-500/50 transition-colors"
          >
            <h2 className="font-bold text-white mb-1">Got a suspicious link or DM?</h2>
            <p className="text-sm text-muted-foreground">Paste it into the scam checker before you click or reply.</p>
          </Link>
        </div>

        <div className="space-y-3">
          {verdicts.map((v) => (
            <a
              key={v.slug}
              href={`/safety/${v.slug}`}
              className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border border-border hover:border-tech/40 transition-colors"
            >
              <span
                className={`shrink-0 inline-flex px-2.5 py-1 rounded-full text-xs font-semibold border uppercase tracking-wide ${VERDICT_STYLES[v.verdict] ?? VERDICT_STYLES.cautious}`}
              >
                {v.verdict}
              </span>
              <div className="min-w-0">
                <h2 className="font-semibold text-foreground">{v.assetName}</h2>
                <p className="text-sm text-muted-foreground line-clamp-2">{v.summary}</p>
              </div>
            </a>
          ))}
        </div>

        <MoneyHubLinks current="/safety" />
        <PlayerFunnelStrip current="/safety" />
      </div>
    </Layout>
  );
}
