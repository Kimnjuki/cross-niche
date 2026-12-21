import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { PlayerFunnelStrip } from '@/components/navigation/PlayerFunnelStrip';
import { Link, useParams } from 'react-router-dom';
import safetyData from '@/data/safety-verdicts.json';

type Verdict = (typeof safetyData.verdicts)[number];

const VERDICT_LABEL: Record<string, string> = {
  safe: 'Safe',
  cautious: 'Cautious',
  avoid: 'Avoid',
};

function fitTitle(assetName: string, verdict: string) {
  const suffix = ' | The Grid Nexus';
  const full = `Is ${assetName} safe? — ${verdict}${suffix}`;
  if (full.length <= 60) return full;
  const short = `${assetName}: ${verdict}${suffix}`;
  if (short.length <= 60) return short;
  const room = 60 - suffix.length;
  const clipped = `${assetName} safety`.slice(0, room).replace(/\s+\S*$/, '').replace(/[\s:;,&-]+$/, '');
  return `${clipped}${suffix}`;
}

export default function SafetyVerdictDetail() {
  const { slug = '' } = useParams();
  const verdict = (safetyData.verdicts as Verdict[]).find((v) => v.slug === slug);

  if (!verdict) {
    return (
      <Layout>
        <SEOHead
          title="Safety verdict not found | The Grid Nexus"
          description="That safety verdict is not in the console. Browse the Gamer Safety Console for documented categories."
          url="https://thegridnexus.com/safety"
          type="website"
          noindex
        />
        <div className="container mx-auto px-4 py-12 max-w-3xl">
          <h1 className="font-display font-bold text-4xl mb-4">Verdict not found</h1>
          <Link to="/safety" className="text-tech hover:underline">Browse safety verdicts →</Link>
        </div>
      </Layout>
    );
  }

  const label = VERDICT_LABEL[verdict.verdict] ?? 'Cautious';
  const title = fitTitle(verdict.assetName, label);
  const description = `${label}: ${verdict.summary}`.replace(/\s+/g, ' ').trim().slice(0, 155);

  return (
    <Layout>
      <SEOHead
        title={title}
        description={description}
        url={`https://thegridnexus.com/safety/${verdict.slug}`}
        type="website"
        section="safety"
        faqs={[
          { question: `Is ${verdict.assetName} safe?`, answer: `${label} — ${verdict.summary}` },
          { question: `What should I do if I already interacted with ${verdict.assetName}?`, answer: verdict.whatToDoIfCompromised },
        ]}
      />

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Is it safe?', href: '/safety' },
            { label: verdict.assetName, href: `/safety/${verdict.slug}` },
          ]}
        />
        <p className="text-sm text-tech mb-2">Safety verdict</p>
        <h1 className="font-display font-bold text-4xl mb-4">Is {verdict.assetName} safe?</h1>
        <p className="text-lg mb-2">
          Verdict: <strong>{label}</strong> · Risk {verdict.riskLevel}/4
        </p>
        <p className="text-muted-foreground mb-8">{verdict.summary}</p>

        <h2 className="font-bold text-xl mb-3">What this is</h2>
        <p className="text-muted-foreground mb-4">{verdict.whatItIs}</p>
        {verdict.officialSource ? (
          <p className="mb-8">Official source: <code>{verdict.officialSource}</code></p>
        ) : (
          <p className="text-muted-foreground mb-8">No legitimate official source — this is a third-party or scam category.</p>
        )}

        <h2 className="font-bold text-xl mb-3">Known scam patterns</h2>
        <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-8">
          {(verdict.scamPatterns ?? []).map((pattern) => (
            <li key={pattern}>{pattern}</li>
          ))}
        </ul>

        <h2 className="font-bold text-xl mb-3">Required protections</h2>
        <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-8">
          {(verdict.protectionsRequired ?? []).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h2 className="font-bold text-xl mb-3">What to do if you are already affected</h2>
        <p className="text-muted-foreground mb-8">{verdict.whatToDoIfCompromised}</p>

        <h2 className="font-bold text-xl mb-3">Sources</h2>
        <ul className="space-y-2 mb-8">
          {(verdict.sources ?? []).map((source) => (
            <li key={source.url}>
              {source.url.startsWith('/') ? (
                <Link to={source.url} className="text-tech hover:underline">{source.label}</Link>
              ) : (
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-tech hover:underline">
                  {source.label} ↗
                </a>
              )}
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground mb-6">Last verified {verdict.lastVerified}</p>
        <Link to="/tools/scam-check" className="text-tech hover:underline">Paste a link or message into the Scam Checker →</Link>
        <PlayerFunnelStrip current="/safety" />
      </div>
    </Layout>
  );
}
