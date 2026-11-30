import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { useParams, Link } from 'react-router-dom';

const COMPARISON_DATA: Record<string, {
  title: string;
  subtitle: string;
  description: string;
  itemA: { name: string; url: string };
  itemB: { name: string; url: string };
  categories: Array<{
    name: string;
    itemAValue: string;
    itemBValue: string;
    winner: 'a' | 'b' | 'tie';
  }>;
  winner: 'a' | 'b' | 'tie';
  methodology: string;
}> = {
  'nordvpn-vs-expressvpn': {
    title: 'NordVPN vs ExpressVPN for Gaming 2026',
    subtitle: 'Which VPN wins for gaming?',
    description: 'NordVPN vs ExpressVPN compared head-to-head for gaming use: latency impact, DDoS protection, server locations near gaming servers, and pricing. See which VPN delivers better gaming performance.',
    itemA: { name: 'NordVPN', url: '/best/vpn-gaming' },
    itemB: { name: 'ExpressVPN', url: '/best/vpn-gaming' },
    categories: [
      {
        name: 'Latency',
        itemAValue: 'Low',
        itemBValue: 'Very Low',
        winner: 'b',
      },
      {
        name: 'DDoS Protection',
        itemAValue: 'Yes',
        itemBValue: 'Yes',
        winner: 'tie',
      },
      {
        name: 'Server Locations',
        itemAValue: '60+ countries',
        itemBValue: '105 countries',
        winner: 'b',
      },
      {
        name: 'FPS Impact',
        itemAValue: '<2%',
        itemBValue: '<1%',
        winner: 'b',
      },
      {
        name: 'Price',
        itemAValue: '$3.29/mo',
        itemBValue: '$6.67/mo',
        winner: 'a',
      },
    ],
    winner: 'b',
    methodology: 'We tested both VPNs with popular online games measuring ping, latency, and FPS impact. Testing was conducted on Windows with multiple server locations.',
  },
  'bitdefender-vs-norton': {
    title: 'Bitdefender vs Norton 360 for Gaming 2026',
    subtitle: 'Which antivirus wins for gamers?',
    description: 'Bitdefender vs Norton 360 compared head-to-head for gaming: FPS impact, gaming mode effectiveness, malware detection, and system resource usage. See which antivirus is lighter on your PC.',
    itemA: { name: 'Bitdefender', url: '/best/password-managers' },
    itemB: { name: 'Norton 360', url: '/best/password-managers' },
    categories: [
      {
        name: 'FPS Impact',
        itemAValue: '<1%',
        itemBValue: '<2%',
        winner: 'a',
      },
      {
        name: 'Gaming Mode',
        itemAValue: 'Yes',
        itemBValue: 'Yes',
        winner: 'tie',
      },
      {
        name: 'Malware Detection',
        itemAValue: 'Excellent',
        itemBValue: 'Excellent',
        winner: 'tie',
      },
      {
        name: 'System Resources',
        itemAValue: 'Low',
        itemBValue: 'Moderate',
        winner: 'a',
      },
      {
        name: 'Price',
        itemAValue: '$39.99/yr',
        itemBValue: '$49.99/yr',
        winner: 'a',
      },
    ],
    winner: 'a',
    methodology: 'We tested both antivirus solutions with gaming workloads measuring FPS impact, system resource usage, and malware detection rates.',
  },
  'steam-guard-vs-authenticator': {
    title: 'Steam Guard vs Authenticator App 2026',
    subtitle: 'Which protects your Steam account best?',
    description: 'Steam Guard vs authenticator app compared for Steam account security: mobile authenticator vs TOTP apps vs hardware keys. See which 2FA method offers the best protection against account theft.',
    itemA: { name: 'Steam Guard Mobile Authenticator', url: '/best/authenticator-apps' },
    itemB: { name: 'Authenticator App (TOTP)', url: '/best/authenticator-apps' },
    categories: [
      {
        name: 'Phishing Protection',
        itemAValue: 'Good',
        itemBValue: 'Good',
        winner: 'tie',
      },
      {
        name: 'Backup & Restore',
        itemAValue: 'No',
        itemBValue: 'Yes',
        winner: 'b',
      },
      {
        name: 'Multi-device Sync',
        itemAValue: 'No',
        itemBValue: 'Yes',
        winner: 'b',
      },
      {
        name: 'Ease of Use',
        itemAValue: 'Simple',
        itemBValue: 'Moderate',
        winner: 'a',
      },
      {
        name: 'Cost',
        itemAValue: 'Free',
        itemBValue: 'Free',
        winner: 'tie',
      },
    ],
    winner: 'b',
    methodology: 'We compared Steam Guard Mobile Authenticator against popular authenticator apps (Authy, Google Authenticator, Microsoft Authenticator) for Steam account security.',
  },
};

