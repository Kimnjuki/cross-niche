import { Link } from 'react-router-dom';
import { Shield, Wrench, Lock, Gamepad2 } from 'lucide-react';

const STEPS = [
  { href: '/safety', label: 'Check safety', icon: Shield },
  { href: '/tools/gaming-security-checkup', label: 'Checkup', icon: Wrench },
  { href: '/recover', label: 'Recover', icon: Lock },
  { href: '/games', label: 'Grades', icon: Gamepad2 },
] as const;

interface PlayerFunnelStripProps {
  /** Current path — that step is visually marked and not linked. */
  current?: string;
  title?: string;
}

/**
 * Shared "next job" strip so gaming-security hubs stop being dead-ends.
 * Order matches the primary nav funnel.
 */
export function PlayerFunnelStrip({
  current,
  title = 'Continue protecting your accounts',
}: PlayerFunnelStripProps) {
  return (
    <section className="mt-12 border border-border rounded-xl p-6" aria-label={title}>
      <h2 className="font-display font-bold text-xl mb-4">{title}</h2>
      <div className="flex flex-wrap gap-3">
        {STEPS.map(({ href, label, icon: Icon }) => {
          const active = current === href;
          if (active) {
            return (
              <span
                key={href}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary/15 border border-primary/40 text-sm font-medium text-primary"
                aria-current="page"
              >
                <Icon className="h-4 w-4" />
                {label}
              </span>
            );
          }
          return (
            <Link
              key={href}
              to={href}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-muted/40 border border-border text-sm font-medium text-foreground hover:border-primary/40 hover:bg-primary/10 transition-colors"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
