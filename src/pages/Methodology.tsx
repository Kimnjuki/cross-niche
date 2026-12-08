import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { getPageMetadata } from '@/lib/seo/pageMetadata';
import { PlayerFunnelStrip } from '@/components/navigation/PlayerFunnelStrip';

export default function Methodology() {
  const meta = getPageMetadata('/methodology');

  return (
    <Layout>
      <SEOHead
        title={meta.title}
        description={meta.description}
        url="https://thegridnexus.com/methodology"
        type="website"
      />
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Methodology', href: '/methodology' },
          ]}
        />
        <h1 className="font-display font-bold text-4xl mb-4">{meta.h1}</h1>
        <p className="text-lg text-muted-foreground mb-8">
          Every score, grade and verdict on The Grid Nexus is document-based guidance — not a safety
          certification and not a live scan of your device or account. This page explains what each
          output means and how it is produced, reviewed and corrected.
        </p>

        <section className="space-y-6 mb-10">
          <div>
            <h2 className="font-display font-bold text-2xl mb-2">Security grades</h2>
            <p className="text-muted-foreground">
              Grades summarize documented controls (2FA options, breach history, recovery paths) from
              official sources. They are not warranties that a game or platform is safe.
            </p>
          </div>
          <div>
            <h2 className="font-display font-bold text-2xl mb-2">Safety verdicts</h2>
            <p className="text-muted-foreground">
              Category verdicts (safe / cautious / avoid) weigh known scam patterns and official-domain
              guidance. Unknown links are never called “safe.”
            </p>
          </div>
          <div>
            <h2 className="font-display font-bold text-2xl mb-2">Threat report</h2>
            <p className="text-muted-foreground">
              Actively exploited CVEs are triaged by gamer impact (Windows, Chrome, GPU drivers, game
              platforms), not raw CVSS alone. Sources include CISA KEV and vendor advisories.
            </p>
          </div>
          <div>
            <h2 className="font-display font-bold text-2xl mb-2">Tools &amp; checkups</h2>
            <p className="text-muted-foreground">
              Browser tools process what you enter locally where possible. Scores reflect self-reported
              habits or public signals — never a remote audit of your accounts.
            </p>
          </div>
        </section>

        <p className="text-sm text-muted-foreground mb-8">
          See also our <Link to="/editorial" className="text-primary hover:underline">editorial policy</Link>
          {' '}and <Link to="/disclosure" className="text-primary hover:underline">disclosure</Link>.
        </p>

        <PlayerFunnelStrip current="/methodology" title="Use the methodology on live hubs" />
      </div>
    </Layout>
  );
}
