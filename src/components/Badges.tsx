import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import type { Ticket, TicketPriority, TicketStatus } from '../types';
import { formatSla, getRemainingMs, getSlaUrgency } from '../utils/sla';

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const styles: Record<TicketPriority, string> = {
    P1: 'bg-critical-soft text-critical-ink border-critical-border',
    P2: 'bg-warning-soft text-warning-ink border-warning-border',
    P3: 'bg-surface-muted text-ink-secondary border-border-hairline',
    P4: 'bg-surface-subtle text-ink-muted border-border-hairline',
  };
  const labels: Record<TicketPriority, string> = {
    P1: 'P1 Critical',
    P2: 'P2 High',
    P3: 'P3 Medium',
    P4: 'P4 Low',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-badge border text-[11.5px] font-semibold leading-4 whitespace-nowrap ${styles[priority]}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          priority === 'P1'
            ? 'bg-critical'
            : priority === 'P2'
              ? 'bg-warning'
              : 'bg-ink-muted'
        }`}
      />
      {labels[priority]}
    </span>
  );
}

export function StatusBadge({ status }: { status: TicketStatus }) {
  const styles: Record<TicketStatus, string> = {
    Open: 'bg-surface-muted text-ink-secondary',
    'In Progress': 'bg-warning-soft text-warning-ink',
    Reopened: 'bg-critical-soft text-critical-ink',
    Escalated: 'bg-critical text-white',
    Resolved: 'bg-safe-soft text-safe-ink',
    Closed: 'bg-brand-soft text-brand',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-badge text-[11.5px] font-semibold leading-4 whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export function SlaPill({
  ticket,
  now,
  compact = false,
  staffMode = false,
}: {
  ticket: Ticket;
  now: number;
  compact?: boolean;
  staffMode?: boolean;
}) {
  const urgency = getSlaUrgency(ticket, now);
  const rem = getRemainingMs(ticket, now);

  let label = formatSla(rem);
  if (staffMode) {
    if (ticket.status === 'Closed') label = 'Selesai (Closed)';
    else if (ticket.status === 'Resolved') label = 'Menunggu Konfirmasi';
  } else if (ticket.status === 'Closed') {
    label = 'Selesai (Closed)';
  }

  const toneStyles = {
    critical: 'bg-critical-soft text-critical-ink border-critical-border',
    warning: 'bg-warning-soft text-warning-ink border-warning-border',
    safe: 'bg-safe-soft text-safe-ink border-safe-border',
  }[urgency];

  const Icon =
    ticket.status === 'Resolved' || ticket.status === 'Closed'
      ? CheckCircle2
      : urgency === 'critical'
        ? AlertTriangle
        : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono tabular-nums rounded-badge border whitespace-nowrap ${
        compact ? 'text-[12px] px-2 py-0.5' : 'text-[12.5px] px-2.5 py-1'
      } ${toneStyles}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function getPriorityEdgeClass(priority: TicketPriority, status: TicketStatus): string {
  if (status === 'Escalated' || status === 'Reopened') return 'border-l-critical';
  if (status === 'Resolved' || status === 'Closed') return 'border-l-brand';
  if (priority === 'P1') return 'border-l-critical';
  if (priority === 'P2') return 'border-l-warning';
  return 'border-l-border-strong';
}

export function TicketStepper({
  ticket,
  detailed = false,
}: {
  ticket: Ticket;
  detailed?: boolean;
}) {
  const s2Done =
    ticket.status === 'In Progress' ||
    ticket.status === 'Resolved' ||
    ticket.status === 'Closed';
  const s3Done = ticket.status === 'Resolved' || ticket.status === 'Closed';
  const s4Done = ticket.status === 'Closed';

  const steps = [
    {
      label: '1. Open',
      sub: ticket.timeline[0]?.time ?? '-',
      done: true,
      barClass: 'bg-primary',
      textClass: 'text-ink-primary',
    },
    {
      label: '2. In Progress',
      sub: s2Done ? 'Ditangani' : 'Menunggu',
      done: s2Done,
      barClass: s2Done ? 'bg-primary' : 'bg-surface-muted',
      textClass: s2Done ? 'text-ink-primary' : 'text-ink-muted',
    },
    {
      label: '3. Resolved',
      sub: s3Done ? 'Selesai' : '-',
      done: s3Done,
      barClass: s3Done ? 'bg-brand' : 'bg-surface-muted',
      textClass: s3Done ? 'text-brand' : 'text-ink-muted',
    },
    {
      label: '4. Closed',
      sub: s4Done ? `${ticket.rating ?? 5}/5 ★` : '-',
      done: s4Done,
      barClass: s4Done ? 'bg-safe' : 'bg-surface-muted',
      textClass: s4Done ? 'text-safe' : 'text-ink-muted',
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      {steps.map((step) => (
        <div key={step.label} className="flex flex-col gap-1">
          <div className={`${detailed ? 'h-2' : 'h-1.5'} rounded-full transition-colors ${step.barClass}`} />
          <span className={`text-[11.5px] font-semibold leading-tight ${step.textClass}`}>
            {step.label}
          </span>
          {detailed && <span className="text-[12px] text-ink-muted">{step.sub}</span>}
        </div>
      ))}
    </div>
  );
}
