import { BookOpen, RotateCcw, ShieldAlert, Stethoscope, Wrench } from 'lucide-react';
import type { ViewId } from '../types';

interface HeaderProps {
  activeView: ViewId;
  activeTicketsCount: number;
  alertsCount: number;
  onChangeView: (view: ViewId) => void;
  onOpenReset: () => void;
}

export function Header({
  activeView,
  activeTicketsCount,
  alertsCount,
  onChangeView,
  onOpenReset,
}: HeaderProps) {
  const navItems: Array<{
    id: ViewId;
    label: string;
    icon: typeof Stethoscope;
    badge?: number;
    badgeCritical?: boolean;
  }> = [
    { id: 'staf', label: 'Staf RS (Pelapor)', icon: Stethoscope },
    { id: 'teknisi', label: 'Teknisi IT', icon: Wrench, badge: activeTicketsCount },
    {
      id: 'supervisor',
      label: 'Supervisor IT',
      icon: ShieldAlert,
      badge: alertsCount > 0 ? alertsCount : undefined,
      badgeCritical: true,
    },
    { id: 'kb', label: 'Knowledge Base & Aset', icon: BookOpen },
  ];

  return (
    <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-sm border-b border-border-hairline">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Hospital Identity */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-control bg-primary text-white flex items-center justify-center shrink-0 relative overflow-hidden"
            aria-hidden="true"
          >
            <div className="absolute inset-x-0 bottom-0 h-1 bg-brand" />
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6V4Z"
                fill="currentColor"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <p className="font-display font-bold text-[15px] leading-tight text-ink-primary truncate">
              Helpdesk TI Mandaya Royal Hospital Puri
            </p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-brand shrink-0" />
              <p className="text-[12.5px] text-ink-muted truncate">
                Sistem Manajemen Insiden &amp; SLA Internal
              </p>
            </div>
          </div>
        </div>

        {/* Role & Page Switcher */}
        <nav
          aria-label="Navigasi Peran"
          className="flex items-center gap-1 bg-surface-muted p-1 rounded-control border border-border-hairline overflow-x-auto max-w-full"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-badge text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ${
                  isActive
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-ink-secondary hover:text-ink-primary hover:bg-surface'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 opacity-85" aria-hidden="true" />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span
                    className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums ${
                      item.badgeCritical
                        ? 'bg-critical text-white'
                        : isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-surface text-ink-primary border border-border-hairline'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Utility: Reset Demo Data */}
        <button
          type="button"
          onClick={onOpenReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-control bg-surface text-ink-secondary border border-border-hairline hover:bg-surface-subtle hover:text-ink-primary hover:border-border-strong text-[13px] font-medium transition-colors duration-150 shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Data Demo</span>
        </button>
      </div>
    </header>
  );
}
