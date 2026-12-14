import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { PlayerFunnelStrip } from '@/components/navigation/PlayerFunnelStrip';
import { MoneyHubLinks } from '@/components/navigation/MoneyHubLinks';
import { Link } from 'react-router-dom';

const GAMES = [
  { slug: 'steam', name: 'Steam', grade: 'A', platforms: ['PC'] },
  { slug: 'discord', name: 'Discord', grade: 'B', platforms: ['PC', 'Mobile'] },
  { slug: 'fortnite', name: 'Fortnite', grade: 'A', platforms: ['PC', 'PlayStation', 'Xbox', 'Switch', 'Mobile'] },
  { slug: 'valorant', name: 'Valorant', grade: 'A', platforms: ['PC'] },
  { slug: 'minecraft', name: 'Minecraft', grade: 'B', platforms: ['PC', 'PlayStation', 'Xbox', 'Switch', 'Mobile'] },
  { slug: 'roblox', name: 'Roblox', grade: 'B', platforms: ['PC', 'Xbox', 'Mobile'] },
  { slug: 'call-of-duty', name: 'Call of Duty', grade: 'C', platforms: ['PC', 'PlayStation', 'Xbox'] },
  { slug: 'gta-online', name: 'GTA Online', grade: 'C', platforms: ['PC', 'PlayStation', 'Xbox'] },
  { slug: 'apex-legends', name: 'Apex Legends', grade: 'B', platforms: ['PC', 'PlayStation', 'Xbox', 'Switch'] },
  { slug: 'league-of-legends', name: 'League of Legends', grade: 'A', platforms: ['PC'] },
  { slug: 'genshin-impact', name: 'Genshin Impact', grade: 'B', platforms: ['PC', 'PlayStation', 'Mobile'] },
  { slug: 'nintendo-switch-online', name: 'Nintendo Switch Online', grade: 'B', platforms: ['Switch'] },
  { slug: 'playstation-network', name: 'PlayStation Network', grade: 'A', platforms: ['PlayStation'] },
  { slug: 'xbox', name: 'Xbox', grade: 'A', platforms: ['Xbox', 'PC'] },
];

const GRADE_COLORS: Record<string, string> = {
  A: '#22c55e',
  B: '#a3e635',
  C: '#facc15',
  D: '#fb923c',
  F: '#f87171',
};

export default function GamesHub() {
  return (
    <Layout>
      <SEOHead
        title="Security Grades | Steam, Discord, Fortnite & More | The Grid Nexus"
        description="Per-game security grades for Steam, Discord, Fortnite, Minecraft, Roblox and Valorant. Documented controls and breach history — not a safety certification."
        url="https://thegridnexus.com/games"
        type="website"
        section="games"
      />

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Security Grades', href: '/games' }]} />
        <div className="text-center mb-12">
          <h1 className="font-display font-bold text-4xl md:text-5xl mb-4 text-slate-900 dark:text-white">
            Game security grades — is your game safe?
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Check the security grade of any major game or platform. Our document-based grades assess two-factor authentication support, breach history and documented protections.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-3 text-left text-muted-foreground text-sm font-medium">Game / Platform</th>
                <th className="pb-3 text-left text-muted-foreground text-sm font-medium">Platforms</th>
                <th className="pb-3 text-center text-muted-foreground text-sm font-medium">Grade</th>
                <th className="pb-3 text-left text-muted-foreground text-sm font-medium">Verdict</th>
              </tr>
            </thead>
            <tbody>
              {GAMES.map((g) => {
                const verdicts: Record<string, string> = {
                  A: 'Strong documented protections',
                  B: 'Good documented protections',
                  C: 'Documented gaps to address',
                };
                return (
                  <tr key={g.slug} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="py-4">
                      <a href={`/games/${g.slug}`} className="text-tech font-medium hover:underline">
                        {g.name}
                      </a>
                    </td>
                    <td className="py-4 text-muted-foreground">{g.platforms.join(', ')}</td>
                    <td className="py-4 text-center">
                      <span
                        className="inline-block px-2 py-1 rounded-full text-xs font-bold text-black"
                        style={{ backgroundColor: GRADE_COLORS[g.grade] }}
                      >
                        {g.grade}
                      </span>
                    </td>
                    <td className="py-4 text-muted-foreground">{verdicts[g.grade]}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-10 p-6 rounded-xl border border-gaming/30 bg-gaming/5">
          <h2 className="font-bold text-xl mb-2">Before you buy or queue</h2>
          <p className="text-muted-foreground mb-4 text-sm max-w-2xl">
            Grades cover account protections. For Secure Boot, TPM, Linux, and anti-cheat launch gates, run the Anti-Cheat Compatibility Matrix.
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm mb-4">
            <Link to="/guides/does-valorant-require-secure-boot" className="text-gaming hover:underline">
              Valorant Secure Boot?
            </Link>
            <Link to="/guides/does-call-of-duty-require-secure-boot" className="text-gaming hover:underline">
              COD Secure Boot?
            </Link>
            <Link to="/guides/does-battlefield-6-require-secure-boot" className="text-gaming hover:underline">
              Battlefield 6?
            </Link>
            <Link to="/guides/faceit-tpm-secure-boot-requirements" className="text-gaming hover:underline">
              FACEIT TPM?
            </Link>
          </div>
          <Link
            to="/tools/anti-cheat-matrix"
            className="inline-flex items-center text-sm font-semibold text-gaming hover:underline"
          >
            Open Anti-Cheat Compatibility Matrix →
          </Link>
        </div>

        <div className="mt-12 p-8 rounded-xl bg-muted/50 border border-border/30">
          <h2 className="font-bold text-2xl mb-4">How we grade</h2>
          <p className="text-muted-foreground mb-4">
            Our security grades are document-based assessments, not safety certifications or live scans. We evaluate:
          </p>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground">
            <li>Two-factor authentication support and options</li>
            <li>Documented breach and account-takeover history</li>
            <li>Official account recovery process availability</li>
            <li>Security features like passkeys, hardware keys, and login alerts</li>
          </ul>
          <p className="text-sm text-muted-foreground mt-4">
            See our <Link to="/methodology" className="text-tech hover:underline">methodology</Link> for full details.
          </p>
        </div>

        <MoneyHubLinks current="/games" />
        <PlayerFunnelStrip current="/games" />
      </div>
    </Layout>
  );
}
