import { Layout } from '@/components/layout/Layout';
import { SEOHead } from '@/components/seo/SEOHead';
import { useParams, Link } from 'react-router-dom';

const THREATS: Record<string, {
  title: string;
  cve: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  score: number;
  platforms: string[];
  description: string;
  action: string;
  source: string;
  publishedAt: string;
}> = {
  'cve-2026-0001': {
    title: 'Windows Print Spooler Remote Code Execution',
    cve: 'CVE-2026-0001',
    severity: 'critical',
    score: 98,
    platforms: ['Windows', 'PC Gaming'],
    description: 'A remote code execution vulnerability in the Windows Print Spooler service allows attackers to execute arbitrary code with SYSTEM privileges. This affects gaming PCs and can be exploited through malicious print drivers.',
    action: 'Apply the latest Windows security update immediately. Disable the Print Spooler service if not needed.',
    source: 'CISA KEV',
    publishedAt: '2026-11-25',
  },
  'cve-2026-0002': {
    title: 'Chrome V8 Engine Type Confusion',
    cve: 'CVE-2026-0002',
    severity: 'high',
    score: 85,
    platforms: ['Windows', 'Mac', 'Linux'],
    description: 'A type confusion vulnerability in Chrome\'s V8 JavaScript engine could allow remote code execution when visiting a malicious website. This affects all browsers based on Chromium.',
    action: 'Update Chrome or any Chromium-based browser (Edge, Brave, Opera) to the latest version immediately.',
    source: 'CISA KEV',
    publishedAt: '2026-11-24',
  },
  'cve-2026-0003': {
    title: 'NVIDIA GPU Driver Privilege Escalation',
    cve: 'CVE-2026-0003',
    severity: 'high',
    score: 82,
    platforms: ['Windows', 'Linux'],
    description: 'A privilege escalation vulnerability in NVIDIA GPU display drivers on Windows and Linux. An attacker with local access could gain elevated privileges.',
    action: 'Update NVIDIA graphics drivers to the latest version from nvidia.com or via GeForce Experience.',
    source: 'CISA KEV',
    publishedAt: '2026-11-23',
  },
};

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#f87171',
  high: '#fb923c',
  medium: '#facc15',
  low: '#22c55e',
};

export default function ThreatDetail() {
  const { slug } = useParams();
  const threat = THREATS[slug ?? ''];

  if (!threat) {
    return (
      <Layout>
        <SEOHead title="Threat Not Found | The Grid Nexus" description="The threat report you are looking for does not exist." url="https://thegridnexus.com/gamer-threat-report" type="website" />
        <div className="container mx-auto px-4 py-12 max-w-3xl">
          <h1 className="font-display font-bold text-4xl mb-4">Threat not found</h1>
          <p className="text-muted-foreground">The threat report you requested is not available.</p>
          <Link to="/gamer-threat-report" className="text-tech hover:underline mt-4 inline-block">Back to Threat Report</Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEOHead
        title={`${threat.cve} — ${threat.title} | The Grid Nexus`}
        description={threat.description}
        url={`https://thegridnexus.com/threat/${slug}`}
        type="website"
        section="threats"
      />

      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="flex items-center gap-2 mb-6">
          <Link to="/gamer-threat-report" className="text-sm text-muted-foreground hover:text-tech transition-colors">
            Gamer Threat Report
          </Link>
          <span className="text-sm text-muted-foreground">/</span>
          <span className="text-sm font-medium">{threat.cve}</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/3">
            <div className="space-y-6">
              <div className="border border-border rounded-xl p-6">
                <h3 className="font-bold text-lg mb-4">Threat Details</h3>
                <p className="text-muted-foreground text-sm mb-3">{threat.description}</p>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <div className="flex justify-between">
                    <span>CVE ID</span>
                    <span className="font-mono text-tech">{threat.cve}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Severity</span>
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-bold ${SEVERITY_COLORS[threat.severity]}`}
                    >
                      {threat.severity.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Gamer Impact Score</span>
                    <span className="text-2xl font-mono font-bold text-slate-900">{threat.score}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Published</span>
                    <span>{threat.publishedAt}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Source</span>
                    <span>{threat.source}</span>
                  </div>
                </div>
              </div>

              <div className="border border-border rounded-xl p-6">
                <h3 className="font-bold text-lg mb-4">Affected Platforms</h3>
                <div className="flex flex-wrap gap-2">
                  {threat.platforms.map((p, i) => (
                    <span key={i} className="text-xs px-2 py-1 rounded bg-muted border border-border/30 text-muted-foreground">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:w-2/3">
            <div className="border border-border rounded-xl p-6">
              <h3 className="font-bold text-lg mb-4">What to Do</h3>
              <div className="bg-slate-900/50 p-4 rounded-lg border border-border/20 font-mono text-sm">
                {threat.action}
              </div>
            </div>

            <div className="mt-6 border border-border rounded-xl p-6">
              <h3 className="font-bold text-lg mb-4">Why This Matters for Gamers</h3>
              <p className="text-muted-foreground">
                This vulnerability affects gaming platforms and could be exploited to compromise your gaming account, steal personal data, or gain control of your gaming PC. Follow the remediation steps above immediately.
              </p>
            </div>

            <div className="mt-6 border border-border rounded-xl p-6">
              <h3 className="font-bold text-lg mb-4">Related Resources</h3>
              <div className="space-y-3">
                <Link
                  to="/tools/threat-scanner"
                  className="flex items-center gap-2 text-tech font-medium hover:underline"
                >
                  Scan for threats →
                </Link>
                <Link
                  to="/tools/exploit-risk-meter"
                  className="flex items-center gap-2 text-tech font-medium hover:underline"
                >
                  Assess exploit risk →
                </Link>
                <Link
                  to="/tools/gaming-security-checkup"
                  className="flex items-center gap-2 text-tech font-medium hover:underline"
                >
                  Check your security →
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 p-8 rounded-xl bg-muted/50 border border-border/30">
          <h3 className="font-bold text-lg mb-4">Source & Attribution</h3>
          <p className="text-muted-foreground text-sm">
            This threat information is sourced from {threat.source} (Cybersecurity and Infrastructure Security Agency - Known Exploited Vulnerabilities catalog). The Grid Nexus does not verify or endorse specific remediation steps; always consult the official vendor advisory.
          </p>
        </div>
      </div>
    </Layout>
  );
}
