import { useState } from 'react';
import { AlertTriangle, Camera } from 'lucide-react';
import { ModalShell } from '../components/ModalShell';
import { TECHNICIANS } from '../data/seedData';
import type { Ticket } from '../types';
import { techActiveCount } from '../utils/sla';

/* ==================== SUB-LAYAR 6: FORM PENYELESAIAN TEKNISI ==================== */
export function ResolveTicketModal({
  ticket,
  prefillNote,
  onSubmit,
  onClose,
}: {
  ticket: Ticket;
  prefillNote?: string;
  onSubmit: (note: string, proofPhoto: string, saveToKb: boolean) => void;
  onClose: () => void;
}) {
  const [note, setNote] = useState(prefillNote ?? ticket.solutionNote ?? '');
  const [proofPhoto, setProofPhoto] = useState('');
  const [proofName, setProofName] = useState('');
  const [saveToKb, setSaveToKb] = useState(false);
  const [error, setError] = useState(false);

  function handleProofChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setProofName(f.name);
    const r = new FileReader();
    r.onload = (ev) =>
      setProofPhoto(typeof ev.target?.result === 'string' ? ev.target.result : '');
    r.readAsDataURL(f);
  }

  function handleSubmit() {
    if (!note.trim()) {
      setError(true);
      return;
    }
    onSubmit(note.trim(), proofPhoto, saveToKb);
  }

  return (
    <ModalShell
      title={`Form Penyelesaian Masalah — ${ticket.id}`}
      maxWidthClass="max-w-lg"
      onClose={onClose}
    >
      <div className="p-3.5 rounded-control bg-surface-subtle border border-border-hairline text-[13px]">
        <strong className="text-ink-primary">{ticket.title}</strong>
        <p className="text-ink-muted mt-0.5">
          Unit: {ticket.unit} — ID Aset:{' '}
          <span className="font-mono text-ink-primary">{ticket.assetId || '-'}</span>
        </p>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-ink-primary">
          Langkah Perbaikan &amp; Akar Masalah <span className="text-critical">*</span>
        </span>
        <textarea
          rows={4}
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            if (e.target.value.trim()) setError(false);
          }}
          placeholder="Jelaskan tindakan perbaikan yang sudah dilakukan..."
          className={`w-full px-3 py-2 rounded-control border bg-surface text-[13.5px] ${
            error ? 'border-critical' : 'border-border-hairline focus:border-brand'
          }`}
        />
        {error && (
          <span className="text-[12px] text-critical">
            Langkah perbaikan &amp; akar masalah wajib diisi.
          </span>
        )}
      </label>

      <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-control border border-dashed border-border-strong bg-surface-subtle hover:bg-surface-muted cursor-pointer">
        <span className="inline-flex items-center gap-2 text-[13px] text-ink-muted truncate">
          <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
          {proofName ? `Terlampir: ${proofName}` : 'Upload foto bukti perbaikan (opsional)'}
        </span>
        <span className="px-2.5 py-1 rounded-badge bg-surface border border-border-hairline text-[12px] font-semibold text-ink-primary shrink-0">
          Pilih Foto
        </span>
        <input type="file" accept="image/*" onChange={handleProofChange} className="sr-only" />
      </label>

      <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={saveToKb}
          onChange={(e) => setSaveToKb(e.target.checked)}
          className="w-4 h-4 rounded border-border-strong text-brand focus:ring-brand"
        />
        <span className="text-[13px] text-ink-primary">
          Simpan solusi ini ke Knowledge Base sebagai panduan baru
        </span>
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
          onClick={handleSubmit}
          className="px-4 py-2 rounded-control bg-primary text-white hover:bg-primary-hover text-[13px] font-semibold"
        >
          Kirim Status Resolved ke Pelapor
        </button>
      </div>
    </ModalShell>
  );
}

