import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { PlayerFunnelStrip } from '@/components/navigation/PlayerFunnelStrip';
import { Link, useParams } from 'react-router-dom';
import playbookData from '@/data/recovery-playbooks.json';

type OfficialLink = { purpose: string; url: string };
type Step = {
  title: string;
  body: string;
  officialLinkPurpose?: string;
};
type PlaybookPage = {
  officialLinks: OfficialLink[];
  platform: { name: string; slug: string };
  playbook: {
    scenario: string;
    reviewedAt?: number;
    version?: string;
    steps?: { disclaimer?: string; steps?: Step[] };
  };
};

const SCENARIO_LABELS: Record<string, string> = {
  'account-stolen': 'account stolen',
  'unauthorized-purchase': 'unauthorized purchase',
  'suspicious-session': 'suspicious session',
  'suspected-malware': 'suspected malware',
  'email-changed': 'email changed',
  'lost-authenticator': 'lost authenticator',
  'lost-linked-email': 'lost linked email',
  'scam-recovery-contact': 'scam recovery contact',
};

const NINTENDO_FALLBACK: PlaybookPage = {
  platform: { slug: 'nintendo', name: 'Nintendo' },
  officialLinks: [
    { purpose: 'recovery', url: 'https://accounts.nintendo.com/password/forgot' },
    { purpose: 'support', url: 'https://www.nintendo.com/us/support/' },
  ],
  playbook: {
    scenario: 'account-stolen',
    steps: {
      disclaimer: 'The Grid Nexus does not recover accounts or request account credentials. Follow the official Nintendo process.',
      steps: [
        {
          title: 'Secure the linked email first',
          body: 'Change the email password and enable 2FA from a clean device. A stolen inbox can reset the Nintendo Account again.',
        },
        {
          title: 'Reset the Nintendo Account password',
          body: 'Use Nintendo’s official password reset. Do not enter credentials on lookalike recovery sites.',
          officialLinkPurpose: 'recovery',
        },
        {
          title: 'Turn on two-step verification',
          body: 'After you regain access, enable two-step verification and review recent sign-ins and linked consoles.',
        },
        {
          title: 'Contact Nintendo Support if you are locked out',
          body: 'If the email or authenticator is gone, use Nintendo Support and gather purchase receipts as proof of ownership.',
          officialLinkPurpose: 'support',
        },
      ],
    },
  },
};

function titleFor(platform: string, scenario: string) {
  if (scenario === 'account-stolen') {
    return `${platform} Account Stolen? Recovery Steps | The Grid Nexus`;
  }
  const short = `${platform} ${SCENARIO_LABELS[scenario] ?? scenario} | The Grid Nexus`;
  return short.length <= 60 ? short : `${platform} recovery steps | The Grid Nexus`;
}

