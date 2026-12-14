import { useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Lightbulb,
  QrCode,
  Search,
  Send,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import {
  PriorityBadge,
  SlaPill,
  StatusBadge,
  TicketStepper,
  getPriorityEdgeClass,
} from '../components/Badges';
import { ASSETS, CATEGORIES, HOSPITAL_UNITS } from '../data/seedData';
import type { HospitalUnit, KbArticle, Ticket, TicketCategory } from '../types';
import { autoRouteTechnician, computePriorityAndSla } from '../utils/sla';

export interface StaffFormDraft {
  reporter: string;
  unit: HospitalUnit | '';
  category: TicketCategory;
  assetId: string;
  title: string;
  description: string;
  photo: string;
  photoName: string;
}

interface StafPortalViewProps {
  tickets: Ticket[];
  kbArticles: KbArticle[];
  now: number;
  draft: StaffFormDraft;
  onChangeDraft: (updater: (prev: StaffFormDraft) => StaffFormDraft) => void;
  onOpenQrScan: () => void;
  onCreateTicket: (draft: StaffFormDraft) => void;
  onOpenTicketDetail: (ticketId: string) => void;
  onOpenRating: (ticketId: string) => void;
  onOpenReopen: (ticketId: string) => void;
  onOpenKbGuide: (kbId: string) => void;
  onSelfSolved: () => void;
}

export function StafPortalView({
  tickets,
  kbArticles,
  now,
  draft,
  onChangeDraft,
  onOpenQrScan,
  onCreateTicket,
  onOpenTicketDetail,
  onOpenRating,
  onOpenReopen,
  onOpenKbGuide,
  onSelfSolved,
}: StafPortalViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'Resolved' | 'Closed'>('all');
  const [errors, setErrors] = useState<{
    reporter?: boolean;
    unit?: boolean;
    title?: boolean;
    description?: boolean;
  }>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedAsset = useMemo(
    () => (draft.assetId ? ASSETS.find((a) => a.id === draft.assetId) : undefined),
    [draft.assetId]
  );

  // Live Auto-Priority & Routing preview once Unit is chosen
  const liveSlaPreview = useMemo(() => {
    if (!draft.unit) return null;
    const sla = computePriorityAndSla(draft.unit, draft.category);
    const routed = autoRouteTechnician(tickets, draft.category);
    return { sla, routed };
  }, [draft.unit, draft.category, tickets]);

  // Live Knowledge Base Match on typing
  const matchedKb = useMemo(() => {
    const text = `${draft.title} ${draft.description}`.toLowerCase();
    if (text.trim().length <= 2) return null;
    return (
      kbArticles.find((k) =>
        k.keywords.some((kw) => kw && text.includes(kw.toLowerCase()))
      ) || null
    );
  }, [draft.title, draft.description, kbArticles]);

  const filteredTickets = useMemo(() => {
    const q = search.toLowerCase().trim();
    return tickets.filter((t) => {
      const matchSearch =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.unit.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active'
          ? t.status !== 'Resolved' && t.status !== 'Closed'
          : t.status === statusFilter);
      return matchSearch && matchStatus;
    });
  }, [tickets, search, statusFilter]);

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = typeof ev.target?.result === 'string' ? ev.target.result : '';
      onChangeDraft((prev) => ({ ...prev, photo: dataUrl, photoName: file.name }));
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = {
      reporter: !draft.reporter.trim(),
      unit: !draft.unit,
      title: !draft.title.trim(),
      description: !draft.description.trim(),
    };
    setErrors(nextErrors);
    if (nextErrors.reporter || nextErrors.unit || nextErrors.title || nextErrors.description) {
      return;
    }
    onCreateTicket(draft);
    setErrors({});
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <section className="flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-[26px] leading-tight tracking-[-0.02em] text-ink-primary">
            Portal Staf RS — Buat &amp; Lacak Tiket
          </h1>
          <p className="text-[14px] text-ink-secondary mt-1 max-w-[68ch]">
            Pelaporan gangguan teknis &lt; 30 detik. Sistem otomatis menentukan prioritas, target SLA,
            dan teknisi dengan beban paling sedikit.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-control bg-surface border border-border-hairline shadow-panel shrink-0">
          <Zap className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
          <span className="text-[12.5px] font-medium text-ink-secondary">
            Auto-Routing Aktif — Anti-Duplikasi &amp; Anti-Lost Ticket
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Quick Report Form */}
        <div className="lg:col-span-5 bg-surface border border-border-hairline rounded-panel shadow-panel p-6 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-border-hairline">
            <div>
              <h2 className="font-display font-bold text-[17px] text-ink-primary">
                Form Buat Tiket Cepat
              </h2>
              <p className="text-[13px] text-ink-muted mt-0.5">
                Isi manual atau pindai QR pada perangkat
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenQrScan}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-control bg-brand-soft text-brand border border-brand-border hover:bg-brand hover:text-white text-[13px] font-semibold transition-colors shrink-0"
            >
              <QrCode className="w-4 h-4" aria-hidden="true" />
              <span>Scan / Pilih QR</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            {/* Selected QR Asset Banner */}
            {selectedAsset && (
              <div className="p-3 rounded-control bg-brand-soft/70 border border-brand-border flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-badge bg-brand text-white flex items-center justify-center shrink-0">
                    <QrCode className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold text-ink-primary truncate">
                      ID Aset: <span className="font-mono text-brand">{selectedAsset.id}</span>
                    </p>
                    <p className="text-[12.5px] text-ink-secondary truncate">
                      {selectedAsset.name} ({selectedAsset.unit})
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Hapus aset QR"
                  onClick={() => onChangeDraft((prev) => ({ ...prev, assetId: '' }))}
                  className="p-1 rounded-badge text-ink-muted hover:text-ink-primary hover:bg-surface/80"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-ink-primary">
                  Nama Pelapor <span className="text-critical">*</span>
                </span>
                <input
                  type="text"
                  value={draft.reporter}
                  onChange={(e) => {
                    const val = e.target.value;
                    onChangeDraft((prev) => ({ ...prev, reporter: val }));
                    if (errors.reporter && val.trim()) setErrors((er) => ({ ...er, reporter: false }));
                  }}
                  placeholder="Nama lengkap staf"
                  className={`w-full px-3 py-2 rounded-control border text-[13.5px] bg-surface text-ink-primary transition-colors ${
                    errors.reporter
                      ? 'border-critical focus:border-critical'
                      : 'border-border-hairline hover:border-border-strong focus:border-brand'
                  }`}
                />
                {errors.reporter && (
                  <span className="text-[12px] text-critical">Nama pelapor wajib diisi.</span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[13px] font-semibold text-ink-primary">
                  Unit / Ruangan <span className="text-critical">*</span>
                </span>
                <select
                  value={draft.unit}
                  onChange={(e) => {
                    const val = e.target.value as HospitalUnit | '';
                    onChangeDraft((prev) => ({ ...prev, unit: val }));
                    if (errors.unit && val) setErrors((er) => ({ ...er, unit: false }));
                  }}
                  className={`w-full px-3 py-2 rounded-control border text-[13.5px] bg-surface text-ink-primary transition-colors ${
                    errors.unit
                      ? 'border-critical focus:border-critical'
                      : 'border-border-hairline hover:border-border-strong focus:border-brand'
                  }`}
                >
                  <option value="">Pilih unit...</option>
                  {HOSPITAL_UNITS.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
                {errors.unit && (
                  <span className="text-[12px] text-critical">Unit/Ruangan wajib dipilih.</span>
                )}
              </label>
            </div>

            {/* Category Segmented Radio */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-ink-primary">
                Kategori Masalah <span className="text-critical">*</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {CATEGORIES.map((cat) => {
                  const selected = draft.category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onChangeDraft((prev) => ({ ...prev, category: cat }))}
                      aria-pressed={selected}
                      className={`px-3 py-2 rounded-control border text-[13px] font-semibold text-center transition-colors ${
                        selected
                          ? 'bg-primary text-white border-primary'
                          : 'bg-surface text-ink-secondary border-border-hairline hover:bg-surface-subtle hover:text-ink-primary'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Auto-Priority & SLA Preview */}
            {liveSlaPreview && (
              <div className="p-3 rounded-control bg-surface-subtle border border-border-hairline flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
                    <span className="text-[12.5px] font-semibold text-ink-primary">
                      Estimasi Otomatis SLA
                    </span>
                  </div>
                  <PriorityBadge priority={liveSlaPreview.sla.priority} />
                </div>
                <p className="text-[12.5px] text-ink-secondary">
                  Target Respon <strong className="text-ink-primary">{liveSlaPreview.sla.respTarget}</strong>, Resolusi{' '}
                  <strong className="text-ink-primary">{liveSlaPreview.sla.slaTarget}</strong>. Auto-routing ke{' '}
                  <strong className="text-ink-primary">{liveSlaPreview.routed.name}</strong> (antrean ke-
                  {liveSlaPreview.routed.queuePos}).
                </p>
              </div>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-ink-primary">
                Judul Gangguan <span className="text-critical">*</span>
              </span>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => {
                  const val = e.target.value;
                  onChangeDraft((prev) => ({ ...prev, title: val }));
                  if (errors.title && val.trim()) setErrors((er) => ({ ...er, title: false }));
                }}
                placeholder="Contoh: Printer gelang pasien lampu merah"
                className={`w-full px-3 py-2 rounded-control border text-[13.5px] bg-surface text-ink-primary transition-colors ${
                  errors.title
                    ? 'border-critical focus:border-critical'
                    : 'border-border-hairline hover:border-border-strong focus:border-brand'
                }`}
              />
              {errors.title && (
                <span className="text-[12px] text-critical">Judul gangguan wajib diisi.</span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-ink-primary">
                Deskripsi Singkat <span className="text-critical">*</span>
              </span>
              <textarea
                rows={2}
                value={draft.description}
                onChange={(e) => {
                  const val = e.target.value;
                  onChangeDraft((prev) => ({ ...prev, description: val }));
                  if (errors.description && val.trim())
                    setErrors((er) => ({ ...er, description: false }));
                }}
                placeholder="Jelaskan kendala singkat (ketik 'printer', 'SIMRS', 'PACS', atau 'login' untuk saran cepat)..."
                className={`w-full px-3 py-2 rounded-control border text-[13.5px] bg-surface text-ink-primary transition-colors ${
                  errors.description
                    ? 'border-critical focus:border-critical'
                    : 'border-border-hairline hover:border-border-strong focus:border-brand'
                }`}
              />
              {errors.description && (
                <span className="text-[12px] text-critical">Deskripsi singkat wajib diisi.</span>
              )}
            </label>

            {/* Live Knowledge Base Auto-Match */}
            {matchedKb && (
              <div className="p-3.5 rounded-control bg-warning-soft/75 border border-warning-border flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-warning shrink-0" aria-hidden="true" />
                    <span className="text-[13px] font-semibold text-ink-primary">
                      Saran Solusi Cepat (Knowledge Base)
                    </span>
                  </div>
                  <span className="font-mono text-[11.5px] text-ink-muted">{matchedKb.id}</span>
                </div>
                <p className="text-[13px] text-ink-secondary">
                  <strong className="text-ink-primary">{matchedKb.title}</strong> —{' '}
                  {matchedKb.steps.split('\n')[0]}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenKbGuide(matchedKb.id)}
                    className="text-[13px] font-semibold text-ink-primary underline underline-offset-2 hover:text-brand"
                  >
                    Lihat Panduan
                  </button>
                  <button
                    type="button"
                    onClick={onSelfSolved}
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-safe hover:underline underline-offset-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Masalah Teratasi Sendiri</span>
                  </button>
                </div>
              </div>
            )}

            {/* Photo Upload */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-ink-primary">
                Upload Foto Error (Opsional)
              </span>
              <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-control border border-dashed border-border-strong bg-surface-subtle hover:bg-surface-muted cursor-pointer transition-colors">
                <div className="flex items-center gap-2 min-w-0">
                  <Camera className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
                  <span className="text-[13px] text-ink-muted truncate">
                    {draft.photoName || 'Pilih foto layar atau perangkat...'}
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-badge bg-surface border border-border-hairline text-[12px] font-semibold text-ink-primary shrink-0">
                  Unggah
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
              </label>
              {draft.photo && (
                <div className="relative mt-1 rounded-control overflow-hidden border border-border-hairline">
                  <img
                    src={draft.photo}
                    alt="Preview foto error"
                    className="w-full h-32 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onChangeDraft((prev) => ({ ...prev, photo: '', photoName: '' }));
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="absolute top-2 right-2 px-2.5 py-1 rounded-badge bg-primary/90 text-white text-[12px] font-semibold hover:bg-primary"
                  >
                    Hapus
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-control bg-primary text-white hover:bg-primary-hover text-[14px] font-semibold transition-colors mt-1"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Kirim Tiket</span>
            </button>
          </form>
        </div>

        {/* Right: Ticket Tracking Stream */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="font-display font-bold text-[18px] text-ink-primary">
                Daftar Tiket Saya
              </h2>
              <span className="inline-flex items-center justify-center min-w-[26px] h-6 px-2 rounded-full bg-surface text-ink-primary border border-border-hairline text-[12.5px] font-semibold tabular-nums">
                {filteredTickets.length}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-initial">
                <Search
                  className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari ID / Judul..."
                  className="w-full sm:w-48 pl-8 pr-3 py-1.5 rounded-control border border-border-hairline bg-surface text-[13px] text-ink-primary focus:border-brand"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'all' | 'active' | 'Resolved' | 'Closed')
                }
                aria-label="Filter status tiket"
                className="px-3 py-1.5 rounded-control border border-border-hairline bg-surface text-[13px] text-ink-primary focus:border-brand"
              >
                <option value="all">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="Resolved">Perlu Konfirmasi</option>
                <option value="Closed">Selesai</option>
              </select>
            </div>
          </div>

          {filteredTickets.length === 0 ? (
            <div className="bg-surface border border-border-hairline rounded-panel p-10 text-center">
              <p className="text-[14px] font-medium text-ink-secondary">
                Tidak ada tiket yang sesuai filter pencarian.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                }}
                className="mt-3 text-[13px] font-semibold text-brand hover:underline"
              >
                Tampilkan semua tiket
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredTickets.map((ticket) => (
                <article
                  key={ticket.id}
                  className={`bg-surface border border-border-hairline border-l-[4px] ${getPriorityEdgeClass(
                    ticket.priority,
                    ticket.status
                  )} rounded-panel shadow-panel p-5 flex flex-col gap-4 transition-colors hover:border-border-strong`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenTicketDetail(ticket.id)}
                          className="font-mono text-[12.5px] font-semibold text-brand hover:underline underline-offset-2"
                        >
                          {ticket.id}
                        </button>
                        <PriorityBadge priority={ticket.priority} />
                        <StatusBadge status={ticket.status} />
                        <span className="text-[12.5px] text-ink-muted">
                          {ticket.unit}
                          {ticket.assetId ? (
                            <span className="font-mono text-[12px] ml-1.5 text-ink-secondary">
                              [{ticket.assetId}]
                            </span>
                          ) : (
                            <span className="ml-1.5">{ticket.category}</span>
                          )}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenTicketDetail(ticket.id)}
                        className="text-left font-display font-semibold text-[16px] text-ink-primary hover:text-brand transition-colors"
                      >
                        {ticket.title}
                      </button>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0">
                      <SlaPill ticket={ticket} now={now} compact staffMode />
                      <span className="text-[12.5px] text-ink-muted">
                        Teknisi:{' '}
                        <strong className="font-semibold text-ink-primary">{ticket.assignee}</strong>
                      </span>
                    </div>
                  </div>

                  <TicketStepper ticket={ticket} />

                  {ticket.status === 'Resolved' && (
                    <div className="pt-3.5 border-t border-border-hairline flex flex-wrap items-center justify-between gap-3 bg-safe-soft/40 -mx-5 -mb-5 px-5 py-3.5 rounded-b-panel">
                      <span className="text-[13px] text-ink-secondary">
                        Teknisi telah menyelesaikan perbaikan. Mohon konfirmasi:
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenReopen(ticket.id)}
                          className="px-3 py-1.5 rounded-control bg-surface text-ink-primary border border-border-strong hover:bg-surface-muted text-[12.5px] font-semibold transition-colors"
                        >
                          Belum Selesai (Reopen)
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenRating(ticket.id)}
                          className="px-3.5 py-1.5 rounded-control bg-primary text-white hover:bg-primary-hover text-[12.5px] font-semibold transition-colors"
                        >
                          Konfirmasi &amp; Beri Rating
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
