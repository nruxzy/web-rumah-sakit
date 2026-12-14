import { useMemo, useState } from 'react';
import {
  AlarmClock,
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  Download,
  Star,
} from 'lucide-react';
import { PriorityBadge, SlaPill, StatusBadge } from '../components/Badges';
import { TECHNICIANS } from '../data/seedData';
import type { Ticket } from '../types';
import { formatSla, getRemainingMs, isOverdue, techActiveCount } from '../utils/sla';

interface SupervisorDashboardViewProps {
  tickets: Ticket[];
  now: number;
  onSimulateBreach: () => void;
  onExportCsv: () => void;
  onOpenReallocate: (ticketId: string) => void;
  onOpenTicketDetail: (ticketId: string) => void;
}

export function SupervisorDashboardView({
  tickets,
  now,
  onSimulateBreach,
  onExportCsv,
  onOpenReallocate,
  onOpenTicketDetail,
}: SupervisorDashboardViewProps) {
  const [tableFilter, setTableFilter] = useState('all');

  const metrics = useMemo(() => {
    const activeTickets = tickets.filter((t) => t.status !== 'Resolved' && t.status !== 'Closed');
    const p1Count = activeTickets.filter((t) => t.priority === 'P1').length;
    const totalCount = tickets.length;
    const compliant = tickets.filter((t) => !isOverdue(t, now) && t.status !== 'Escalated').length;
    const slaPctNum = totalCount ? (compliant / totalCount) * 100 : 100;

    const respList = tickets
      .filter((t) => t.firstResponseMinutes !== null)
      .map((t) => t.firstResponseMinutes as number);
    const avgResp = respList.length
      ? (respList.reduce((a, b) => a + b, 0) / respList.length).toFixed(1)
      : '0.0';

    const rated = tickets.filter((t) => t.rating !== null).map((t) => t.rating as number);
    const csat = rated.length
      ? (rated.reduce((a, b) => a + b, 0) / rated.length).toFixed(1)
      : '5.0';

    return {
      activeCount: activeTickets.length,
      p1Count,
      slaPctNum,
      slaPct: slaPctNum.toFixed(1),
      avgResp,
      respCount: respList.length,
      csat,
      ratedCount: rated.length,
    };
  }, [tickets, now]);

  const alerts = useMemo(
    () => tickets.filter((t) => t.status === 'Escalated' || isOverdue(t, now)),
    [tickets, now]
  );

  const tableRows = useMemo(
    () => tickets.filter((t) => tableFilter === 'all' || t.status === tableFilter),
    [tickets, tableFilter]
  );

  return (
    <section className="flex flex-col gap-6">
      {/* Header + Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-[26px] leading-tight tracking-[-0.02em] text-ink-primary">
            Dashboard Supervisor IT
          </h1>
          <p className="text-[14px] text-ink-secondary mt-1">
            Monitoring SLA real-time, auto-escalation, distribusi beban teknisi, dan skor kepuasan layanan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onSimulateBreach}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-control bg-critical-soft text-critical-ink border border-critical-border hover:bg-critical hover:text-white text-[13px] font-semibold transition-colors"
          >
            <AlarmClock className="w-4 h-4" aria-hidden="true" />
            <span>Simulasi Lewat SLA (Demo)</span>
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-control bg-primary text-white hover:bg-primary-hover text-[13px] font-semibold transition-colors"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export Laporan CSV</span>
          </button>
        </div>
      </div>

      {/* Unified Operational Telemetry Strip (hairline divided instead of 4 generic floating cards) */}
      <div className="bg-surface border border-border-hairline rounded-panel shadow-panel grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border-hairline">
        <div className="p-5 flex flex-col justify-between gap-2">
          <p className="text-[13px] font-medium text-ink-muted">Total Tiket Aktif</p>
          <p className="font-display font-bold text-[30px] leading-none text-ink-primary tabular-nums">
            {metrics.activeCount}
          </p>
          <p className="text-[12.5px] font-semibold text-critical">
            {metrics.p1Count} Prioritas Critical (P1)
          </p>
        </div>

        <div className="p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-ink-muted">Tingkat Kepatuhan SLA</p>
            <span className="text-[11.5px] font-semibold text-ink-muted">Target ≥ 92%</span>
          </div>
          <p className="font-display font-bold text-[30px] leading-none text-ink-primary tabular-nums">
            {metrics.slaPct}%
          </p>
          <div className="w-full h-1.5 rounded-full bg-surface-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                metrics.slaPctNum >= 92 ? 'bg-safe' : 'bg-critical'
              }`}
              style={{ width: `${Math.min(100, metrics.slaPctNum)}%` }}
            />
          </div>
        </div>

        <div className="p-5 flex flex-col justify-between gap-2">
          <p className="text-[13px] font-medium text-ink-muted">Rata-rata Waktu Respon</p>
          <p className="font-display font-bold text-[30px] leading-none text-ink-primary tabular-nums">
            {metrics.avgResp} <span className="text-[16px] font-semibold text-ink-muted">mnt</span>
          </p>
          <p className="text-[12.5px] text-ink-secondary">
            Dari {metrics.respCount} tiket direspon
          </p>
        </div>

        <div className="p-5 flex flex-col justify-between gap-2">
          <p className="text-[13px] font-medium text-ink-muted">Skor Kepuasan (CSAT)</p>
          <div className="flex items-baseline gap-2">
            <p className="font-display font-bold text-[30px] leading-none text-ink-primary tabular-nums">
              {metrics.csat}
            </p>
            <span className="text-[15px] font-semibold text-ink-muted">/ 5.0</span>
            <Star
              className="w-4 h-4 text-warning fill-warning ml-auto self-center"
              aria-hidden="true"
            />
          </div>
          <p className="text-[12.5px] text-ink-secondary">
            Dari {metrics.ratedCount} evaluasi ditutup
          </p>
        </div>
      </div>

      {/* Escalation Feed & Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-surface border border-border-hairline rounded-panel shadow-panel p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-border-hairline">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-critical shrink-0" aria-hidden="true" />
              <h2 className="font-display font-bold text-[17px] text-ink-primary">
                Alert Auto-Escalation &amp; Kontrol SLA
              </h2>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-badge text-[12px] font-semibold tabular-nums ${
                alerts.length > 0
                  ? 'bg-critical text-white'
                  : 'bg-safe-soft text-safe-ink border border-safe-border'
              }`}
            >
              {alerts.length} Alert
            </span>
          </div>

          {alerts.length === 0 ? (
            <div className="p-4 rounded-control bg-safe-soft/65 border border-safe-border flex items-start gap-3 text-[13.5px] text-safe-ink">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <p>
                Semua tiket berada dalam batas SLA aman. Klik tombol{' '}
                <strong>Simulasi Lewat SLA (Demo)</strong> di atas untuk menguji alur eskalasi dan
                realokasi teknisi.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {alerts.map((ticket) => (
                <div
                  key={ticket.id}
                  className="p-4 rounded-control bg-critical-soft/75 border border-critical-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenTicketDetail(ticket.id)}
                        className="font-mono text-[12px] font-semibold text-critical-ink hover:underline"
                      >
                        {ticket.id}
                      </button>
                      <PriorityBadge priority={ticket.priority} />
                      <StatusBadge status={ticket.status} />
                      <SlaPill ticket={ticket} now={now} compact />
                    </div>
                    <p className="font-display font-semibold text-[15px] text-ink-primary">
                      {ticket.title}
                    </p>
                    <p className="text-[12.5px] text-ink-secondary">
                      {ticket.unit} — Teknisi saat ini:{' '}
                      <strong className="text-ink-primary">{ticket.assignee}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenReallocate(ticket.id)}
                    className="inline-flex items-center justify-center gap-1.5 shrink-0 px-3.5 py-2 rounded-control bg-primary text-white hover:bg-primary-hover text-[13px] font-semibold transition-colors"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Realokasi Sekarang</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Technician Workload */}
        <div className="lg:col-span-5 bg-surface border border-border-hairline rounded-panel shadow-panel p-6 flex flex-col gap-4">
          <div className="pb-3.5 border-b border-border-hairline">
            <h2 className="font-display font-bold text-[17px] text-ink-primary">
              Beban Kerja per Teknisi
            </h2>
            <p className="text-[13px] text-ink-muted mt-0.5">
              Distribusi tiket aktif &amp; selesai secara real-time
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {TECHNICIANS.map((tech) => {
              const active = techActiveCount(tickets, tech.name);
              const done = tickets.filter(
                (t) => t.assignee === tech.name && (t.status === 'Resolved' || t.status === 'Closed')
              ).length;
              const pct = Math.min(100, active * 25);
              const loadTag =
                active <= 1
                  ? { label: 'Tersedia', cls: 'text-safe-ink bg-safe-soft' }
                  : active >= 3
                    ? { label: 'Padat', cls: 'text-critical-ink bg-critical-soft' }
                    : { label: 'Normal', cls: 'text-warning-ink bg-warning-soft' };

              return (
                <div key={tech.name} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2 text-[13px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-ink-primary truncate">{tech.name}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[11px] font-semibold ${loadTag.cls}`}>
                        {loadTag.label}
                      </span>
                    </div>
                    <span className="font-mono text-[12px] tabular-nums text-ink-muted shrink-0">
                      {active} Aktif / {done} Selesai
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-surface-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        active >= 3 ? 'bg-critical' : active >= 2 ? 'bg-primary' : 'bg-brand'
                      }`}
                      style={{ width: `${Math.max(8, pct)}%` }}
                    />
                  </div>
                  <p className="text-[12px] text-ink-muted">{tech.roleLabel}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Master Incident Ledger Table */}
      <div className="bg-surface border border-border-hairline rounded-panel shadow-panel overflow-hidden">
        <div className="px-6 py-4 border-b border-border-hairline flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-[17px] text-ink-primary">
              Ringkasan Seluruh Tiket
            </h2>
            <p className="text-[12.5px] text-ink-muted">
              Klik baris tiket untuk melihat detail lengkap dan log aktivitas
            </p>
          </div>
          <select
            value={tableFilter}
            onChange={(e) => setTableFilter(e.target.value)}
            aria-label="Filter tabel ringkasan tiket"
            className="px-3 py-1.5 rounded-control border border-border-hairline bg-surface text-[13px] text-ink-primary focus:border-brand"
          >
            <option value="all">Semua Status</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Reopened">Reopened</option>
            <option value="Escalated">Escalated</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-border-hairline text-[12px] font-semibold text-ink-muted">
                <th className="py-3 px-6">ID Tiket</th>
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4">Judul Gangguan</th>
                <th className="py-3 px-4">Prioritas</th>
                <th className="py-3 px-4">Teknisi</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">SLA / Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-hairline text-[13px]">
              {tableRows.map((ticket) => (
                <tr
                  key={ticket.id}
                  onClick={() => onOpenTicketDetail(ticket.id)}
                  className="hover:bg-surface-subtle cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-6 font-mono font-semibold text-brand whitespace-nowrap">
                    {ticket.id}
                  </td>
                  <td className="py-3.5 px-4 text-ink-primary whitespace-nowrap">{ticket.unit}</td>
                  <td className="py-3.5 px-4 text-ink-primary font-medium min-w-[220px]">
                    {ticket.title}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <PriorityBadge priority={ticket.priority} />
                  </td>
                  <td className="py-3.5 px-4 text-ink-secondary whitespace-nowrap">
                    {ticket.assignee}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="py-3.5 px-6 text-right font-mono tabular-nums whitespace-nowrap">
                    {ticket.rating ? (
                      <span className="inline-flex items-center gap-1 text-ink-primary font-semibold">
                        {ticket.rating} / 5 ★
                      </span>
                    ) : (
                      <span
                        className={
                          isOverdue(ticket, now)
                            ? 'text-critical font-semibold'
                            : 'text-ink-secondary'
                        }
                      >
                        {formatSla(getRemainingMs(ticket, now))}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {tableRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-ink-muted">
                    Tidak ada tiket dengan status tersebut.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
