import { Link } from 'react-router-dom';
import { Shield, Wrench, Lock, Gamepad2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const tools = [
  {
    href: '/safety',
    icon: Shield,
    label: 'Check safety',
    sub: 'Link & mod verdicts',
    color: 'text-gaming hover:bg-gaming/10 border-gaming/20',
  },
  {
    href: '/tools/gaming-security-checkup',
    icon: Wrench,
    label: 'Checkup',
    sub: '3-min checklist',
    color: 'text-security hover:bg-security/10 border-security/20',
  },
  {
    href: '/recover',
    icon: Lock,
    label: 'Recover',
    sub: 'Account playbooks',
    color: 'text-gaming hover:bg-gaming/10 border-gaming/20',
  },
  {
    href: '/games',
    icon: Gamepad2,
    label: 'Grades',
    sub: 'Platform security',
    color: 'text-security hover:bg-security/10 border-security/20',
  },
];

interface SecurityToolsStripProps {
  className?: string;
  heading?: string;
}

export function SecurityToolsStrip({ className, heading = 'Player protection path' }: SecurityToolsStripProps) {
  return (
    <div className={cn('rounded-xl border bg-muted/30 p-4', className)}>
      <h3 className="text-sm font-semibold mb-3">{heading}</h3>
      <div className="grid grid-cols-2 gap-2">
        {tools.map(({ href, icon: Icon, label, sub, color }) => (
          <Link
            key={href}
            to={href}
            className={cn(
              'flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors',
              color,
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="min-w-0">
              <span className="block font-medium leading-tight">{label}</span>
              <span className="block text-xs text-muted-foreground truncate">{sub}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
