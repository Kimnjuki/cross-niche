import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { PlayerFunnelStrip } from '@/components/navigation/PlayerFunnelStrip';
import { Link, useParams } from 'react-router-dom';
import playbookData from '@/data/recovery-playbooks.json';

const SCENARIO_SLUGS = [
  { slug: 'account-stolen', label: 'Account stolen' },
  { slug: 'unauthorized-purchase', label: 'Unauthorized purchase' },
  { slug: 'suspicious-session', label: 'Suspicious session' },
  { slug: 'suspected-malware', label: 'Suspected malware' },
  { slug: 'email-changed', label: 'Email changed' },
  { slug: 'lost-authenticator', label: 'Lost authenticator' },
  { slug: 'lost-linked-email', label: 'Lost linked email' },
  { slug: 'scam-recovery-contact', label: 'Scam recovery contact' },
] as const;

const PLATFORM_INFO: Record<
  string,
  { name: string; description: string; supportUrl: string; supportLabel: string; gradeHref: string }
> = {
  steam: {
    name: 'Steam',
    description: 'Recover a hacked Steam account with official Steam Guard and Steam Support links.',
    supportUrl: 'https://help.steampowered.com/en/',
    supportLabel: 'Go to official Steam support',
    gradeHref: '/games/steam',
  },
  discord: {
    name: 'Discord',
    description: 'Recover a hacked Discord account with official Discord support links.',
    supportUrl: 'https://support.discord.com/hc/en-us/articles/24160905919511-My-Discord-Account-was-Hacked-or-Compromised',
    supportLabel: 'Go to official Discord support',
    gradeHref: '/games/discord',
  },
  xbox: {
    name: 'Xbox',
    description: 'Recover a hacked Xbox/Microsoft account with official account recovery links.',
    supportUrl: 'https://account.live.com/acsr',
    supportLabel: 'Go to official Microsoft account recovery',
    gradeHref: '/games/xbox',
  },
  playstation: {
    name: 'PlayStation',
    description: 'Recover a hacked PlayStation Network account with official PlayStation support links.',
    supportUrl: 'https://www.playstation.com/en-us/support/account/recover-account/',
    supportLabel: 'Go to official PlayStation support',
    gradeHref: '/games/playstation-network',
  },
  'epic-games': {
    name: 'Epic Games',
    description: 'Recover a hacked Epic Games account with official Epic support links.',
    supportUrl: 'https://www.epicgames.com/help/c-Category_EpicAccount/c-AccountSecurity?lang=en-US',
    supportLabel: 'Go to official Epic Games support',
    gradeHref: '/games/fortnite',
  },
  ea: {
    name: 'EA',
    description: 'Recover a hacked EA account with official EA Help links.',
    supportUrl: 'https://help.ea.com/en/help/account/secure-hacked-ea-account/',
    supportLabel: 'Go to official EA Help',
    gradeHref: '/games/apex-legends',
  },
  'riot-games': {
    name: 'Riot Games',
    description: 'Recover a hacked Riot Games account with official Riot support links.',
    supportUrl: 'https://recovery.riotgames.com/',
    supportLabel: 'Go to official Riot recovery',
    gradeHref: '/games/valorant',
  },
  nintendo: {
    name: 'Nintendo',
    description: 'Recover a hacked Nintendo Account with official Nintendo support links.',
    supportUrl: 'https://accounts.nintendo.com/password/forgot',
    supportLabel: 'Go to official Nintendo account recovery',
    gradeHref: '/games/nintendo-switch-online',
  },
};

export default function RecoveryPlatform() {
  const { platform } = useParams();
  const info = PLATFORM_INFO[platform ?? ''];
  const availableScenarios = SCENARIO_SLUGS.filter((s) =>
    platform === 'nintendo'
      ? s.slug === 'account-stolen'
      : playbookData.pages.some(
          (page) => page.platform.slug === platform && page.playbook.scenario === s.slug,
        ),
  );

  if (!info) {
    return (
      <Layout>
        <SEOHead title="Page Not Found | The Grid Nexus" description="The page you are looking for does not exist." url="https://thegridnexus.com/recover" type="website" />
        <div className="container mx-auto px-4 py-12 max-w-3xl">
          <h1 className="font-display font-bold text-4xl mb-4">Platform not found</h1>
          <p className="text-muted-foreground mb-4">The recovery platform you requested is not available.</p>
          <Link to="/recover" className="text-tech hover:underline">Browse all recovery guides →</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEOHead
        title={`${info.name} Account Recovery Guide | The Grid Nexus`}
        description={info.description}
        url={`https://thegridnexus.com/recover/${platform}`}
        type="website"
        section="recovery"
      />

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="flex items-center gap-2 mb-6">
          <Link to="/recover" className="text-sm text-muted-foreground hover:text-tech transition-colors">
            Recovery
          </Link>
          <span className="text-sm text-muted-foreground">/</span>
          <span className="text-sm font-medium">{info.name}</span>
        </div>

        <h1 className="font-display font-bold text-4xl mb-4">{info.name} account recovery: choose your situation</h1>
        <p className="text-xl text-muted-foreground mb-8">{info.description}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-border rounded-xl p-6">
            <h3 className="font-bold text-lg mb-4">Common scenarios</h3>
            <ul className="space-y-3">
              {availableScenarios.map((s) => (
                <li key={s.slug}>
                  <a
                    href={`/recover/${platform}/${s.slug}`}
                    className="flex items-start gap-2 text-sm text-tech hover:underline"
                  >
                    <span aria-hidden>•</span>
                    {s.label} playbook →
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-border rounded-xl p-6 bg-muted/50">
            <h3 className="font-bold text-lg mb-4">Emergency checklist</h3>
            <ol className="list-decimal list-inside space-y-3 text-sm text-muted-foreground">
              <li><strong>Secure your email first</strong> — it is the master key to all your accounts.</li>
              <li><strong>Use a clean device</strong> — if your device has malware, recovery could hand the new password to attackers.</li>
              <li><strong>Gather proof of ownership</strong> — purchase receipts, original email, sign-up date.</li>
              <li><strong>Never pay for recovery</strong> — official support is always free.</li>
            </ol>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href={info.supportUrl}
            rel="noopener noreferrer"
            target="_blank"
            className="px-6 py-3 bg-tech text-white rounded-lg font-medium hover:bg-tech/90 transition-colors"
          >
            {info.supportLabel} →
          </a>
          <a href={info.gradeHref} className="text-tech font-medium hover:underline">
            {info.name} security grade →
          </a>
        </div>

        <PlayerFunnelStrip current="/recover" />
      </div>
    </Layout>
  );
}
