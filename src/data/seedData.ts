import type { Asset, HelpdeskState, HospitalUnit, Technician, TicketCategory } from '../types';

export const STORAGE_KEY = 'mrhp_it_helpdesk_v3';

export const HOSPITAL_UNITS: Array<{ value: HospitalUnit; label: string; autoP1?: boolean }> = [
  { value: 'IGD', label: 'IGD (P1 Otomatis)', autoP1: true },
  { value: 'Kamar Operasi', label: 'Kamar Operasi (P1 Otomatis)', autoP1: true },
  { value: 'ICU', label: 'ICU (P1 Otomatis)', autoP1: true },
  { value: 'Poliklinik', label: 'Poliklinik' },
  { value: 'Radiologi', label: 'Radiologi' },
  { value: 'Farmasi', label: 'Farmasi' },
  { value: 'Administrasi', label: 'Administrasi' },
];

export const CATEGORIES: TicketCategory[] = ['SIMRS/RME', 'Jaringan/PACS', 'Hardware/Printer'];

export const ASSETS: Asset[] = [
  {
    id: 'QR-IGD-PC01',
    name: 'PC Triase IGD',
    unit: 'IGD',
    category: 'SIMRS/RME',
    ipAddress: '10.24.12.11',
    locationDetail: 'Meja Triase Utama IGD',
  },
  {
    id: 'QR-IGD-PRT04',
    name: 'Printer Gelang Zebra ZD410',
    unit: 'IGD',
    category: 'Hardware/Printer',
    ipAddress: '10.24.12.48',
    locationDetail: 'Meja Triase IGD',
    legacyHistory: [
      {
        ticketId: 'TKT-MRHP-000B',
        date: '02 Des 2026',
        summary: 'Kalibrasi sensor kertas & ganti ribbon gelang pasien',
        technician: 'Raka Pratama',
        status: 'Closed',
      },
      {
        ticketId: 'TKT-MRHP-000A',
        date: '14 Nov 2026',
        summary: 'Reset IP static spooler server IGD',
        technician: 'Fajar Nugroho',
        status: 'Closed',
      },
    ],
  },
  {
    id: 'QR-OK-MON02',
    name: 'Monitor SIMRS Kamar Operasi',
    unit: 'Kamar Operasi',
    category: 'Hardware/Printer',
    ipAddress: '10.24.18.22',
    locationDetail: 'Ruang Bedah OK-2',
  },
  {
    id: 'QR-RAD-PACS01',
    name: 'Workstation PACS Radiologi',
    unit: 'Radiologi',
    category: 'Jaringan/PACS',
    ipAddress: '10.24.30.05',
    locationDetail: 'Ruang Baca CT-Scan Lt. 2',
  },
  {
    id: 'QR-POLI-PRN08',
    name: 'Printer Gelang Poli Jantung',
    unit: 'Poliklinik',
    category: 'Hardware/Printer',
    ipAddress: '10.24.42.18',
    locationDetail: 'Nurse Station Poli Jantung',
  },
  {
    id: 'QR-FAR-PC04',
    name: 'PC e-Resep Farmasi',
    unit: 'Farmasi',
    category: 'SIMRS/RME',
    ipAddress: '10.24.50.14',
    locationDetail: 'Loket 2 Farmasi Rawat Jalan',
  },
  {
    id: 'QR-ADM-PC12',
    name: 'PC Back-Office Administrasi',
    unit: 'Administrasi',
    category: 'SIMRS/RME',
    ipAddress: '10.24.64.31',
    locationDetail: 'Ruang Billing Rawat Inap',
  },
];

export const TECHNICIANS: Technician[] = [
  { name: 'Raka Pratama', specialty: 'Hardware/Printer', roleLabel: 'Hardware & Periferal Klinis' },
  { name: 'Dimas Anggara', specialty: 'SIMRS/RME', roleLabel: 'Spesialis SIMRS & RME' },
  { name: 'Fajar Nugroho', specialty: 'Jaringan/PACS', roleLabel: 'Jaringan & PACS DICOM' },
  { name: 'Sinta Permata', specialty: 'SIMRS/RME', roleLabel: 'Support Aplikasi & SIMRS' },
];

