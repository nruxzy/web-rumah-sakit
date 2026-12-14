import { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  QrCode,
  Search,
  Star,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { PriorityBadge, SlaPill, StatusBadge, TicketStepper } from '../components/Badges';
import { ModalShell } from '../components/ModalShell';
import { ASSETS, CATEGORIES } from '../data/seedData';
import type { KbArticle, SlaComputation, Ticket, TicketCategory } from '../types';

/* ==================== SUB-LAYAR 1: SCAN & PILIH QR ASET ==================== */
export function QrScanModal({
  onSelectAsset,
  onClose,
}: {
  onSelectAsset: (assetId: string) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<'list' | 'cam'>('list');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return ASSETS.filter(
      (a) =>
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.unit.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <ModalShell
      title="Scan & Pilih QR Aset Rumah Sakit"
      subtitle="Pindai stiker QR pada perangkat atau pilih langsung untuk auto-fill form tiket."
      onClose={onClose}
    >
      <div className="inline-flex items-center gap-1 bg-surface-muted p-1 rounded-control border border-border-hairline self-start">
        <button
          type="button"
          onClick={() => setTab('list')}
          className={`px-3.5 py-1.5 rounded-badge text-[13px] font-semibold transition-colors ${
            tab === 'list' ? 'bg-primary text-white' : 'text-ink-secondary hover:text-ink-primary'
          }`}
        >
          Daftar Pilih Cepat Aset RS
        </button>
        <button
          type="button"
          onClick={() => setTab('cam')}
          className={`px-3.5 py-1.5 rounded-badge text-[13px] font-semibold transition-colors ${
            tab === 'cam' ? 'bg-primary text-white' : 'text-ink-secondary hover:text-ink-primary'
          }`}
        >
          Simulasi Scan Kamera QR
        </button>
      </div>

      {tab === 'list' ? (
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari unit (IGD, Kamar Operasi, Radiologi) atau nama aset..."
              className="w-full pl-9 pr-3 py-2 rounded-control border border-border-hairline bg-surface text-[13.5px] text-ink-primary focus:border-brand"
            />
          </div>

          <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
            {filtered.map((asset) => (
              <div
                key={asset.id}
                className="p-3.5 rounded-control border border-border-hairline bg-surface-subtle hover:border-brand flex items-center justify-between gap-3 transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[13.5px] text-ink-primary truncate">
                    {asset.name}
                  </p>
                  <p className="text-[12.5px] text-ink-muted mt-0.5">
                    {asset.unit} — {asset.category} —{' '}
                    <span className="font-mono text-brand font-medium">{asset.id}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectAsset(asset.id)}
                  className="px-3 py-1.5 rounded-control bg-primary text-white hover:bg-primary-hover text-[12.5px] font-semibold shrink-0 transition-colors"
                >
                  Pilih Aset
                </button>
              </div>
            ))}
            {filtered.length === 0 && (
              <p className="py-6 text-center text-[13px] text-ink-muted">
                Aset tidak ditemukan untuk kata kunci tersebut.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center py-2">
          <div className="aspect-square max-w-[240px] w-full mx-auto rounded-panel bg-ink-primary text-white p-5 relative overflow-hidden flex flex-col items-center justify-center gap-3">
            {/* Scanner corner reticles */}
            <span className="w-6 h-6 border-t-2 border-l-2 border-brand absolute top-4 left-4 rounded-tl" />
            <span className="w-6 h-6 border-t-2 border-r-2 border-brand absolute top-4 right-4 rounded-tr" />
            <span className="w-6 h-6 border-b-2 border-l-2 border-brand absolute bottom-4 left-4 rounded-bl" />
            <span className="w-6 h-6 border-b-2 border-r-2 border-brand absolute bottom-4 right-4 rounded-br" />
            {/* Animated scan line */}
            <div className="absolute inset-x-5 top-5 h-0.5 bg-brand shadow-[0_0_12px_#0B6E75] animate-scan-line" />
            <QrCode className="w-14 h-14 text-white/90" aria-hidden="true" />
            <p className="text-[12px] text-white/75 text-center leading-snug">
              Posisikan stiker QR perangkat di dalam bingkai kamera
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <h4 className="font-display font-bold text-[16px] text-ink-primary">Panduan Cepat</h4>
            <ol className="text-[13.5px] text-ink-secondary space-y-1.5 list-decimal list-inside">
              <li>Cari stiker QR putih di sisi kanan monitor atau bodi printer.</li>
              <li>Sistem otomatis mengisi Unit/Ruangan, Kategori, dan ID Aset.</li>
            </ol>
            <button
              type="button"
              onClick={() => onSelectAsset('QR-IGD-PRT04')}
              className="mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-control bg-brand text-white hover:bg-brand-hover text-[13.5px] font-semibold transition-colors"
            >
              <QrCode className="w-4 h-4" aria-hidden="true" />
              <span>Simulasikan Scan QR-IGD-PRT04</span>
            </button>
          </div>
        </div>
      )}

      <div className="flex justify-end pt-3 border-t border-border-hairline">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-control bg-surface border border-border-hairline hover:bg-surface-muted text-[13px] font-semibold text-ink-primary"
        >
          Tutup
        </button>
      </div>
    </ModalShell>
  );
}

/* ==================== SUB-LAYAR 2: KONFIRMASI TIKET BERHASIL ==================== */
export function TicketCreatedModal({
  ticketId,
  slaInfo,
  routedTech,
  onTrack,
  onClose,
}: {
  ticketId: string;
  slaInfo: SlaComputation;
  routedTech: { name: string; specialty: string; queuePos: number };
  onTrack: () => void;
  onClose: () => void;
}) {
  return (
    <ModalShell title="Tiket Berhasil Dibuat & Terjadwal" maxWidthClass="max-w-lg" onClose={onClose}>
      <div className="flex flex-col items-center text-center gap-2.5 py-2">
        <div className="w-12 h-12 rounded-full bg-safe-soft text-safe flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
        </div>
        <p className="font-mono font-semibold text-[26px] tracking-tight text-ink-primary">
          {ticketId}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <PriorityBadge priority={slaInfo.priority} />
          <span className="text-[13px] text-ink-secondary">
            Respon <strong>{slaInfo.respTarget}</strong> — Resolusi <strong>{slaInfo.slaTarget}</strong>
          </span>
        </div>
      </div>

      <div className="p-4 rounded-control bg-surface-subtle border border-border-hairline flex items-center justify-between gap-4">
        <div>
          <p className="text-[12px] font-medium text-ink-muted">
            Otomatis Ditugaskan ke Teknisi (Auto-Routing)
          </p>
          <p className="font-display font-bold text-[16px] text-ink-primary mt-0.5">
            {routedTech.name}
          </p>
          <p className="text-[12.5px] text-ink-secondary mt-0.5">
            Spesialis {routedTech.specialty} — Posisi antrean ke-{routedTech.queuePos} (beban
            terendah)
          </p>
        </div>
        <div className="w-10 h-10 rounded-control bg-brand-soft text-brand flex items-center justify-center shrink-0">
          <UserCheck className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2.5 pt-3 border-t border-border-hairline">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-control bg-surface border border-border-hairline hover:bg-surface-muted text-[13px] font-semibold text-ink-primary"
        >
          Buat Tiket Baru
        </button>
        <button
          type="button"
          onClick={onTrack}
          className="px-4 py-2 rounded-control bg-primary text-white hover:bg-primary-hover text-[13px] font-semibold"
        >
          Lacak Status Tiket
        </button>
      </div>
    </ModalShell>
  );
}

/* ==================== SUB-LAYAR 3: DETAIL & PELACAKAN TIKET STAF ==================== */
export function TicketDetailModal({
  ticket,
  now,
  onOpenRating,
  onOpenReopen,
  onClose,
}: {
  ticket: Ticket;
  now: number;
  onOpenRating: () => void;
  onOpenReopen: () => void;
  onClose: () => void;
}) {
  return (
    <ModalShell title={`Detail & Pelacakan Tiket — ${ticket.id}`} onClose={onClose}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <PriorityBadge priority={ticket.priority} />
          <StatusBadge status={ticket.status} />
        </div>
        <SlaPill ticket={ticket} now={now} compact />
      </div>

      <div>
        <h4 className="font-display font-bold text-[18px] text-ink-primary">{ticket.title}</h4>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-ink-muted mt-1">
          <span>
            Unit: <strong className="text-ink-primary">{ticket.unit}</strong>
          </span>
          <span>
            ID Aset: <span className="font-mono text-ink-primary">{ticket.assetId || '-'}</span>
          </span>
          <span>
            Teknisi: <strong className="text-ink-primary">{ticket.assignee}</strong>
          </span>
        </div>
      </div>

      <p className="text-[14px] text-ink-primary leading-relaxed">{ticket.description}</p>

      <div className="p-4 rounded-control bg-surface-subtle border border-border-hairline">
        <p className="text-[13px] font-semibold text-ink-primary mb-3">Progres Penanganan</p>
        <TicketStepper ticket={ticket} detailed />
      </div>

      {ticket.photo && (
        <div>
          <p className="text-[13px] font-semibold text-ink-primary mb-1.5">Foto Error Terlampir</p>
          <img
            src={ticket.photo}
            alt="Foto error"
            className="w-full max-h-52 object-cover rounded-control border border-border-hairline"
          />
        </div>
      )}

      {ticket.proofPhoto && (
        <div>
          <p className="text-[13px] font-semibold text-safe-ink mb-1.5">Foto Bukti Perbaikan</p>
          <img
            src={ticket.proofPhoto}
            alt="Foto bukti perbaikan"
            className="w-full max-h-52 object-cover rounded-control border border-safe-border"
          />
        </div>
      )}

      {ticket.solutionNote && (
        <div className="p-3.5 rounded-control bg-safe-soft/65 border border-safe-border text-[13.5px] text-safe-ink">
          <strong>Catatan Solusi Teknisi:</strong> {ticket.solutionNote}
        </div>
      )}

      {ticket.rating && (
        <div className="p-3.5 rounded-control bg-surface-subtle border border-border-hairline text-[13.5px]">
          <p className="font-semibold text-ink-primary">
            Evaluasi Pelapor ({ticket.rating}/5 ★)
          </p>
          <p className="text-ink-secondary mt-0.5">
            {ticket.ratingNote || 'Tidak ada catatan tambahan.'}
          </p>
          {ticket.ratingTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {ticket.ratingTags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-surface border border-border-hairline text-[12px] font-medium text-ink-primary"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <div>
        <p className="text-[13px] font-semibold text-ink-primary mb-2.5">
          Timeline Log Aktivitas Real-Time
        </p>
        <ol className="relative border-l border-border-strong ml-2 flex flex-col gap-2.5">
          {ticket.timeline.map((item, idx) => (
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

      {ticket.status === 'Resolved' ? (
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-4 border-t border-border-hairline">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-control bg-surface border border-border-hairline hover:bg-surface-muted text-[13px] font-semibold"
          >
            Tutup
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenReopen}
              className="px-4 py-2 rounded-control bg-surface text-ink-primary border border-border-strong hover:bg-surface-muted text-[13px] font-semibold"
            >
              Belum Selesai / Reopen
            </button>
            <button
              type="button"
              onClick={onOpenRating}
              className="px-4 py-2 rounded-control bg-primary text-white hover:bg-primary-hover text-[13px] font-semibold"
            >
              Konfirmasi Selesai &amp; Beri Rating
            </button>
          </div>
        </div>
      ) : (
        <div className="flex justify-end pt-4 border-t border-border-hairline">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-control bg-primary text-white hover:bg-primary-hover text-[13px] font-semibold"
          >
            Tutup
          </button>
        </div>
      )}
    </ModalShell>
  );
}

/* ==================== SUB-LAYAR 4: EVALUASI LAYANAN & RATING ==================== */
const STAR_LABELS: Record<number, string> = {
  1: 'Sangat Kurang',
  2: 'Kurang',
  3: 'Cukup',
  4: 'Puas',
  5: 'Sangat Puas',
};
const QUICK_TAGS = ['Respon Cepat', 'Teknisi Ramah', 'Masalah Tuntas', 'Komunikasi Jelas'];

export function RatingModal({
  ticket,
  onSubmit,
  onClose,
}: {
  ticket: Ticket;
  onSubmit: (rating: number, tags: string[], note: string) => void;
  onClose: () => void;
}) {
  const [stars, setStars] = useState(5);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Respon Cepat', 'Masalah Tuntas']);
  const [note, setNote] = useState('');

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]
    );
  }

  return (
    <ModalShell
      title={`Evaluasi Layanan & Rating Kepuasan — ${ticket.id}`}
      subtitle={`Teknisi: ${ticket.assignee}`}
      maxWidthClass="max-w-lg"
      onClose={onClose}
    >
      <p className="text-[13.5px] text-ink-secondary">
        Solusi dari <strong className="text-ink-primary">{ticket.assignee}</strong>:{' '}
        {ticket.solutionNote || 'Kendala selesai ditangani.'}
      </p>

      <div className="flex flex-col items-center gap-2 py-4 rounded-control bg-surface-subtle border border-border-hairline">
        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Pilih bintang">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setStars(n)}
              aria-label={`${n} bintang — ${STAR_LABELS[n]}`}
              className="p-1 transition-transform hover:scale-110"
            >
              <Star
                className={`w-8 h-8 ${
                  n <= stars ? 'text-warning fill-warning' : 'text-border-strong'
                }`}
              />
            </button>
          ))}
        </div>
        <span className="text-[13.5px] font-semibold text-ink-primary">
          {stars} / 5 — {STAR_LABELS[stars]}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-[13px] font-semibold text-ink-primary">
          Tag Evaluasi Cepat (pilih satu atau lebih)
        </span>
        <div className="flex flex-wrap gap-2">
          {QUICK_TAGS.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`px-3 py-1.5 rounded-full border text-[12.5px] font-semibold transition-colors ${
                  active
                    ? 'bg-primary text-white border-primary'
                    : 'bg-surface text-ink-secondary border-border-hairline hover:border-border-strong'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-ink-primary">
          Catatan / Saran (Opsional)
        </span>
        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Tuliskan masukan singkat untuk tim IT..."
          className="w-full px-3 py-2 rounded-control border border-border-hairline bg-surface text-[13.5px] focus:border-brand"
        />
      </label>

      <div className="flex justify-end gap-2.5 pt-3 border-t border-border-hairline">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-control bg-surface border border-border-hairline hover:bg-surface-muted text-[13px] font-semibold"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={() => onSubmit(stars, selectedTags, note.trim())}
          className="px-4 py-2 rounded-control bg-primary text-white hover:bg-primary-hover text-[13px] font-semibold"
        >
          Kirim Penilaian &amp; Tutup Tiket
        </button>
      </div>
    </ModalShell>
  );
}

/* ==================== SUB-LAYAR 5: BUKA KEMBALI TIKET (REOPEN) ==================== */
const REOPEN_CAUSES = ['Kendala muncul lagi', 'Perbaikan belum tuntas', 'Muncul error baru'];

export function ReopenModal({
  ticket,
  onSubmit,
  onClose,
}: {
  ticket: Ticket;
  onSubmit: (reason: string, extraPhoto: string) => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState('');
  const [photo, setPhoto] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [error, setError] = useState(false);

  function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setPhotoName(f.name);
    const r = new FileReader();
    r.onload = (ev) => setPhoto(typeof ev.target?.result === 'string' ? ev.target.result : '');
    r.readAsDataURL(f);
  }

  function handleConfirm() {
    if (!reason.trim()) {
      setError(true);
      return;
    }
    onSubmit(reason.trim(), photo);
  }

  return (
    <ModalShell
      title={`Buka Kembali Tiket (Reopen) — ${ticket.id}`}
      maxWidthClass="max-w-lg"
      onClose={onClose}
    >
      <div className="p-3.5 rounded-control bg-surface-subtle border border-border-hairline text-[13px]">
        <strong className="text-ink-primary">{ticket.title}</strong>
        <p className="text-ink-muted mt-0.5">
          Unit: {ticket.unit} — Teknisi sebelumnya: {ticket.assignee}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-[13px] font-semibold text-ink-primary">Pilih Penyebab Cepat</span>
        <div className="flex flex-wrap gap-2">
          {REOPEN_CAUSES.map((cause) => (
            <button
              key={cause}
              type="button"
              onClick={() => {
                setReason(`${cause}: `);
                setError(false);
              }}
              className="px-3 py-1.5 rounded-control border border-border-hairline bg-surface hover:bg-surface-muted text-[12.5px] font-medium text-ink-primary"
            >
              {cause}
            </button>
          ))}
        </div>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-ink-primary">
          Penjelasan Singkat <span className="text-critical">*</span>
        </span>
        <textarea
          rows={3}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            if (e.target.value.trim()) setError(false);
          }}
          placeholder="Jelaskan kendala yang masih muncul..."
          className={`w-full px-3 py-2 rounded-control border bg-surface text-[13.5px] ${
            error ? 'border-critical' : 'border-border-hairline focus:border-brand'
          }`}
        />
        {error && (
          <span className="text-[12px] text-critical">
            Mohon isi penjelasan singkat penyebab reopen.
          </span>
        )}
      </label>

      <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-control border border-dashed border-border-strong bg-surface-subtle hover:bg-surface-muted cursor-pointer">
        <span className="inline-flex items-center gap-2 text-[13px] text-ink-muted truncate">
          <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
          {photoName ? `Terlampir: ${photoName}` : 'Upload foto error tambahan (opsional)'}
        </span>
        <span className="px-2.5 py-1 rounded-badge bg-surface border border-border-hairline text-[12px] font-semibold text-ink-primary shrink-0">
          Pilih Foto
        </span>
        <input type="file" accept="image/*" onChange={handlePhoto} className="sr-only" />
      </label>

      <div className="flex justify-end gap-2.5 pt-3 border-t border-border-hairline">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-control bg-surface border border-border-hairline hover:bg-surface-muted text-[13px] font-semibold"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          className="px-4 py-2 rounded-control bg-critical text-white hover:bg-critical-hover text-[13px] font-semibold"
        >
          Ajukan Penanganan Ulang
        </button>
      </div>
    </ModalShell>
  );
}

/* ==================== SUB-LAYAR 9A: DETAIL PANDUAN KB ==================== */
export function KbGuideModal({
  article,
  onCreateTicketFromKb,
  onSolved,
  onClose,
}: {
  article: KbArticle;
  onCreateTicketFromKb: () => void;
  onSolved: () => void;
  onClose: () => void;
}) {
  const stepLines = article.steps.split('\n').filter(Boolean);

  return (
    <ModalShell title={article.title} onClose={onClose}>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="px-2.5 py-0.5 rounded-badge bg-surface-muted text-ink-secondary text-[12px] font-semibold">
          {article.category}
        </span>
        <span className="font-mono text-[12.5px] text-brand font-semibold">{article.id}</span>
        <span className="inline-flex items-center gap-1 text-[13px] text-ink-muted">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          Estimasi: <strong className="text-ink-primary">{article.estTime || '~30 detik'}</strong>
        </span>
      </div>

      <div className="p-4 rounded-control bg-surface-subtle border border-border-hairline flex flex-col gap-2.5">
        {stepLines.map((line, i) => (
          <p key={i} className="text-[14px] text-ink-primary leading-relaxed">
            {line}
          </p>
        ))}
      </div>

      <div className="flex flex-wrap justify-end gap-2.5 pt-3 border-t border-border-hairline">
        <button
          type="button"
          onClick={onCreateTicketFromKb}
          className="px-4 py-2 rounded-control bg-surface text-ink-primary border border-border-strong hover:bg-surface-muted text-[13px] font-semibold"
        >
          Masih Bermasalah? Buat Tiket
        </button>
        <button
          type="button"
          onClick={onSolved}
          className="px-4 py-2 rounded-control bg-primary text-white hover:bg-primary-hover text-[13px] font-semibold"
        >
          Masalah Teratasi (Tutup)
        </button>
      </div>
    </ModalShell>
  );
}

/* ==================== SUB-LAYAR 9B: TAMBAH PANDUAN KB BARU ==================== */
export function AddKbModal({
  onSubmit,
  onClose,
}: {
  onSubmit: (data: {
    title: string;
    category: TicketCategory;
    keywords: string[];
    steps: string;
  }) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TicketCategory>('SIMRS/RME');
  const [keywords, setKeywords] = useState('');
  const [steps, setSteps] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !keywords.trim() || !steps.trim()) return;
    onSubmit({
      title: title.trim(),
      category,
      keywords: keywords
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      steps: steps.trim(),
    });
  }

  return (
    <ModalShell
      title="Tambah Panduan Knowledge Base Baru"
      subtitle="Panduan baru langsung aktif sebagai saran otomatis saat staf mengetik laporan."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-ink-primary">
            Judul Panduan <span className="text-critical">*</span>
          </span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Mengatasi Barcode Scanner Tidak Bunyi"
            className="px-3 py-2 rounded-control border border-border-hairline text-[13.5px] focus:border-brand"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-ink-primary">Kategori</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as TicketCategory)}
            className="px-3 py-2 rounded-control border border-border-hairline text-[13.5px] focus:border-brand"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-ink-primary">
            Kata Kunci Pencarian (pisahkan koma) <span className="text-critical">*</span>
          </span>
          <input
            type="text"
            required
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="scanner, barcode, resep"
            className="px-3 py-2 rounded-control border border-border-hairline text-[13.5px] focus:border-brand"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-ink-primary">
            Langkah Solusi <span className="text-critical">*</span>
          </span>
          <textarea
            rows={4}
            required
            value={steps}
            onChange={(e) => setSteps(e.target.value)}
            placeholder="1. Cek kabel USB pada workstation..."
            className="px-3 py-2 rounded-control border border-border-hairline text-[13.5px] focus:border-brand"
          />
        </label>

        <div className="flex justify-end gap-2.5 pt-3 border-t border-border-hairline">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-control bg-surface border border-border-hairline hover:bg-surface-muted text-[13px] font-semibold"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-control bg-primary text-white hover:bg-primary-hover text-[13px] font-semibold"
          >
            Simpan Panduan
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* ==================== SUB-LAYAR 10: DETAIL RIWAYAT ASET TI ==================== */
export function AssetHistoryModal({
  assetId,
  tickets,
  onReportForAsset,
  onClose,
}: {
  assetId: string;
  tickets: Ticket[];
  onReportForAsset: (assetId: string) => void;
  onClose: () => void;
}) {
  const asset = ASSETS.find((a) => a.id === assetId);
  if (!asset) return null;

  const liveHist = tickets.filter((t) => t.assetId === asset.id);
  const legacyHist = asset.legacyHistory ?? [];
  const totalCount = liveHist.length + legacyHist.length;
  const latestTicket = liveHist.length > 0 ? liveHist[0] : null;

  return (
    <ModalShell title={`Detail Riwayat Aset TI — ${asset.id}`} onClose={onClose}>
      <div className="p-4 rounded-control bg-surface-subtle border border-border-hairline flex flex-wrap items-center justify-between gap-4">
        <div>
          <h4 className="font-display font-bold text-[17px] text-ink-primary">{asset.name}</h4>
          <p className="text-[13px] text-ink-secondary mt-0.5">
            {asset.locationDetail} ({asset.unit}) — {asset.category}
          </p>
          <p className="text-[12.5px] text-ink-muted mt-0.5">
            IP Perangkat: <span className="font-mono text-ink-primary">{asset.ipAddress}</span>
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="font-mono text-[13px] font-semibold text-ink-primary">
            Total Gangguan: {totalCount} Kali
          </p>
          <div className="mt-1 flex sm:justify-end">
            {latestTicket ? (
              <StatusBadge status={latestTicket.status} />
            ) : (
              <span className="px-2 py-0.5 rounded-badge bg-safe-soft text-safe-ink text-[11.5px] font-semibold">
                Normal
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 max-h-72 overflow-y-auto pr-1">
        <p className="text-[13px] font-semibold text-ink-primary">
          Histori Tiket Perbaikan Perangkat
        </p>

        {liveHist.map((h) => (
          <div
            key={h.id}
            className="p-3.5 rounded-control border border-border-hairline bg-surface flex flex-col gap-1"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[12.5px] font-semibold text-brand">{h.id}</span>
              <StatusBadge status={h.status} />
            </div>
            <p className="text-[13.5px] font-semibold text-ink-primary">{h.title}</p>
            <p className="text-[12.5px] text-ink-secondary">
              {h.solutionNote || `Ditangani oleh ${h.assignee}`}
            </p>
          </div>
        ))}

        {legacyHist.map((lh) => (
          <div
            key={lh.ticketId}
            className="p-3.5 rounded-control border border-border-hairline bg-surface-subtle flex flex-col gap-1"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[12px] font-semibold text-ink-secondary">
                  {lh.ticketId}
                </span>
                <span className="text-[12px] text-ink-muted">{lh.date}</span>
              </div>
              <StatusBadge status={lh.status} />
            </div>
            <p className="text-[13px] text-ink-primary">{lh.summary}</p>
            <p className="text-[12px] text-ink-muted">Teknisi: {lh.technician}</p>
          </div>
        ))}

        {totalCount === 0 && (
          <p className="text-[13px] text-ink-muted py-4 text-center">
            Belum ada catatan gangguan untuk aset ini.
          </p>
        )}
      </div>

      <div className="flex flex-wrap justify-end gap-2.5 pt-3 border-t border-border-hairline">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-control bg-surface border border-border-hairline hover:bg-surface-muted text-[13px] font-semibold"
        >
          Tutup
        </button>
        <button
          type="button"
          onClick={() => onReportForAsset(asset.id)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-control bg-primary text-white hover:bg-primary-hover text-[13px] font-semibold"
        >
          <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Laporkan Gangguan untuk Aset Ini</span>
        </button>
      </div>
    </ModalShell>
  );
}