/* ==================== SUB-LAYAR 7: ESKALASI KE TIER 2 / VENDOR ==================== */
const ESCALATION_TARGETS = [
  'Spesialis SIMRS Tier 2',
  'Tim Jaringan Core',
  'Vendor PACS / Hardware Eksternal',
];

export function EscalateModal({
  ticket,
  onSubmit,
  onClose,
}: {
  ticket: Ticket;
  onSubmit: (target: string, reason: string) => void;
  onClose: () => void;
}) {
  const [target, setTarget] = useState(ESCALATION_TARGETS[0]);
  const [reason, setReason] = useState('');
  const [error, setError] = useState(false);

  function handleConfirm() {
    if (!reason.trim()) {
      setError(true);
      return;
    }
    onSubmit(target, reason.trim());
  }

  return (
    <ModalShell
      title={`Eskalasi ke Tier 2 / Vendor — ${ticket.id}`}
      subtitle={`${ticket.unit} — ${ticket.title}`}
      maxWidthClass="max-w-lg"
      onClose={onClose}
    >
      <div className="p-3.5 rounded-control bg-critical-soft border border-critical-border flex items-start gap-2.5 text-[13px] text-critical-ink">
        <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
        <p>
          Alert eskalasi akan langsung muncul di Dashboard Supervisor IT untuk pemantauan SLA ketat.
        </p>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-ink-primary">
          Tujuan Eskalasi <span className="text-critical">*</span>
        </span>
        <select
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className="px-3 py-2 rounded-control border border-border-hairline bg-surface text-[13.5px] focus:border-brand"
        >
          {ESCALATION_TARGETS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-ink-primary">
          Alasan Eskalasi <span className="text-critical">*</span>
        </span>
        <textarea
          rows={3}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            if (e.target.value.trim()) setError(false);
          }}
          placeholder="Jelaskan kendala teknis yang membutuhkan eskalasi..."
          className={`w-full px-3 py-2 rounded-control border bg-surface text-[13.5px] ${
            error ? 'border-critical' : 'border-border-hairline focus:border-brand'
          }`}
        />
        {error && <span className="text-[12px] text-critical">Alasan eskalasi wajib diisi.</span>}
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
          Kirim Eskalasi
        </button>
      </div>
    </ModalShell>
  );
}

