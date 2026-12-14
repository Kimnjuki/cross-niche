import { Link } from 'react-router-dom';

const HUBS = [
  { href: '/safety', label: 'Check safety', blurb: 'Verdicts before you click' },
  { href: '/tools/gaming-security-checkup', label: 'Checkup', blurb: '3-minute protection audit' },
  { href: '/recover', label: 'Recover', blurb: 'Official account playbooks' },
  { href: '/games', label: 'Grades', blurb: 'Documented platform grades' },
  { href: '/threats', label: 'Threats', blurb: 'Player-relevant advisories' },
  { href: '/data', label: 'Open data', blurb: 'CC BY 4.0 datasets' },
] as const;

interface MoneyHubLinksProps {
  /** Current path — that hub is marked, not linked. */
  current?: string;
  title?: string;
}

/** Dense internal-link graph between money URLs for crawl + users. */
export function MoneyHubLinks({
  current,
  title = 'Related player hubs',
}: MoneyHubLinksProps) {
  return (
    <section className="mt-10 border border-border rounded-xl p-6" aria-label={title}>
      <h2 className="font-display font-bold text-lg mb-4">{title}</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {HUBS.map(({ href, label, blurb }) => {
          const active = current === href;
          if (active) {
            return (
              <span
                key={href}
                className="rounded-lg border border-primary/40 bg-primary/10 px-3 py-2"
                aria-current="page"
              >
                <span className="block text-sm font-medium text-primary">{label}</span>
                <span className="block text-xs text-muted-foreground">{blurb}</span>
              </span>
            );
          }
          // /data is a static asset page (no SPA route) — hard navigate.
          if (href === '/data') {
            return (
              <a
                key={href}
                href={href}
                className="rounded-lg border border-border bg-muted/30 px-3 py-2 hover:border-primary/40 transition-colors"
              >
                <span className="block text-sm font-medium text-foreground">{label}</span>
                <span className="block text-xs text-muted-foreground">{blurb}</span>
              </a>
            );
          }
          return (
            <Link
              key={href}
              to={href}
              className="rounded-lg border border-border bg-muted/30 px-3 py-2 hover:border-primary/40 transition-colors"
            >
              <span className="block text-sm font-medium text-foreground">{label}</span>
              <span className="block text-xs text-muted-foreground">{blurb}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
