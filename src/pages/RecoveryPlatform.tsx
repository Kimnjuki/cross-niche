import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Link, useParams } from 'react-router-dom';

const PLATFORM_INFO: Record<string, { name: string; description: string; scenarios: string[] }> = {
  steam: {
    name: 'Steam',
    description: 'Recover a hacked Steam account with official Steam Guard and Steam Support links.',
    scenarios: ['Account stolen', 'Unauthorized purchase', 'Suspicious session', 'Suspected malware', 'Email changed', 'Lost authenticator', 'Lost linked email', 'Scam recovery contact'],
  },
  discord: {
    name: 'Discord',
    description: 'Recover a hacked Discord account with official Discord support links.',
    scenarios: ['Account stolen', 'Unauthorized purchase', 'Suspicious session', 'Suspected malware', 'Email changed', 'Lost authenticator', 'Lost linked email', 'Scam recovery contact'],
  },
  xbox: {
    name: 'Xbox',
    description: 'Recover a hacked Xbox/Microsoft account with official account recovery links.',
    scenarios: ['Account stolen', 'Unauthorized purchase', 'Suspicious session', 'Suspected malware', 'Email changed', 'Lost authenticator', 'Lost linked email', 'Scam recovery contact'],
  },
  playstation: {
    name: 'PlayStation',
    description: 'Recover a hacked PlayStation Network account with official PlayStation support links.',
    scenarios: ['Account stolen', 'Unauthorized purchase', 'Suspicious session', 'Suspected malware', 'Email changed', 'Lost authenticator', 'Lost linked email', 'Scam recovery contact'],
  },
  'epic-games': {
    name: 'Epic Games',
    description: 'Recover a hacked Epic Games account with official Epic support links.',
    scenarios: ['Account stolen', 'Unauthorized purchase', 'Suspicious session', 'Suspected malware', 'Email changed', 'Lost authenticator', 'Lost linked email', 'Scam recovery contact'],
  },
  ea: {
    name: 'EA',
    description: 'Recover a hacked EA account with official EA Help links.',
    scenarios: ['Account stolen', 'Unauthorized purchase', 'Suspicious session', 'Suspected malware', 'Email changed', 'Lost authenticator', 'Lost linked email', 'Scam recovery contact'],
  },
  'riot-games': {
    name: 'Riot Games',
    description: 'Recover a hacked Riot Games account with official Riot support links.',
    scenarios: ['Account stolen', 'Unauthorized purchase', 'Suspicious session', 'Suspected malware', 'Email changed', 'Lost authenticator', 'Lost linked email', 'Scam recovery contact'],
  },
  nintendo: {
    name: 'Nintendo',
    description: 'Recover a hacked Nintendo Account with official Nintendo support links.',
    scenarios: ['Account stolen', 'Unauthorized purchase', 'Suspicious session', 'Suspected malware', 'Email changed', 'Lost authenticator', 'Lost linked email', 'Scam recovery contact'],
  },
};

export default function RecoveryPlatform() {
  const { platform } = useParams();
  const info = PLATFORM_INFO[platform ?? ''];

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
        title={`${info.name} Account Recovery | Hacked ${info.name} Account Help | The Grid Nexus`}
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

        <h1 className="font-display font-bold text-4xl mb-4">{info.name} account recovery</h1>
        <p className="text-xl text-muted-foreground mb-8">{info.description}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-border rounded-xl p-6">
            <h3 className="font-bold text-lg mb-4">Common scenarios</h3>
            <ul className="space-y-3">
              {info.scenarios.map((s, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="text-tech">•</span>
                  {s}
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

        <div className="mt-12 text-center">
          <a
            href="https://support.steampowered.com/"
            rel="noopener noreferrer"
            target="_blank"
            className="px-6 py-3 bg-tech text-white rounded-lg font-medium hover:bg-tech/90 transition-colors"
          >
            Go to official Steam support →
          </a>
        </div>
      </div>
    </Layout>
  );
}
