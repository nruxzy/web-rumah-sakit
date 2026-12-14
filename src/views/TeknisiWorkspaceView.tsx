import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  BookOpen,
  CheckCircle2,
  Copy,
  History,
  Play,
  ZoomIn,
} from 'lucide-react';
import {
  PriorityBadge,
  SlaPill,
  StatusBadge,
  getPriorityEdgeClass,
} from '../components/Badges';
import { CATEGORIES, TECHNICIANS } from '../data/seedData';
import type { KbArticle, Ticket } from '../types';
import { getRemainingMs, prioRank } from '../utils/sla';

interface TeknisiWorkspaceViewProps {
  tickets: Ticket[];
  kbArticles: KbArticle[];
  selectedTicketId: string;
  now: number;
  onSelectTicket: (ticketId: string) => void;
  onStartTicket: (ticketId: string) => void;
  onOpenResolveModal: (ticketId: string, prefillNote?: string) => void;
  onOpenEscalateModal: (ticketId: string) => void;
  onCopyKbSolution: (ticketId: string, text: string) => void;
  onZoomPhoto: (title: string, src: string) => void;
}

export function TeknisiWorkspaceView({
  tickets,
  kbArticles,
  selectedTicketId,
  now,
  onSelectTicket,
  onStartTicket,
  onOpenResolveModal,
  onOpenEscalateModal,
  onCopyKbSolution,
  onZoomPhoto,
}: TeknisiWorkspaceViewProps) {
  const [filterAssignee, setFilterAssignee] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const sortedQueue = useMemo(() => {
    const filtered = tickets.filter((t) => {
      return (
        (filterAssignee === 'all' || t.assignee === filterAssignee) &&
        (filterCategory === 'all' || t.category === filterCategory) &&
        (filterPriority === 'all' || t.priority === filterPriority) &&
        (filterStatus === 'all' ? t.status !== 'Closed' : t.status === filterStatus)
      );
    });

    return [...filtered].sort((a, b) => {
      const aDone = a.status === 'Resolved' || a.status === 'Closed' ? 1 : 0;
      const bDone = b.status === 'Resolved' || b.status === 'Closed' ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      const pDiff = prioRank(a.priority) - prioRank(b.priority);
      if (pDiff !== 0) return pDiff;
      return getRemainingMs(a, now) - getRemainingMs(b, now);
    });
  }, [tickets, filterAssignee, filterCategory, filterPriority, filterStatus, now]);

  const activeTicket = useMemo(() => {
    if (sortedQueue.length === 0) return null;
    return sortedQueue.find((t) => t.id === selectedTicketId) || sortedQueue[0];
  }, [sortedQueue, selectedTicketId]);

  const kbMatch = useMemo(() => {
    if (!activeTicket) return null;
    return kbArticles.find((k) => k.category === activeTicket.category) || kbArticles[0] || null;
  }, [activeTicket, kbArticles]);

  const assetHistory = useMemo(() => {
    if (!activeTicket?.assetId) return [];
    return tickets.filter((t) => t.assetId === activeTicket.assetId && t.id !== activeTicket.id);
  }, [activeTicket, tickets]);

  return (
    <section className="flex flex-col gap-6">
      {/* Header + Filters */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-[26px] leading-tight tracking-[-0.02em] text-ink-primary">
            Workspace Teknisi IT
          </h1>
          <p className="text-[14px] text-ink-secondary mt-1">
            Antrean diurutkan otomatis: prioritas tertinggi (P1 ke P4) lalu sisa waktu SLA paling mendesak.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterAssignee}
            onChange={(e) => setFilterAssignee(e.target.value)}
            aria-label="Filter teknisi"
            className="px-3 py-1.5 rounded-control border border-border-hairline bg-surface text-[13px] text-ink-primary focus:border-brand"
          >
            <option value="all">Semua Teknisi</option>
            {TECHNICIANS.map((t) => (
              <option key={t.name} value={t.name}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            aria-label="Filter bidang"
            className="px-3 py-1.5 rounded-control border border-border-hairline bg-surface text-[13px] text-ink-primary focus:border-brand"
          >
            <option value="all">Semua Bidang</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            aria-label="Filter prioritas"
            className="px-3 py-1.5 rounded-control border border-border-hairline bg-surface text-[13px] text-ink-primary focus:border-brand"
          >
            <option value="all">Semua Prioritas</option>
            <option value="P1">P1 Critical</option>
            <option value="P2">P2 High</option>
            <option value="P3">P3 Medium</option>
            <option value="P4">P4 Low</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            aria-label="Filter status"
            className="px-3 py-1.5 rounded-control border border-border-hairline bg-surface text-[13px] text-ink-primary focus:border-brand"
          >
            <option value="all">Semua Status Aktif</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Reopened">Reopened</option>
            <option value="Escalated">Escalated</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Master-Detail Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Sorted Priority Queue */}
        <div className="lg:col-span-5 flex flex-col gap-2.5">
          {sortedQueue.length === 0 ? (
            <div className="bg-surface border border-border-hairline rounded-panel p-8 text-center text-[14px] text-ink-muted">
              Tidak ada tiket pada kombinasi filter ini.
            </div>
          ) : (
            sortedQueue.map((ticket) => {
              const isSelected = activeTicket?.id === ticket.id;
              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => onSelectTicket(ticket.id)}
                  className={`text-left w-full bg-surface rounded-panel p-4 border-l-[4px] ${getPriorityEdgeClass(
                    ticket.priority,
                    ticket.status
                  )} flex flex-col gap-2 transition-colors ${
                    isSelected
                      ? 'border-y-2 border-r-2 border-y-primary border-r-primary shadow-panel bg-surface'
                      : 'border-y border-r border-border-hairline hover:border-border-strong'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[12px] font-semibold text-ink-secondary">
                        {ticket.id}
                      </span>
                      <PriorityBadge priority={ticket.priority} />
                      <StatusBadge status={ticket.status} />
                    </div>
                    <SlaPill ticket={ticket} now={now} compact />
                  </div>
                  <h3 className="font-display font-semibold text-[15px] leading-snug text-ink-primary">
                    {ticket.title}
                  </h3>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-ink-muted">
                    <span>
                      {ticket.unit} — {ticket.category}
                    </span>
                    <span>
                      Teknisi: <strong className="text-ink-primary">{ticket.assignee}</strong>
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right: Incident Workbench */}
        <div className="lg:col-span-7 lg:sticky lg:top-20 bg-surface border border-border-hairline rounded-panel shadow-panel p-6 flex flex-col gap-5">
          {!activeTicket ? (
            <p className="text-[14px] text-ink-muted py-12 text-center">
              Pilih tiket dari antrean di sebelah kiri untuk mulai penanganan.
            </p>
          ) : (
            <>
              {/* Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-border-hairline">
                <div className="flex flex-col gap-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[13px] font-semibold text-brand">
                      {activeTicket.id}
                    </span>
                    <PriorityBadge priority={activeTicket.priority} />
                    <StatusBadge status={activeTicket.status} />
                  </div>
                  <h2 className="font-display font-bold text-[20px] leading-snug text-ink-primary">
                    {activeTicket.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-muted mt-0.5">
                    <span>
                      Unit: <strong className="text-ink-primary">{activeTicket.unit}</strong>
                    </span>
                    <span>
                      Pelapor: <strong className="text-ink-primary">{activeTicket.reporter}</strong>
                    </span>
                    <span>
                      ID Aset:{' '}
                      <span className="font-mono text-ink-primary">
                        {activeTicket.assetId || '-'}
                      </span>
                    </span>
                  </div>
                </div>
                <SlaPill ticket={activeTicket} now={now} />
              </div>

              {/* Description */}
              <p className="text-[14px] leading-relaxed text-ink-primary">
                {activeTicket.description}
              </p>

              {/* Attached Error Photo / Proof Photo */}
              {(activeTicket.photo || activeTicket.proofPhoto) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {activeTicket.photo && (
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[12.5px] font-semibold text-ink-secondary">
                        Foto Error Pelapor (klik untuk perbesar)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onZoomPhoto(`Foto Error — ${activeTicket.id}`, activeTicket.photo)
                        }
                        className="group relative rounded-control overflow-hidden border border-border-hairline text-left"
                      >
                        <img
                          src={activeTicket.photo}
                          alt="Foto error perangkat"
                          className="w-full h-40 object-cover"
                        />
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded-badge bg-primary/85 text-white text-[11.5px] font-medium">
                          <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                          Perbesar
                        </span>
                      </button>
                    </div>
                  )}
                  {activeTicket.proofPhoto && (
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[12.5px] font-semibold text-safe-ink">
                        Foto Bukti Perbaikan
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onZoomPhoto(
                            `Bukti Perbaikan — ${activeTicket.id}`,
                            activeTicket.proofPhoto
                          )
                        }
                        className="group relative rounded-control overflow-hidden border border-safe-border text-left"
                      >
                        <img
                          src={activeTicket.proofPhoto}
                          alt="Foto bukti perbaikan"
                          className="w-full h-40 object-cover"
                        />
                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded-badge bg-safe/90 text-white text-[11.5px] font-medium">
                          <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                          Perbesar
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Resolution Note if Resolved/Closed */}
              {activeTicket.solutionNote && (
                <div className="p-3.5 rounded-control bg-safe-soft/65 border border-safe-border text-[13.5px] text-safe-ink">
                  <strong className="font-semibold">Catatan Solusi Tersimpan:</strong>{' '}
                  {activeTicket.solutionNote}
                </div>
              )}

              {/* Assist Panels: KB + Asset History */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {kbMatch && (
                  <div className="p-4 rounded-control bg-surface-subtle border border-border-hairline flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-primary">
                          <BookOpen className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
                          Saran Knowledge Base
                        </span>
                        <span className="font-mono text-[11.5px] text-ink-muted">{kbMatch.id}</span>
                      </div>
                      <p className="text-[12.5px] text-ink-secondary whitespace-pre-line leading-relaxed">
                        {kbMatch.steps}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onCopyKbSolution(
                          activeTicket.id,
                          `${kbMatch.title}: ${kbMatch.steps.replace(/\n/g, ' ')}`
                        )
                      }
                      className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-brand hover:underline underline-offset-2 self-start"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Salin ke Form Penyelesaian</span>
                    </button>
                  </div>
                )}

                <div className="p-4 rounded-control bg-surface-subtle border border-border-hairline flex flex-col gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-primary">
                    <History className="w-3.5 h-3.5 text-ink-secondary" aria-hidden="true" />
                    Riwayat Perbaikan Aset Sebelumnya
                  </span>
                  {assetHistory.length > 0 ? (
                    <div className="flex flex-col gap-2">
                      {assetHistory.map((h) => (
                        <div
                          key={h.id}
                          className="text-[12.5px] text-ink-secondary border-l-2 border-border-strong pl-2.5"
                        >
                          <span className="font-mono font-semibold text-ink-primary">{h.id}</span>
                          <p className="mt-0.5">{h.solutionNote || h.title}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[12.5px] text-ink-muted">
                      Belum ada riwayat gangguan lain tercatat pada aset{' '}
                      <span className="font-mono">{activeTicket.assetId || '-'}</span>.
                    </p>
                  )}
                </div>
              </div>

              {/* Action Bar */}
              {(activeTicket.status !== 'Resolved' && activeTicket.status !== 'Closed') && (
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {(activeTicket.status === 'Open' ||
                    activeTicket.status === 'Reopened' ||
                    activeTicket.status === 'Escalated') && (
                    <button
                      type="button"
                      onClick={() => onStartTicket(activeTicket.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-control bg-surface text-ink-primary border border-border-strong hover:bg-surface-muted text-[13.5px] font-semibold transition-colors"
                    >
                      <Play className="w-4 h-4" aria-hidden="true" />
                      <span>Mulai Kerjakan</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onOpenResolveModal(activeTicket.id, activeTicket.solutionNote || undefined)
                    }
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-control bg-primary text-white hover:bg-primary-hover text-[13.5px] font-semibold transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Tandai Selesai (Resolved)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenEscalateModal(activeTicket.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-control bg-critical-soft text-critical-ink border border-critical-border hover:bg-critical hover:text-white text-[13.5px] font-semibold transition-colors"
                  >
                    <AlertOctagon className="w-4 h-4" aria-hidden="true" />
                    <span>Eskalasi ke Tier 2 / Vendor</span>
                  </button>
                </div>
              )}

              {/* Connected Timeline Rail */}
              <div className="pt-4 border-t border-border-hairline">
                <p className="text-[13px] font-semibold text-ink-primary mb-3">
                  Timeline Log Aktivitas
                </p>
                <ol className="relative border-l border-border-strong ml-2 flex flex-col gap-3">
                  {activeTicket.timeline.map((item, idx) => (
                    <li key={`${item.time}-${idx}`} className="pl-4 relative text-[13px]">
                      <span className="w-2 h-2 rounded-full bg-brand ring-4 ring-surface absolute -left-[4.5px] top-1.5" />
                      <span className="font-mono text-[12px] font-semibold text-ink-primary mr-2">
                        {item.time}
                      </span>
                      <span className="text-ink-secondary">{item.text}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