export default function RecoveryPlaybook() {
  const { platform = '', scenario = '' } = useParams();
  const pages = playbookData.pages as PlaybookPage[];
  const page =
    pages.find((p) => p.platform.slug === platform && p.playbook.scenario === scenario) ??
    (platform === 'nintendo' && scenario === 'account-stolen' ? NINTENDO_FALLBACK : null);

  if (!page) {
    return (
      <Layout>
        <SEOHead
          title="Recovery guide not found | The Grid Nexus"
          description="That recovery playbook is not available. Browse the official platform recovery hubs instead."
          url={`https://thegridnexus.com/recover/${platform}`}
          type="website"
          noindex
        />
        <div className="container mx-auto px-4 py-12 max-w-3xl">
          <h1 className="font-display font-bold text-4xl mb-4">Recovery guide not found</h1>
          <Link to="/recover" className="text-tech hover:underline">Browse all recovery guides →</Link>
        </div>
      </Layout>
    );
  }

  const name = page.platform.name;
  const label = SCENARIO_LABELS[page.playbook.scenario] ?? page.playbook.scenario.replace(/-/g, ' ');
  const steps = page.playbook.steps?.steps ?? [];
  const indexable = page.playbook.scenario === 'account-stolen';
  const title = titleFor(name, page.playbook.scenario);
  const description =
    page.playbook.scenario === 'account-stolen'
      ? `Step-by-step ${name} account recovery: secure your device and email, then use the official process. We guide you; we never recover accounts for you.`
      : `${name} ${label} recovery: secure your email and device, then follow the official ${name} process. We never ask for your password.`;

  return (
    <Layout>
      <SEOHead
        title={title}
        description={description.slice(0, 155)}
        url={`https://thegridnexus.com/recover/${page.platform.slug}/${page.playbook.scenario}`}
        type="website"
        section="recovery"
        noindex={!indexable}
        howTo={{
          name: `${name} ${label} recovery`,
          description,
          steps: steps.map((s) => ({ name: s.title, text: s.body })),
        }}
        faqs={[
          {
            question: `Should I pay someone to recover my ${name} account?`,
            answer: `No. Account recovery is always done through ${name}'s official support, free of charge. Anyone offering paid recovery is scamming you.`,
          },
          {
            question: `Will ${name} ever ask for my password or 2FA code?`,
            answer: 'No. No legitimate support process asks for your password, 2FA codes, or recovery codes. If someone asks, it is a scam.',
          },
        ]}
      />

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="flex items-center gap-2 mb-6 text-sm text-muted-foreground">
          <Link to="/recover" className="hover:text-tech">Recovery</Link>
          <span>/</span>
          <Link to={`/recover/${page.platform.slug}`} className="hover:text-tech">{name}</Link>
          <span>/</span>
          <span className="text-foreground">{label}</span>
        </div>

        <h1 className="font-display font-bold text-4xl mb-4">
          {name} {label}: step-by-step recovery
        </h1>
        <p className="text-lg text-muted-foreground mb-8">
          {page.playbook.steps?.disclaimer || 'Guidance only — follow the official process.'}
        </p>

        <h2 className="font-bold text-xl mb-3">Before you start</h2>
        <ol className="list-decimal list-inside space-y-2 text-muted-foreground mb-8">
          <li><strong>Secure your email first.</strong> It is the master key to every linked account.</li>
          <li><strong>Use a clean, trusted device.</strong> Recovering on an infected PC can hand the new password back to the attacker.</li>
          <li><strong>Gather proof of ownership.</strong> Receipts, original emails and an approximate sign-up date help support verify you.</li>
        </ol>

        <ol className="space-y-5 mb-10">
          {steps.map((step, i) => {
            const link = step.officialLinkPurpose
              ? page.officialLinks.find((l) => l.purpose === step.officialLinkPurpose)
              : null;
            return (
              <li key={`${step.title}-${i}`} className="border border-border rounded-xl p-5">
                <h2 className="font-semibold text-lg mb-2">{i + 1}. {step.title}</h2>
                <p className="text-muted-foreground mb-2">{step.body}</p>
                {link && (
                  <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-tech text-sm hover:underline">
                    Official {link.purpose} page ↗
                  </a>
                )}
              </li>
            );
          })}
        </ol>

        <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-5 mb-8">
          <strong>Never pay a third party to recover your account.</strong>
          <p className="text-muted-foreground mt-2">
            Recovery is always free through {name} support. Anyone asking for a fee, your password, or 2FA codes is a scammer.
          </p>
        </div>

        <h2 className="font-bold text-xl mb-3">Verified official links</h2>
        <div className="flex flex-wrap gap-3 mb-8">
          {page.officialLinks.map((link) => (
            <a
              key={`${link.purpose}-${link.url}`}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-tech hover:underline"
            >
              {link.purpose} ↗
            </a>
          ))}
        </div>

        <p className="text-sm text-muted-foreground mb-8">
          <Link to={`/recover/${page.platform.slug}`} className="text-tech hover:underline">← Back to {name} recovery</Link>
        </p>
        <PlayerFunnelStrip current="/recover" />
      </div>
    </Layout>
  );
}