export default function CompareHeadToHead() {
  const { itemA, itemB } = useParams();

  if (!itemA || !itemB) {
    return (
      <Layout>
        <SEOHead title="Page Not Found | The Grid Nexus" description="The page you are looking for does not exist." url="https://thegridnexus.com/comparisons" type="website" />
        <div className="container mx-auto px-4 py-12 max-w-3xl">
          <h1 className="font-display font-bold text-4xl mb-4">Comparison not found</h1>
          <p className="text-muted-foreground">The head-to-head comparison you requested is not available.</p>
          <Link to="/comparisons" className="text-tech hover:underline mt-4 inline-block">Back to Comparisons</Link>
        </div>
      </Layout>
    );
  }

  const key = `${itemA}-vs-${itemB}`;
  const data = COMPARISON_DATA[key];

  if (!data) {
    return (
      <Layout>
        <SEOHead title="Page Not Found | The Grid Nexus" description="The page you are looking for does not exist." url="https://thegridnexus.com/comparisons" type="website" />
        <div className="container mx-auto px-4 py-12 max-w-3xl">
          <h1 className="font-display font-bold text-4xl mb-4">Comparison not found</h1>
          <p className="text-muted-foreground">The head-to-head comparison you requested is not available.</p>
          <Link to="/comparisons" className="text-tech hover:underline mt-4 inline-block">Back to Comparisons</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEOHead
        title={data.title}
        description={data.description}
        url={`https://thegridnexus.com/compare/${key}`}
        type="website"
        section="comparisons"
      />

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="mb-12">
          <h1 className="font-display font-bold text-4xl md:text-5xl mb-4 text-slate-900">{data.title}</h1>
          <p className="text-xl text-muted-foreground max-w-2xl">{data.subtitle}</p>
          <p className="text-muted-foreground mt-4">{data.description}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-3 text-left text-muted-foreground text-sm font-medium">Feature</th>
                <th className="pb-3 text-center text-muted-foreground text-sm font-medium">{data.itemA.name}</th>
                <th className="pb-3 text-center text-muted-foreground text-sm font-medium">{data.itemB.name}</th>
              </tr>
            </thead>
            <tbody>
              {data.categories.map((cat, i) => (
                <tr key={i} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="py-4 font-medium">{cat.name}</td>
                  <td className="py-4 text-center">{cat.itemAValue}</td>
                  <td className="py-4 text-center">{cat.itemBValue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 p-8 rounded-xl border border-border/30 bg-muted/50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-xl mb-2">Winner: {data.winner === 'a' ? data.itemA.name : data.winner === 'b' ? data.itemB.name : 'Tie'}</h2>
              <p className="text-muted-foreground">{data.methodology}</p>
            </div>
            <div className="text-right">
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${data.winner === 'tie' ? 'bg-slate-200 text-slate-900' : data.winner === 'a' ? 'bg-emerald-100 text-emerald-900' : 'bg-emerald-100 text-emerald-900'}`}>
                Winner
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-border rounded-xl p-6">
            <h3 className="font-bold text-lg mb-4">{data.itemA.name}</h3>
            <Link to={data.itemA.url} className="text-tech font-medium hover:underline">
              View in best-of guide →
            </Link>
          </div>
          <div className="border border-border rounded-xl p-6">
            <h3 className="font-bold text-lg mb-4">{data.itemB.name}</h3>
            <Link to={data.itemB.url} className="text-tech font-medium hover:underline">
              View in best-of guide →
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
