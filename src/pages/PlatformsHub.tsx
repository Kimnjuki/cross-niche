import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { PlayerFunnelStrip } from '@/components/navigation/PlayerFunnelStrip';
import { Link } from 'react-router-dom';
import platformData from '@/data/platform-security.json';

type Platform = (typeof platformData.platforms)[number];

export default function PlatformsHub() {
  const platforms = platformData.platforms as Platform[];

  return (
    <Layout>
      <SEOHead
        title="Platform Security Hubs | Steam, Discord, Xbox & More | The Grid Nexus"
        description="Platform-by-platform directory of official domains, two-factor authentication, recovery workflows, and scam patterns that target players."
        url="https://thegridnexus.com/platforms"
        type="website"
        section="platforms"
      />

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Platform Security', href: '/platforms' }]} />
        <div className="text-center mb-12">
          <h1 className="font-display font-bold text-4xl md:text-5xl mb-4 text-slate-900 dark:text-white">
            Platform security hubs
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Official domains, MFA options, recovery paths, and scam patterns for the accounts players actually use.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {platforms.map((p) => (
            <div key={p.slug} className="border border-border rounded-xl p-6 hover:border-tech/50 transition-all">
              <h2 className="font-bold text-lg mb-2">{p.name} account security</h2>
              <p className="text-sm text-muted-foreground mb-3">{p.mfaNote}</p>
              <p className="text-xs text-muted-foreground mb-4">
                Official: {p.officialDomains.join(', ')}
              </p>
              <div className="flex flex-wrap gap-3 text-sm">
                <a href={`/platforms/${p.slug}/security`} className="text-tech font-medium hover:underline">
                  Security hub →
                </a>
                <Link to={`/recover/${p.slug}`} className="text-muted-foreground hover:text-tech">
                  Recovery →
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-4 justify-center text-sm">
          <Link to="/recover" className="text-tech hover:underline">Account recovery navigator</Link>
          <Link to="/tools/scam-check" className="text-tech hover:underline">Scam checker</Link>
          <Link to="/tools/gaming-security-checkup" className="text-tech hover:underline">Security checkup</Link>
        </div>

        <PlayerFunnelStrip current="/platforms" />
      </div>
    </Layout>
  );
}