// Clean self-contained clinical illustration SVG for the default Zebra ZD410 error photo
// so the attachment preview & zoom modal always render crisply even offline.
export const PRINTER_ERROR_SVG_DATA_URI =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="480" viewBox="0 0 800 480">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#E7EEF3"/>
      <stop offset="100%" stop-color="#D4E0E8"/>
    </linearGradient>
    <radialGradient id="redGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#EF4444" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#EF4444" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="480" fill="url(#bg)"/>
  <rect x="0" y="340" width="800" height="140" fill="#CBD7E0"/>
  <rect x="170" y="128" width="460" height="236" rx="22" fill="#F8FAFC" stroke="#94A3B8" stroke-width="3"/>
  <rect x="200" y="152" width="400" height="104" rx="12" fill="#1E293B"/>
  <rect x="228" y="176" width="210" height="56" rx="6" fill="#0F172A" stroke="#334155" stroke-width="2"/>
  <text x="244" y="200" fill="#F87171" font-family="monospace" font-size="16" font-weight="bold">MEDIA OUT / ERROR</text>
  <text x="244" y="220" fill="#94A3B8" font-family="monospace" font-size="13">ZEBRA ZD410 • IGD-04</text>
  <circle cx="516" cy="204" r="32" fill="url(#redGlow)"/>
  <circle cx="516" cy="204" r="11" fill="#DC2626" stroke="#FEE2E2" stroke-width="3"/>
  <circle cx="556" cy="204" r="8" fill="#475569"/>
  <rect x="255" y="294" width="290" height="14" rx="7" fill="#334155"/>
  <rect x="300" y="302" width="200" height="68" rx="4" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
  <rect x="320" y="318" width="110" height="8" rx="3" fill="#0F2430"/>
  <rect x="320" y="334" width="160" height="6" rx="2" fill="#94A3B8"/>
  <rect x="320" y="348" width="90" height="6" rx="2" fill="#94A3B8"/>
  <rect x="24" y="24" width="232" height="36" rx="8" fill="#0F2430" fill-opacity="0.88"/>
  <text x="40" y="47" fill="#FFFFFF" font-family="sans-serif" font-size="14" font-weight="600">QR-IGD-PRT04 • Indikator Merah</text>
