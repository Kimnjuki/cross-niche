import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { useParams, Link } from 'react-router-dom';

const CATEGORY_DATA: Record<string, {
  title: string;
  subtitle: string;
  description: string;
  items: Array<{
    name: string;
    rating: number;
    price: string;
    pros: string[];
    cons: string[];
    bestFor: string;
  }>;
  methodology: string;
  related?: Array<{ href: string; label: string }>;
}> = {
  'password-managers': {
    title: 'Best Password Manager for Gamers 2026',
    related: [
      { href: '/comparisons', label: 'All comparisons' },
      { href: '/compare/bitdefender-vs-norton', label: 'Bitdefender vs Norton' },
    ],
    subtitle: 'Secure your gaming accounts with the right password manager',
    description: 'We tested password managers for gaming use cases: autofill on Steam, Epic, and other launchers, 2FA code storage, cross-platform sync, and price. See which password manager wins for PC, console and mobile gamers.',
    items: [
      {
        name: '1Password',
        rating: 4.8,
        price: '$2.99/mo',
        pros: ['Excellent autofill on gaming launchers', 'Travel mode for tournaments', '2FA code storage', 'Cross-platform sync'],
        cons: ['No free tier', 'Slightly expensive'],
        bestFor: 'Overall best for gamers',
      },
      {
        name: 'Bitwarden',
        rating: 4.6,
        price: 'Free / $10/yr',
        pros: ['Open source', 'Free tier is generous', '2FA support', 'Self-host option'],
        cons: ['Autofill can be inconsistent', 'UI is utilitarian'],
        bestFor: 'Best free option',
      },
      {
        name: 'Dashlane',
        rating: 4.4,
        price: '$4.99/mo',
        pros: ['Built-in VPN', 'Dark web monitoring', 'Easy autofill', '2FA support'],
        cons: ['Expensive', 'VPN has limited locations'],
        bestFor: 'Feature-rich option',
      },
    ],
    methodology: 'We tested each password manager with Steam, Epic Games, Discord, and other gaming platforms. We evaluated autofill reliability, 2FA code storage, cross-platform sync, and price. Testing was conducted on Windows and macOS.',
  },
  'vpn-gaming': {
    title: 'Best VPN for Gaming 2026',
    subtitle: 'Low latency & DDoS protection for gamers',
    description: 'Gaming VPNs tested for latency, DDoS protection, server locations near gaming servers, and FPS impact. See which VPN protects your connection without ruining your ping.',
    items: [
      {
        name: 'ExpressVPN',
        rating: 4.7,
        price: '$6.67/mo',
        pros: ['Fastest speeds', 'Low latency', 'DDoS protection', 'Wide server network'],
        cons: ['Expensive', 'No router app'],
        bestFor: 'Competitive gaming',
      },
      {
        name: 'NordVPN',
        rating: 4.5,
        price: '$3.29/mo',
        pros: ['Good value', 'DDoS protection', 'Meshnet for LAN parties', 'Large server network'],
        cons: ['App can be slow', 'Some servers are crowded'],
        bestFor: 'Best value',
      },
      {
        name: 'Surfshark',
        rating: 4.3,
        price: '$2.49/mo',
        pros: ['Cheapest', 'Unlimited devices', 'Good speeds', 'DDoS protection'],
        cons: ['Smaller server network', 'Inconsistent speeds'],
        bestFor: 'Budget option',
      },
    ],
    methodology: 'We tested each VPN with popular online games measuring ping, latency, and FPS impact. DDoS protection was evaluated based on server infrastructure and protection features.',
    related: [
      { href: '/comparisons', label: 'All comparisons' },
      { href: '/best/password-managers', label: 'Password managers' },
      { href: '/compare/nordvpn-vs-expressvpn', label: 'NordVPN vs ExpressVPN' },
    ],
  },
  'authenticator-apps': {
    title: 'Best Authenticator App for Gaming 2026',
    subtitle: 'Protect your gaming accounts with 2FA',
    description: 'Authenticator apps compared for gaming 2FA: backup and restore, multi-device sync, Steam Guard support, and ease of use. Protect your gaming accounts with the right authenticator.',
    items: [
      {
        name: 'Authy',
        rating: 4.7,
        price: 'Free',
        pros: ['Multi-device sync', 'Backup and restore', 'Steam Guard compatible', 'Free'],
        cons: ['Requires phone number', 'Owned by Twilio'],
        bestFor: 'Best overall',
      },
      {
        name: 'Google Authenticator',
        rating: 4.2,
        price: 'Free',
        pros: ['Simple', 'Free', 'Widely supported', 'No account required'],
        cons: ['No backup', 'No multi-device sync'],
        bestFor: 'Simplicity',
      },
      {
        name: 'Microsoft Authenticator',
        rating: 4.4,
        price: 'Free',
        pros: ['Free', 'Backup to Microsoft account', 'Passwordless login', 'Steam Guard compatible'],
        cons: ['Microsoft account required', 'Limited features'],
        bestFor: 'Microsoft ecosystem users',
      },
    ],
    methodology: 'We tested each authenticator app with Steam Guard, Discord 2FA, Epic Games 2FA, and other gaming platforms. We evaluated backup options, multi-device sync, ease of use, and reliability.',
    related: [
      { href: '/comparisons', label: 'All comparisons' },
      { href: '/best/password-managers', label: 'Password managers' },
      { href: '/compare/steam-guard-vs-authenticator', label: 'Steam Guard vs authenticator' },
    ],
  },
  'hardware-keys': {
    title: 'Best Hardware Security Key for Gaming 2026',
    subtitle: 'Physical 2FA that stops phishing and account takeover',
    description: 'Hardware security keys compared for gaming: FIDO2/WebAuthn compatibility with Steam, Discord, Epic, and other platforms. Physical 2FA that stops phishing and account takeover.',
    items: [
      {
        name: 'YubiKey 5C NFC',
        rating: 4.8,
        price: '$45',
        pros: ['FIDO2/WebAuthn', 'NFC and USB-C', 'Works with Steam', 'Durable'],
        cons: ['Expensive', 'Easy to lose'],
        bestFor: 'Best overall',
      },
      {
        name: 'YubiKey Bio',
        rating: 4.6,
        price: '$70',
        pros: ['Fingerprint + FIDO2', 'Works with Steam', 'No batteries', 'Durable'],
        cons: ['Very expensive', 'USB-A only'],
        bestFor: 'Premium option',
      },
      {
        name: 'Titan Security Key',
        rating: 4.3,
        price: '$25-$35',
        pros: ['Affordable', 'FIDO2/WebAuthn', 'Google-backed', 'USB-C and NFC'],
        cons: ['No NFC on cheaper model', 'Limited availability'],
        bestFor: 'Budget option',
      },
    ],
    methodology: 'We tested each hardware key with Steam, Discord, Epic Games, and other platforms supporting FIDO2/WebAuthn. We evaluated compatibility, ease of setup, durability, and price.',
    related: [
      { href: '/comparisons', label: 'All comparisons' },
      { href: '/best/authenticator-apps', label: 'Authenticator apps' },
      { href: '/compare/nordvpn-vs-expressvpn', label: 'NordVPN vs ExpressVPN' },
      { href: '/compare/bitdefender-vs-norton', label: 'Bitdefender vs Norton' },
      { href: '/compare/steam-guard-vs-authenticator', label: 'Steam Guard vs authenticator' },
    ],
  },
};

