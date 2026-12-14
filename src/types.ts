export type ViewId = 'staf' | 'teknisi' | 'supervisor' | 'kb';

export type TicketPriority = 'P1' | 'P2' | 'P3' | 'P4';

export type TicketStatus =
  | 'Open'
  | 'In Progress'
  | 'Reopened'
  | 'Escalated'
  | 'Resolved'
  | 'Closed';

export type TicketCategory = 'SIMRS/RME' | 'Jaringan/PACS' | 'Hardware/Printer';

export type HospitalUnit =
  | 'IGD'
  | 'Kamar Operasi'
  | 'ICU'
  | 'Poliklinik'
  | 'Radiologi'
  | 'Farmasi'
  | 'Administrasi';

export interface TimelineEntry {
  time: string;
  text: string;
}

export interface Ticket {
  id: string;
  reporter: string;
  unit: HospitalUnit;
  category: TicketCategory;
  assetId: string;
  title: string;
  description: string;
  photo: string;
  proofPhoto: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignee: string;
  createdAt: number;
  slaTotalMs: number;
  slaDeadline: number;
  slaPausedRemainingMs: number | null;
  firstResponseMinutes: number | null;
  solutionNote: string;
  rating: number | null;
  ratingTags: string[];
  ratingNote: string;
  timeline: TimelineEntry[];
}

export interface Asset {
  id: string;
  name: string;
  unit: HospitalUnit;
  category: TicketCategory;
  ipAddress: string;
  locationDetail: string;
  legacyHistory?: Array<{
    ticketId: string;
    date: string;
    summary: string;
    technician: string;
    status: TicketStatus;
  }>;
}

export interface Technician {
  name: string;
  specialty: TicketCategory;
  roleLabel: string;
}

export interface KbArticle {
  id: string;
  title: string;
  category: TicketCategory;
  estTime: string;
  keywords: string[];
  steps: string;
}

export interface HelpdeskState {
  activeView: ViewId;
  selectedTechTicketId: string;
  kbArticles: KbArticle[];
  tickets: Ticket[];
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'default' | 'warning' | 'critical' | 'success';
}

export interface SlaComputation {
  priority: TicketPriority;
  respTarget: string;
  slaTarget: string;
  slaMinutes: number;
  reason: string;
}

export type ActiveModal =
  | { type: 'qr-scan' }
  | {
      type: 'ticket-created';
      ticketId: string;
      slaInfo: SlaComputation;
      routedTech: { name: string; specialty: string; queuePos: number };
    }
  | { type: 'ticket-detail'; ticketId: string }
  | { type: 'rating'; ticketId: string }
  | { type: 'reopen'; ticketId: string }
  | { type: 'resolve'; ticketId: string; prefillNote?: string }
  | { type: 'escalate'; ticketId: string }
  | { type: 'reallocate'; ticketId: string }
  | { type: 'kb-guide'; kbId: string }
  | { type: 'add-kb' }
  | { type: 'asset-history'; assetId: string }
  | { type: 'photo-zoom'; title: string; src: string }
  | { type: 'reset-demo' };