/* ==================== SUB-LAYAR 8: REALOKASI TEKNISI SUPERVISOR ==================== */
export function ReallocateModal({
  ticket,
  tickets,
  onSubmit,
  onClose,
}: {
  ticket: Ticket;
  tickets: Ticket[];
  onSubmit: (newTech: string, note: string) => void;
  onClose: () => void;
}) {
  const defaultChoice =
    TECHNICIANS.find((tc) => techActiveCount(tickets, tc.name) <= 1)?.name ?? TECHNICIANS[0].name;
  const [selectedTech, setSelectedTech] = useState(defaultChoice);
  const [note, setNote] = useState('');

  return (
    <ModalShell
      title={`Realokasi Teknisi — ${ticket.id}`}
      subtitle="Pilih teknisi pengganti berdasarkan beban kerja real-time"
      maxWidthClass="max-w-lg"
      onClose={onClose}
    >
      <div className="p-3.5 rounded-control bg-critical-soft/75 border border-critical-border text-[13px]">
        <strong className="text-ink-primary">{ticket.title}</strong>
        <p className="text-ink-secondary mt-0.5">
          {ticket.unit} — Teknisi saat ini: <strong>{ticket.assignee}</strong>
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-[13px] font-semibold text-ink-primary">
          Pilih Teknisi Pengganti / Vendor
        </span>

        <div className="flex flex-col gap-2">
          {TECHNICIANS.map((tc) => {
            const cnt = techActiveCount(tickets, tc.name);
            const loadMeta =
              cnt <= 1
                ? { text: 'Tersedia', cls: 'bg-safe-soft text-safe-ink' }
                : cnt >= 3
                  ? { text: 'Padat', cls: 'bg-critical-soft text-critical-ink' }
                  : { text: 'Normal', cls: 'bg-warning-soft text-warning-ink' };

            return (
              <label
                key={tc.name}
                className={`flex items-center justify-between p-3 rounded-control border cursor-pointer transition-colors ${
                  selectedTech === tc.name
                    ? 'border-brand bg-brand-soft/40'
                    : 'border-border-hairline hover:border-border-strong bg-surface'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="realloc-tech"
                    value={tc.name}
                    checked={selectedTech === tc.name}
                    onChange={() => setSelectedTech(tc.name)}
                    className="text-brand focus:ring-brand"
                  />
                  <div>
                    <p className="text-[13.5px] font-semibold text-ink-primary">{tc.name}</p>
                    <p className="text-[12px] text-ink-muted">{tc.roleLabel}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-[12px] tabular-nums text-ink-secondary">
                    {cnt} aktif
                  </span>
                  <span className={`px-2 py-0.5 rounded-badge text-[11px] font-semibold ${loadMeta.cls}`}>
                    {loadMeta.text}
                  </span>
                </div>
              </label>
            );
          })}

          <label
            className={`flex items-center justify-between p-3 rounded-control border cursor-pointer transition-colors ${
              selectedTech === 'Vendor Eksternal'
                ? 'border-brand bg-brand-soft/40'
                : 'border-border-hairline hover:border-border-strong bg-surface'
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="realloc-tech"
                value="Vendor Eksternal"
                checked={selectedTech === 'Vendor Eksternal'}
                onChange={() => setSelectedTech('Vendor Eksternal')}
                className="text-brand focus:ring-brand"
              />
              <div>
                <p className="text-[13.5px] font-semibold text-ink-primary">Vendor Eksternal</p>
                <p className="text-[12px] text-ink-muted">
                  Penanganan khusus perangkat / jaringan (Penggantian unit cadangan)
                </p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-badge bg-surface-muted text-ink-secondary text-[11px] font-semibold shrink-0">
              Tier 3
            </span>
          </label>
        </div>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-ink-primary">
          Instruksi Singkat Supervisor (Opsional)
        </span>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Contoh: Prioritaskan segera karena pasien IGD menumpuk"
          className="px-3 py-2 rounded-control border border-border-hairline bg-surface text-[13.5px] focus:border-brand"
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
          onClick={() => onSubmit(selectedTech, note.trim())}
          className="px-4 py-2 rounded-control bg-primary text-white hover:bg-primary-hover text-[13px] font-semibold"
        >
          Konfirmasi Realokasi
        </button>
      </div>
    </ModalShell>
  );
}

/* ==================== PHOTO ZOOM & RESET DEMO MODALS ==================== */
export function PhotoZoomModal({
  title,
  src,
  onClose,
}: {
  title: string;
  src: string;
  onClose: () => void;
}) {
  return (
    <ModalShell title={title} maxWidthClass="max-w-3xl" onClose={onClose}>
      <img
        src={src}
        alt={title}
        className="w-full rounded-control border border-border-hairline max-h-[65vh] object-contain bg-surface-subtle"
      />
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-control bg-primary text-white hover:bg-primary-hover text-[13px] font-semibold"
        >
          Tutup
        </button>
      </div>
    </ModalShell>
  );
}

export function ResetDemoModal({
  onConfirm,
  onClose,
}: {
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <ModalShell title="Reset Data Demo?" maxWidthClass="max-w-md" onClose={onClose}>
      <p className="text-[14px] text-ink-secondary leading-relaxed">
        Semua tiket baru, perubahan status, rating kepuasan, dan panduan tambahan akan dikembalikan
        ke data simulasi awal Mandaya Royal Hospital Puri.
      </p>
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
          onClick={onConfirm}
          className="px-4 py-2 rounded-control bg-critical text-white hover:bg-critical-hover text-[13px] font-semibold"
        >
          Ya, Reset Data
        </button>
      </div>
    </ModalShell>
  );
}
