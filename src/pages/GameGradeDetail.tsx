import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { PlayerFunnelStrip } from '@/components/navigation/PlayerFunnelStrip';
import { useParams, Link } from 'react-router-dom';

const GAME_DETAILS: Record<string, { name: string; grade: string; description: string; platforms: string[]; verdict: string }> = {
  steam: {
    name: 'Steam',
    grade: 'A',
    description: 'Steam Guard Mobile Authenticator (TOTP) and Steam Guard email codes. No passkey or hardware-key support yet — the mobile authenticator is the strongest option.',
    platforms: ['PC'],
    verdict: 'Strong documented protections',
  },
  discord: {
    name: 'Discord',
    grade: 'B',
    description: 'Supports TOTP 2FA, passkeys, and hardware security keys (FIDO2). Account-token-stealing malware and phishing are rampant on the platform.',
    platforms: ['PC', 'Mobile'],
    verdict: 'Good documented protections',
  },
  fortnite: {
    name: 'Fortnite',
    grade: 'A',
    description: 'Epic account supports TOTP 2FA and email/app verification. Strong anti-cheat and active account-recovery support.',
    platforms: ['PC', 'PlayStation', 'Xbox', 'Switch', 'Mobile'],
    verdict: 'Strong documented protections',
  },
  valorant: {
    name: 'Valorant',
    grade: 'A',
    description: 'Riot account supports TOTP 2FA; Vanguard anti-cheat and active account-recovery. High-value accounts are frequent targets.',
    platforms: ['PC'],
    verdict: 'Strong documented protections',
  },
  minecraft: {
    name: 'Minecraft',
    grade: 'B',
    description: 'Migrated to Microsoft accounts with 2FA. Younger player base is a heavy phishing target.',
    platforms: ['PC', 'PlayStation', 'Xbox', 'Switch', 'Mobile'],
    verdict: 'Good documented protections',
  },
  roblox: {
    name: 'Roblox',
    grade: 'B',
    description: 'Supports TOTP 2FA and account PINs. Very young audience is heavily targeted by fake "free Robux" scams.',
    platforms: ['PC', 'Xbox', 'Mobile'],
    verdict: 'Good documented protections',
  },
  'call-of-duty': {
    name: 'Call of Duty',
    grade: 'C',
    description: 'Activision accounts support 2FA but have seen documented account-takeover waves.',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    verdict: 'Documented gaps to address',
  },
  'gta-online': {
    name: 'GTA Online',
    grade: 'C',
    description: 'Rockstar Social Club supports 2FA but account takeovers and modding-based theft are common, especially on PC.',
    platforms: ['PC', 'PlayStation', 'Xbox'],
    verdict: 'Documented gaps to address',
  },
  'apex-legends': {
    name: 'Apex Legends',
    grade: 'B',
    description: 'EA account supports 2FA; account-recovery can be slow.',
    platforms: ['PC', 'PlayStation', 'Xbox', 'Switch'],
    verdict: 'Good documented protections',
  },
  'league-of-legends': {
    name: 'League of Legends',
    grade: 'A',
    description: 'Riot account supports TOTP 2FA and active account-recovery.',
    platforms: ['PC'],
    verdict: 'Strong documented protections',
  },
  'genshin-impact': {
    name: 'Genshin Impact',
    grade: 'B',
    description: 'HoYoverse account supports 2FA and email verification, but spending-linked accounts are heavily phished.',
    platforms: ['PC', 'PlayStation', 'Mobile'],
    verdict: 'Good documented protections',
  },
  'nintendo-switch-online': {
    name: 'Nintendo Switch Online',
    grade: 'B',
    description: 'Nintendo accounts support 2FA and passkeys, but have documented credential-stuffing history.',
    platforms: ['Switch'],
    verdict: 'Good documented protections',
  },
  'playstation-network': {
    name: 'PlayStation Network',
    grade: 'A',
    description: 'PSN supports 2FA and passkeys. The 2011 breach is historical; current account protection is strong with 2FA enabled.',
    platforms: ['PlayStation'],
    verdict: 'Strong documented protections',
  },
  xbox: {
    name: 'Xbox',
    grade: 'A',
    description: 'Microsoft accounts support authenticator apps, passwordless sign-in, and hardware keys. Strong recovery tooling when 2FA is enabled.',
    platforms: ['Xbox', 'PC'],
    verdict: 'Strong documented protections',
  },
};