export default function BestCategory() {
  const { category } = useParams();
  const data = CATEGORY_DATA[category ?? ''];

  if (!data) {
    return (
      <Layout>
        <SEOHead title="Page Not Found | The Grid Nexus" description="The page you are looking for does not exist." url="https://thegridnexus.com/best" type="website" noindex />
        <div className="container mx-auto px-4 py-12 max-w-3xl">
          <h1 className="font-display font-bold text-4xl mb-4">Category not found</h1>
          <p className="text-muted-foreground">The comparison category you requested is not available.</p>
          <Link to="/comparisons" className="text-tech hover:underline mt-4 inline-block">Back to Comparisons</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEOHead
        title={`${data.title} | The Grid Nexus`}
        description={data.description}
        url={`https://thegridnexus.com/best/${category}`}
        type="website"
        section="comparisons"
      />

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="mb-12">
          <h1 className="font-display font-bold text-4xl md:text-5xl mb-4 text-slate-900">{data.title}</h1>
          <p className="text-xl text-muted-foreground max-w-2xl">{data.subtitle}</p>
          <p className="text-muted-foreground mt-4">{data.description}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          {data.items.map((item, i) => (
            <div key={i} className="border border-border rounded-xl p-6 hover:border-tech/50 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-bold text-lg">{item.name}</h3>
                <span className="text-xl font-mono font-bold text-slate-900">{item.rating}</span>
              </div>
              <p className="text-muted-foreground text-sm mb-3">{item.bestFor}</p>
              <div className="mb-3">
                <span className="font-mono text-tech">{item.price}</span>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-sm text-slate-900 mb-1">Pros</h4>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  {item.pros.map((p, j) => (
                    <li key={j}>{p}</li>
                  ))}
                </ul>
                <h4 className="font-medium text-sm text-slate-900 mb-1 mt-3">Cons</h4>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  {item.cons.map((c, j) => (
                    <li key={j}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-muted/50 p-8 rounded-xl border border-border/30">
          <h2 className="font-bold text-xl mb-4">Methodology</h2>
          <p className="text-muted-foreground">{data.methodology}</p>
          <p className="text-sm text-muted-foreground mt-4">
            All ratings are based on hands-on testing. Prices are subject to change. We may earn affiliate commissions from links on this page at no extra cost to you.
          </p>
        </div>

        {data.related && data.related.length > 0 && (
          <nav aria-label="Related comparisons" className="mt-8">
            <p className="font-semibold text-lg mb-3">Related comparisons</p>
            <ul className="flex flex-wrap gap-3">
              {data.related.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="text-tech hover:underline">{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </Layout>
  );
}
