import { TECHNICIANS } from '../data/seedData';
import type {
  HospitalUnit,
  SlaComputation,
  Ticket,
  TicketCategory,
  TicketPriority,
} from '../types';

export function nowTimeStr(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function getRemainingMs(ticket: Ticket, now = Date.now()): number {
  if (ticket.status === 'Resolved' || ticket.status === 'Closed') {
    return ticket.slaPausedRemainingMs !== null ? ticket.slaPausedRemainingMs : 0;
  }
  return ticket.slaDeadline - now;
}

export function isOverdue(ticket: Ticket, now = Date.now()): boolean {
  return ticket.status !== 'Resolved' && ticket.status !== 'Closed' && getRemainingMs(ticket, now) < 0;
}

export type SlaUrgency = 'safe' | 'warning' | 'critical';

export function getSlaUrgency(ticket: Ticket, now = Date.now()): SlaUrgency {
  if (ticket.status === 'Resolved' || ticket.status === 'Closed') {
    return 'safe';
  }
  const rem = getRemainingMs(ticket, now);
  const total =
    ticket.slaTotalMs ||
    (ticket.priority === 'P1'
      ? 30 * 60000
      : ticket.priority === 'P2'
        ? 120 * 60000
        : ticket.priority === 'P3'
          ? 240 * 60000
          : 480 * 60000);
  const ratio = rem / total;
  if (rem <= 0 || ratio <= 0.3 || (ticket.priority === 'P1' && rem <= 15 * 60000)) {
    return 'critical';
  }
  if (ratio <= 0.6) {
    return 'warning';
  }
  return 'safe';
}

export function formatSla(ms: number): string {
  const neg = ms < 0;
  const abs = Math.abs(Math.floor(ms / 1000));
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;
  const str = `${h > 0 ? `${h}j ` : ''}${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}d`;
  return neg ? `Lewat ${str}` : `Sisa ${str}`;
}

export function prioRank(p: TicketPriority): number {
  if (p === 'P1') return 1;
  if (p === 'P2') return 2;
  if (p === 'P3') return 3;
  return 4;
}

export function computePriorityAndSla(unit: HospitalUnit, category: TicketCategory): SlaComputation {
  if (unit === 'IGD' || unit === 'Kamar Operasi' || unit === 'ICU') {
    return {
      priority: 'P1',
      respTarget: '≤ 5 mnt',
      slaTarget: '≤ 30 mnt',
      slaMinutes: 30,
      reason: `Unit kritis (${unit}) otomatis mendapat jalur prioritas P1.`,
    };
  }
  if (
    (unit === 'Poliklinik' || unit === 'Radiologi' || unit === 'Farmasi') &&
    (category === 'SIMRS/RME' || category === 'Jaringan/PACS')
  ) {
    return {
      priority: 'P2',
      respTarget: '≤ 15 mnt',
      slaTarget: '≤ 2 jam',
      slaMinutes: 120,
      reason: `Layanan klinis (${unit}) dengan gangguan sistem inti ${category}.`,
    };
  }
  if (category === 'Hardware/Printer') {
    return {
      priority: 'P3',
      respTarget: '≤ 30 mnt',
      slaTarget: '≤ 4 jam',
      slaMinutes: 240,
      reason: 'Gangguan perangkat keras non-kritis ditangani sesuai antrean SLA P3.',
    };
  }
  return {
    priority: 'P4',
    respTarget: '≤ 1 jam',
    slaTarget: '≤ 8 jam',
    slaMinutes: 480,
    reason: 'Permintaan dan dukungan operasional back-office.',
  };
}

export function techActiveCount(tickets: Ticket[], techName: string): number {
  return tickets.filter(
    (tk) => tk.assignee === techName && tk.status !== 'Resolved' && tk.status !== 'Closed'
  ).length;
}

export function autoRouteTechnician(tickets: Ticket[], category: TicketCategory) {
  const candidates = TECHNICIANS.filter((t) => t.specialty === category);
  const pool = candidates.length ? candidates : TECHNICIANS;
  let best = pool[0];
  let minCount = Infinity;
  pool.forEach((tech) => {
    const activeCount = techActiveCount(tickets, tech.name);
    if (activeCount < minCount) {
      minCount = activeCount;
      best = tech;
    }
  });
  return { name: best.name, specialty: best.specialty, queuePos: minCount + 1 };
}

export function exportTicketsCsv(tickets: Ticket[]): { ok: boolean; filename: string } {
  const header = 'ID Tiket,Unit,Kategori,Judul,Prioritas,Teknisi,Status,Rating,Tag Evaluasi';
  const rows = tickets.map((t) =>
    [
      t.id,
      t.unit,
      t.category,
      `"${t.title.replace(/"/g, '""')}"`,
      t.priority,
      t.assignee,
      t.status,
      t.rating || '-',
      `"${t.ratingTags && t.ratingTags.length ? t.ratingTags.join('; ') : '-'}"`,
    ].join(',')
  );
  const csv = [header, ...rows].join('\n');
  const today = new Date().toISOString().slice(0, 10);
  const filename = `laporan-helpdesk-mrhp-${today}.csv`;
  try {
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return { ok: true, filename };
  } catch {
    return { ok: false, filename };
  }
}