const GRADE_COLORS: Record<string, string> = {
  A: '#22c55e',
  B: '#a3e635',
  C: '#facc15',
  D: '#fb923c',
  F: '#f87171',
};

export default function GameGradeDetail() {
  const { game } = useParams();
  const details = GAME_DETAILS[game ?? ''];

  if (!details) {
    return (
      <Layout>
        <SEOHead title="Page Not Found | The Grid Nexus" description="The page you are looking for does not exist." url="https://thegridnexus.com/games" type="website" />
        <div className="container mx-auto px-4 py-12 max-w-3xl">
          <h1 className="font-display font-bold text-4xl mb-4">Game not found</h1>
          <p className="text-muted-foreground mb-4">The security grade page you requested is not available.</p>
          <Link to="/games" className="text-tech hover:underline">Browse all grades →</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEOHead
        title={`${details.name} Security Grade ${details.grade} | The Grid Nexus`}
        description={`${details.name} security grade ${details.grade}. ${details.description}`}
        url={`https://thegridnexus.com/games/${game}`}
        type="website"
        section="games"
      />

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="flex items-center gap-2 mb-6">
          <Link to="/games" className="text-sm text-muted-foreground hover:text-tech transition-colors">
            Security Grades
          </Link>
          <span className="text-sm text-muted-foreground">/</span>
          <span className="text-sm font-medium">{details.name}</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/3">
            <div className="flex items-center gap-4 mb-8">
              <span
                className="px-4 py-2 rounded-full text-2xl font-bold text-black"
                style={{ backgroundColor: GRADE_COLORS[details.grade] }}
              >
                {details.grade}
              </span>
              <div>
                <h1 className="font-display font-bold text-3xl mb-1">{details.name}</h1>
                <p className="text-muted-foreground text-sm">{details.verdict}</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="border border-border rounded-xl p-6">
                <h3 className="font-bold text-lg mb-4">Security Notes</h3>
                <p className="text-muted-foreground">{details.description}</p>
              </div>

              <div className="border border-border rounded-xl p-6">
                <h3 className="font-bold text-lg mb-4">Platforms</h3>
                <p className="text-muted-foreground">{details.platforms.join(', ')}</p>
              </div>
            </div>
          </div>

          <div className="lg:w-2/3">
            <div className="border border-border rounded-xl p-6">
              <h3 className="font-bold text-lg mb-4">Protect Your Account</h3>
              <ol className="list-decimal list-inside space-y-4 text-muted-foreground">
                <li><strong>Enable two-factor authentication.</strong> Use an authenticator app rather than SMS where possible.</li>
                <li><strong>Use a unique password.</strong> Never reuse passwords across gaming platforms.</li>
                <li><strong>Only download from official stores.</strong> Avoid "free currency" or "free skins" sites that bundle malware.</li>
                <li><strong>Save your recovery codes.</strong> Store them offline in a secure location.</li>
                <li><strong>Review linked accounts.</strong> Remove any unfamiliar console or platform connections.</li>
              </ol>
            </div>

            <div className="mt-6 border border-border rounded-xl p-6">
              <h3 className="font-bold text-lg mb-4">Related Resources</h3>
              <div className="space-y-3">
                <Link to="/recover" className="flex items-center gap-2 text-tech font-medium hover:underline">
                  Account recovery guides →
                </Link>
                <Link to="/tools/gaming-security-checkup" className="flex items-center gap-2 text-tech font-medium hover:underline">
                  Run security checkup →
                </Link>
                <Link to="/tools/scam-check" className="flex items-center gap-2 text-tech font-medium hover:underline">
                  Check a suspicious link →
                </Link>
                <Link to="/methodology" className="flex items-center gap-2 text-tech font-medium hover:underline">
                  View grading methodology →
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 p-8 rounded-xl bg-muted/50 border border-border/30">
          <h3 className="font-bold text-lg mb-4">Important Disclaimer</h3>
          <p className="text-muted-foreground text-sm">
            This security grade is document-based guidance based on published information about two-factor authentication support, breach history, and documented protections. It is not a safety certification, not a live scan of your device or account, and does not guarantee that your account cannot be compromised. Always follow official platform guidance and practice good security hygiene.
          </p>
        </div>

        <PlayerFunnelStrip current="/games" />
      </div>
    </Layout>
  );
}
