import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { PlayerFunnelStrip } from '@/components/navigation/PlayerFunnelStrip';
import { Link } from 'react-router-dom';
import gameLibrary from '@/data/game-library.json';
import platformData from '@/data/platform-security.json';
import safetyData from '@/data/safety-verdicts.json';
import playbookData from '@/data/recovery-playbooks.json';

const FILES = [
  ['games.json', 'Game security grades — slug, grade, platforms, publisher, notes.'],
  ['games.csv', 'Same as games.json, CSV for spreadsheets.'],
  ['platforms.json', 'Platform security — official domains, 2FA, scam patterns, recovery.'],
  ['platforms.csv', 'Same as platforms.json, CSV for spreadsheets.'],
  ['safety-verdicts.json', '"Is it safe?" verdicts — verdict, risk level, summary.'],
  ['safety-verdicts.csv', 'Same as safety-verdicts.json, CSV for spreadsheets.'],
  ['recovery-playbooks.json', 'Account-recovery playbooks — platform × scenario steps.'],
  ['anti-cheat-matrix.json', 'Anti-cheat compatibility matrix — Secure Boot, TPM, Linux/Deck, enforcement scope.'],
] as const;

export default function DataHub() {
  const games = gameLibrary.games.length;
  return (
    <Layout>
      <SEOHead
        title="Gaming Security Data: Grades, Verdicts & Recovery"
        description='Free, machine-readable gaming security data: game security grades, "is it safe?" verdicts and recovery playbooks. CC BY 4.0, cite The Grid Nexus.'
        url="https://thegridnexus.com/data"
        type="website"
      />
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <p className="text-sm text-tech mb-2">Data & research</p>
        <h1 className="font-display font-bold text-4xl mb-4">Gaming security data</h1>
        <p className="text-muted-foreground mb-6">
          Free, machine-readable data on what&apos;s safe to download and how to recover accounts. Download it, cite it, build on it — CC BY 4.0, attribution to The Grid Nexus.
        </p>
        <p className="text-sm text-muted-foreground mb-8">
          {games} game grades · {platformData.platforms.length} platforms · {safetyData.verdicts.length} safety verdicts · {playbookData.pages.length} recovery guides
        </p>
        <h2 className="font-bold text-xl mb-3">Downloads</h2>
        <ul className="space-y-3 mb-8">
          {FILES.map(([file, desc]) => (
            <li key={file}>
              <a href={`/data/${file}`} className="text-tech hover:underline">{file}</a>
              <span className="text-muted-foreground"> — {desc}</span>
            </li>
          ))}
        </ul>
        <h2 className="font-bold text-xl mb-3">How to cite</h2>
        <p className="text-muted-foreground mb-8">
          &quot;The Grid Nexus. Gaming Security Data. Retrieved from https://thegridnexus.com/data.&quot;
        </p>
        <h2 className="font-bold text-xl mb-3">What this data is — and isn&apos;t</h2>
        <p className="text-muted-foreground mb-8">
          Grades and verdicts are document-based. They are not a live scan of any device, download or account, and not a safety certification. Read the{' '}
          <Link to="/methodology" className="text-tech hover:underline">full methodology</Link> before relying on them.
        </p>
        <PlayerFunnelStrip current="/" />
      </div>
    </Layout>
  );
}
