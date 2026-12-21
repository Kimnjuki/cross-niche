import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { PlayerFunnelStrip } from '@/components/navigation/PlayerFunnelStrip';
import { Link, useParams } from 'react-router-dom';
import platformData from '@/data/platform-security.json';

type Platform = (typeof platformData.platforms)[number];

const TITLE_BY_SLUG: Record<string, string> = {
  discord: 'Discord Account Security & 2FA Guide',
  ea: 'EA Account Security & 2FA Guide',
  'epic-games': 'Epic Games Account Security & 2FA',
  playstation: 'PlayStation Account Security & 2FA',
  steam: 'Steam Account Security & 2FA Guide',
  xbox: 'Xbox Account Security & 2FA Guide',
  'riot-games': 'Riot Games Account Security & 2FA',
};

export default function PlatformSecurityDetail() {
  const { platform = '' } = useParams();
  const info = (platformData.platforms as Platform[]).find((p) => p.slug === platform);

  if (!info) {
    return (
      <Layout>
        <SEOHead
          title="Platform not found | The Grid Nexus"
          description="That platform security hub is not available. Browse the official platform directory instead."
          url="https://thegridnexus.com/platforms"
          type="website"
          noindex
        />
        <div className="container mx-auto px-4 py-12 max-w-3xl">
          <h1 className="font-display font-bold text-4xl mb-4">Platform not found</h1>
          <Link to="/platforms" className="text-tech hover:underline">Browse platform hubs →</Link>
        </div>
      </Layout>
    );
  }

  const title = `${TITLE_BY_SLUG[info.slug] || `${info.name} Account Security & 2FA`} | The Grid Nexus`;
  const description = `${info.name} account security: official domains, two-factor authentication, account recovery, and the scam patterns that target ${info.name} players.`.slice(0, 155);

  return (
    <Layout>
      <SEOHead
        title={title}
        description={description}
        url={`https://thegridnexus.com/platforms/${info.slug}/security`}
        type="website"
        section="platforms"
        faqs={[
          {
            question: `How do I avoid ${info.name} phishing scams?`,
            answer: `Only sign in on the official domains listed on this page. ${info.name} will never ask for your password or two-factor codes over chat, email or DM.`,
          },
          {
            question: `What do I do if my ${info.name} account is hacked?`,
            answer: `Secure your email first, then follow the official ${info.name} recovery guide. Never pay a third party to recover it.`,
          },
        ]}
      />

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Platforms', href: '/platforms' },
            { label: `${info.name} security`, href: `/platforms/${info.slug}/security` },
          ]}
        />
        <h1 className="font-display font-bold text-4xl mb-4">{info.name} account security</h1>
        <p className="text-lg text-muted-foreground mb-8">{info.mfaNote}</p>

        <h2 className="font-bold text-xl mb-3">Official domains</h2>
        <p className="text-muted-foreground mb-6">
          Only sign in on {info.officialDomains.join(', ')}. Lookalike login pages are the most common phishing pattern.
        </p>

        <h2 className="font-bold text-xl mb-3">Two-factor authentication</h2>
        <p className="text-muted-foreground mb-6">
          {info.mfa === 'supported' ? `${info.name} supports two-factor authentication.` : `${info.name} MFA status: ${info.mfa}.`} {info.mfaNote}
        </p>

        <h2 className="font-bold text-xl mb-3">Official links</h2>
        <ul className="space-y-2 mb-8">
          {info.links.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-tech hover:underline">
                {link.label} ↗
              </a>
            </li>
          ))}
        </ul>

        <h2 className="font-bold text-xl mb-3">Known scam patterns</h2>
        <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-8">
          {info.scamPatterns.map((pattern) => (
            <li key={pattern}>{pattern}</li>
          ))}
        </ul>

        <h2 className="font-bold text-xl mb-3">If the account is already stolen</h2>
        <p className="text-muted-foreground mb-4">
          Secure your email first, then follow the official recovery playbook. We never recover accounts on your behalf.
        </p>
        <Link to={info.recoveryPath} className="text-tech font-medium hover:underline">
          {info.name} account-stolen recovery →
        </Link>

        <PlayerFunnelStrip current="/platforms" />
      </div>
    </Layout>
  );
}