</svg>`);

export function getDefaultState(): HelpdeskState {
  const now = Date.now();
  return {
    activeView: 'staf',
    selectedTechTicketId: 'TKT-MRHP-001',
    kbArticles: [
      {
        id: 'KB-HW-012',
        title: 'Kalibrasi Printer Gelang Zebra Lampu Merah',
        category: 'Hardware/Printer',
        estTime: '~15 detik',
        keywords: ['printer', 'gelang', 'zebra', 'merah', 'macet'],
        steps:
          '1. Pastikan gulungan gelang pasien sejajar di rel dan penutup atas terkunci rapat.\n2. Tekan dan tahan tombol Feed selama 3 detik hingga lampu indikator berkedip 1x.\n3. Lakukan uji cetak ulang dari menu Registrasi Pasien SIMRS.',
      },
      {
        id: 'KB-APP-004',
        title: 'SIMRS / RME Hang atau Gagal Simpan Catatan',
        category: 'SIMRS/RME',
        estTime: '~20 detik',
        keywords: ['simrs', 'rme', 'login', 'hang', 'simpan', 'error'],
        steps:
          '1. Salin teks catatan medis ke clipboard sementara agar data aman.\n2. Tekan Ctrl + Shift + R untuk muat ulang sesi browser.\n3. Login ulang menggunakan NIK pegawai dan uji simpan kembali.',
      },
      {
        id: 'KB-NET-009',
        title: 'Koneksi Jaringan / PACS Radiologi Lambat',
        category: 'Jaringan/PACS',
        estTime: '~30 detik',
        keywords: ['jaringan', 'pacs', 'wifi', 'lambat', 'putus', 'dicom'],
        steps:
          '1. Pastikan perangkat terhubung ke jaringan MRHP-Clinical-5G atau kabel LAN terpasang rapat.\n2. Tutup tab PACS Viewer dan buka ulang melalui ikon RME.',
      },
    ],
    tickets: [
      {
        id: 'TKT-MRHP-001',
        reporter: 'Ns. Clara Wijaya',
        unit: 'IGD',
        category: 'Hardware/Printer',
        assetId: 'QR-IGD-PRT04',
        title: 'Printer Gelang Pasien Lampu Merah Berkedip',
        description: 'Lampu indikator merah menyala saat cetak gelang pasien triase IGD.',
        photo: PRINTER_ERROR_SVG_DATA_URI,
        proofPhoto: '',
        priority: 'P1',
        status: 'In Progress',
        assignee: 'Raka Pratama',
        createdAt: now - 16 * 60000,
        slaTotalMs: 30 * 60000,
        slaDeadline: now + 14 * 60000,
        slaPausedRemainingMs: null,
        firstResponseMinutes: 3,
        solutionNote: '',
        rating: null,
        ratingTags: [],
        ratingNote: '',
        timeline: [
          {
            time: '10:02',
            text: 'Tiket dibuat oleh Ns. Clara Wijaya (IGD) — Prioritas otomatis P1 Critical.',
          },
          {
            time: '10:02',
            text: 'Auto-routing menugaskan tiket ke Raka Pratama (Hardware/Printer).',
          },
          {
            time: '10:05',
            text: 'Raka Pratama memulai pengerjaan (First Response: 3 mnt).',
          },
        ],
      },
      {
        id: 'TKT-MRHP-002',
        reporter: 'dr. Hendri, Sp.An',
        unit: 'Kamar Operasi',
        category: 'SIMRS/RME',
        assetId: 'QR-OK-MON02',
        title: 'Monitor SIMRS OK-2 Gagal Sinkronisasi Lab',
        description: 'Hasil laboratorium pasien pre-op tidak muncul otomatis di modul RME Anestesi.',
        photo: '',
        proofPhoto: '',
        priority: 'P1',
        status: 'Open',
        assignee: 'Dimas Anggara',
        createdAt: now - 4 * 60000,
        slaTotalMs: 30 * 60000,
        slaDeadline: now + 26 * 60000,
        slaPausedRemainingMs: null,
        firstResponseMinutes: null,
        solutionNote: '',
        rating: null,
        ratingTags: [],
        ratingNote: '',
        timeline: [
          {
            time: '10:10',
            text: 'Tiket dibuat oleh dr. Hendri, Sp.An (Kamar Operasi) — Prioritas otomatis P1 Critical.',
          },
          {
            time: '10:10',
            text: 'Auto-routing menugaskan tiket ke Dimas Anggara (SIMRS/RME).',
          },
        ],
      },
      {
        id: 'TKT-MRHP-003',
        reporter: 'Budi Santoso (Radiografer)',
        unit: 'Radiologi',
        category: 'Jaringan/PACS',
        assetId: 'QR-RAD-PACS01',
        title: 'Loading Citra DICOM PACS Radiologi Lambat',
        description:
          'Transfer citra CT-Scan ke workstation dokter spesialis memakan waktu > 2 menit.',
        photo: '',
        proofPhoto: '',
        priority: 'P2',
        status: 'In Progress',
        assignee: 'Fajar Nugroho',
        createdAt: now - 65 * 60000,
        slaTotalMs: 120 * 60000,
        slaDeadline: now + 55 * 60000,
        slaPausedRemainingMs: null,
        firstResponseMinutes: 6,
        solutionNote: '',
        rating: null,
        ratingTags: [],
        ratingNote: '',
        timeline: [
          {
            time: '09:38',
            text: 'Tiket dibuat oleh Budi Santoso (Radiologi) — Prioritas P2 High.',
          },
          {
            time: '09:44',
            text: 'Fajar Nugroho memulai pengecekan port switch uplink.',
          },
        ],
      },
      {
        id: 'TKT-MRHP-004',
        reporter: 'Ns. Clara Wijaya',
        unit: 'Poliklinik',
        category: 'SIMRS/RME',
        assetId: 'QR-POLI-PRN08',
        title: 'SIMRS RME Gagal Simpan CPPT Poli Jantung',
        description: 'Muncul pesan session timeout saat klik simpan catatan dokter.',
        photo: '',
        proofPhoto: '',
        priority: 'P2',
        status: 'Resolved',
        assignee: 'Sinta Permata',
        createdAt: now - 90 * 60000,
        slaTotalMs: 120 * 60000,
        slaDeadline: now + 30 * 60000,
        slaPausedRemainingMs: 55 * 60000,
        firstResponseMinutes: 4,
        solutionNote: 'Sesi token SIMRS di-refresh dan cache browser dibersihkan.',
        rating: null,
        ratingTags: [],
        ratingNote: '',
        timeline: [
          {
            time: '08:45',
            text: 'Tiket dibuat oleh Ns. Clara Wijaya (Poliklinik) — Prioritas P2 High.',
          },
          {
            time: '08:49',
            text: 'Sinta Permata memulai pengerjaan (First Response: 4 mnt).',
          },
          {
            time: '09:10',
            text: 'Sinta Permata menandai tiket Selesai (Resolved).',
          },
        ],
      },
      {
        id: 'TKT-MRHP-005',
        reporter: 'Apt. Sari Dewi',
        unit: 'Farmasi',
        category: 'Hardware/Printer',
        assetId: 'QR-FAR-PC04',
        title: 'Printer e-Resep Farmasi Rawat Jalan Offline',
        description: 'Antrean cetak etiket obat berhenti di loket 2 Farmasi.',
        photo: '',
        proofPhoto: '',
        priority: 'P3',
        status: 'Open',
        assignee: 'Raka Pratama',
        createdAt: now - 20 * 60000,
        slaTotalMs: 240 * 60000,
        slaDeadline: now + 220 * 60000,
        slaPausedRemainingMs: null,
        firstResponseMinutes: null,
        solutionNote: '',
        rating: null,
        ratingTags: [],
        ratingNote: '',
        timeline: [
          {
            time: '09:54',
            text: 'Tiket dibuat oleh Apt. Sari Dewi (Farmasi) — Prioritas P3 Medium.',
          },
        ],
      },
      {
        id: 'TKT-MRHP-006',
        reporter: 'dr. Maya Putri',
        unit: 'Poliklinik',
        category: 'SIMRS/RME',
        assetId: 'QR-POLI-PRN08',
        title: 'Aktivasi Akses Modul e-Order Lab Poli Anak',
        description: 'Akun dokter baru belum memiliki akses tombol order lab.',
        photo: '',
        proofPhoto: '',
        priority: 'P2',
        status: 'Closed',
        assignee: 'Dimas Anggara',
        createdAt: now - 300 * 60000,
        slaTotalMs: 120 * 60000,
        slaDeadline: now - 180 * 60000,
        slaPausedRemainingMs: 95 * 60000,
        firstResponseMinutes: 5,
        solutionNote: 'Role akses e-Order Lab diaktifkan pada profil SIMRS.',
        rating: 5,
        ratingTags: ['Respon Cepat', 'Masalah Tuntas'],
        ratingNote: 'Sangat cepat ditangani.',
        timeline: [
          { time: '06:30', text: 'Tiket dibuat — Prioritas P2 High.' },
          { time: '06:55', text: 'Tiket ditutup dengan rating 5/5 oleh pelapor.' },
        ],
      },
      {
        id: 'TKT-MRHP-007',
        reporter: 'Rina Marlina',
        unit: 'Administrasi',
        category: 'SIMRS/RME',
        assetId: 'QR-ADM-PC12',
        title: 'Export Laporan Billing Rawat Inap Lambat',
        description: 'File Excel rekap harian butuh waktu lama saat diunduh.',
        photo: '',
        proofPhoto: '',
        priority: 'P4',
        status: 'Closed',
        assignee: 'Sinta Permata',
        createdAt: now - 400 * 60000,
        slaTotalMs: 480 * 60000,
        slaDeadline: now + 80 * 60000,
        slaPausedRemainingMs: 120 * 60000,
        firstResponseMinutes: 12,
        solutionNote: 'Index query billing dioptimalkan dan cache dibersihkan.',
        rating: 4,
        ratingTags: ['Teknisi Ramah'],
        ratingNote: 'Berjalan lancar sekarang.',
        timeline: [
          { time: '05:00', text: 'Tiket dibuat — Prioritas P4 Low.' },
          { time: '06:20', text: 'Tiket ditutup dengan rating 4/5 oleh pelapor.' },
        ],
      },
    ],
  };
}
