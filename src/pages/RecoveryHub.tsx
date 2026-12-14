import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { PlayerFunnelStrip } from '@/components/navigation/PlayerFunnelStrip';
import { MoneyHubLinks } from '@/components/navigation/MoneyHubLinks';
import { Link } from 'react-router-dom';

const PLATFORMS = [
  { slug: 'steam', name: 'Steam', description: 'Recover a hacked Steam account with official Steam Guard and Steam Support links.' },
  { slug: 'discord', name: 'Discord', description: 'Recover a hacked Discord account with official Discord support links.' },
  { slug: 'xbox', name: 'Xbox', description: 'Recover a hacked Xbox/Microsoft account with official account recovery links.' },
  { slug: 'playstation', name: 'PlayStation', description: 'Recover a hacked PlayStation Network account with official PlayStation support links.' },
  { slug: 'epic-games', name: 'Epic Games', description: 'Recover a hacked Epic Games account with official Epic support links.' },
  { slug: 'ea', name: 'EA', description: 'Recover a hacked EA account with official EA Help links.' },
  { slug: 'riot-games', name: 'Riot Games', description: 'Recover a hacked Riot Games account with official Riot support links.' },
  { slug: 'nintendo', name: 'Nintendo', description: 'Recover a hacked Nintendo Account with official Nintendo support links.' },
];

export default function RecoveryHub() {
  return (
    <Layout>
      <SEOHead
        title="Hacked Account Recovery | Steam, Discord, Xbox, PlayStation | The Grid Nexus"
        description="Step-by-step recovery guides for hacked Steam, Discord, Xbox, PlayStation, Epic, EA and Riot accounts. Official links only — we never ask for your password."
        url="https://thegridnexus.com/recover"
        type="website"
        section="recovery"
      />

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Account Recovery', href: '/recover' }]} />
        <div className="text-center mb-12">
          <h1 className="font-display font-bold text-4xl md:text-5xl mb-4 text-slate-900 dark:text-white">
            Account recovery — take back your hacked account
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            If your gaming account has been stolen, hacked or compromised, follow our verified step-by-step recovery guides. We route you to each platform's official free recovery process. Never pay a third party to recover your account.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PLATFORMS.map((p) => (
            <div key={p.slug} className="border border-border rounded-xl p-6 hover:border-tech/50 transition-all group">
              <h3 className="font-bold text-lg mb-2">{p.name} account recovery</h3>
              <p className="text-muted-foreground text-sm mb-4">{p.description}</p>
              <a
                href={`/recover/${p.slug}`}
                className="flex items-center gap-1 text-tech font-medium hover:text-tech/90 transition-colors"
              >
                View guide <span className="text-sm">→</span>
              </a>
            </div>
          ))}
        </div>

        <div className="mt-16 p-8 rounded-xl bg-muted/50 border border-border/30">
          <h2 className="font-bold text-2xl mb-4">Emergency steps if your account is being used right now</h2>
          <ol className="list-decimal list-inside space-y-3 text-muted-foreground">
            <li><strong>Secure your email first</strong> — change its password and enable 2FA; it is the key to every account.</li>
            <li><strong>Sign out all sessions</strong> on the platform to revoke a stolen login.</li>
            <li><strong>Change the account password from a clean device</strong>, then enable two-factor authentication.</li>
            <li><strong>Never pay a third party</strong> to recover your account — recovery is always free through official support.</li>
          </ol>
        </div>

        <div className="mt-12 text-center">
          <Link to="/tools/gaming-security-checkup" className="px-6 py-3 bg-tech text-white rounded-lg font-medium hover:bg-tech/90 transition-colors">
            Run the gaming security checkup →
          </Link>
        </div>

        <MoneyHubLinks current="/recover" />
        <PlayerFunnelStrip current="/recover" />
      </div>
    </Layout>
  );
}
