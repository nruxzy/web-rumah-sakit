import { useCallback, useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { ToastStack } from './components/ToastStack';
import { ASSETS, STORAGE_KEY, getDefaultState } from './data/seedData';
import {
  EscalateModal,
  PhotoZoomModal,
  ReallocateModal,
  ResetDemoModal,
  ResolveTicketModal,
} from './modals/OpsModals';
import {
  AddKbModal,
  AssetHistoryModal,
  KbGuideModal,
  QrScanModal,
  RatingModal,
  ReopenModal,
  TicketCreatedModal,
  TicketDetailModal,
} from './modals/StaffAndKbModals';
import type { ActiveModal, HelpdeskState, TicketCategory, ToastItem, ViewId } from './types';
import {
  autoRouteTechnician,
  computePriorityAndSla,
  exportTicketsCsv,
  isOverdue,
  nowTimeStr,
} from './utils/sla';
import { KnowledgeBaseView } from './views/KnowledgeBaseView';
import { StafPortalView, type StaffFormDraft } from './views/StafPortalView';
import { SupervisorDashboardView } from './views/SupervisorDashboardView';
import { TeknisiWorkspaceView } from './views/TeknisiWorkspaceView';

function loadInitialState(): HelpdeskState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<HelpdeskState>;
      if (parsed && Array.isArray(parsed.tickets) && Array.isArray(parsed.kbArticles)) {
        return {
          activeView: parsed.activeView ?? 'staf',
          selectedTechTicketId: parsed.selectedTechTicketId ?? parsed.tickets[0]?.id ?? '',
          kbArticles: parsed.kbArticles,
          tickets: parsed.tickets,
        };
      }
    }
  } catch {
    // Fallback to default seed data if storage is unavailable or corrupted
  }
  return getDefaultState();
}

const DEFAULT_DRAFT: StaffFormDraft = {
  reporter: 'Ns. Clara Wijaya',
  unit: '',
  category: 'Hardware/Printer',
  assetId: '',
  title: '',
  description: '',
  photo: '',
  photoName: '',
};

export function App() {
  const [state, setState] = useState<HelpdeskState>(loadInitialState);
  const [now, setNow] = useState<number>(() => Date.now());
  const [modal, setModal] = useState<ActiveModal | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [staffDraft, setStaffDraft] = useState<StaffFormDraft>(DEFAULT_DRAFT);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Live 1-second SLA ticker
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'default') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const activeTicketsCount = useMemo(
    () => state.tickets.filter((t) => t.status !== 'Resolved' && t.status !== 'Closed').length,
    [state.tickets]
  );

  const alertsCount = useMemo(
    () => state.tickets.filter((t) => t.status === 'Escalated' || isOverdue(t, now)).length,
    [state.tickets, now]
  );

  function setActiveView(view: ViewId) {
    setState((prev) => ({ ...prev, activeView: view }));
  }

  function fillFormFromAsset(assetId: string, switchToStaf = false) {
    const asset = ASSETS.find((a) => a.id === assetId);
    if (!asset) return;
    setStaffDraft((prev) => ({
      ...prev,
      assetId: asset.id,
      unit: asset.unit,
      category: asset.category,
    }));
    if (switchToStaf) {
      setState((prev) => ({ ...prev, activeView: 'staf' }));
    }
    setModal(null);
    showToast(`Aset ${asset.id} berhasil diisi otomatis ke form.`, 'success');
  }

  function handleCreateTicket(draft: StaffFormDraft) {
    if (!draft.unit) return;
    const slaInfo = computePriorityAndSla(draft.unit, draft.category);
    const routed = autoRouteTechnician(state.tickets, draft.category);
    const nextNum = String(state.tickets.length + 1).padStart(3, '0');
    const newId = `TKT-MRHP-${nextNum}`;
    const createdNow = Date.now();
    const totalMs = slaInfo.slaMinutes * 60000;
    const timeStr = nowTimeStr();

    const newTicket = {
      id: newId,
      reporter: draft.reporter.trim(),
      unit: draft.unit,
      category: draft.category,
      assetId: draft.assetId,
      title: draft.title.trim(),
      description: draft.description.trim(),
      photo: draft.photo,
      proofPhoto: '',
      priority: slaInfo.priority,
      status: 'Open' as const,
      assignee: routed.name,
      createdAt: createdNow,
      slaTotalMs: totalMs,
      slaDeadline: createdNow + totalMs,
      slaPausedRemainingMs: null,
      firstResponseMinutes: null,
      solutionNote: '',
      rating: null,
      ratingTags: [],
      ratingNote: '',
      timeline: [
        {
          time: timeStr,
          text: `Tiket dibuat oleh ${draft.reporter.trim()} (${draft.unit}) — Prioritas ${slaInfo.priority}.`,
        },
        {
          time: timeStr,
          text: `Auto-routing menugaskan ke ${routed.name} (antrean ke-${routed.queuePos}).`,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      tickets: [newTicket, ...prev.tickets],
    }));

    setStaffDraft({
      ...DEFAULT_DRAFT,
      reporter: draft.reporter.trim(),
    });

    showToast(`Tiket ${newId} berhasil dibuat!`, 'success');
    setModal({
      type: 'ticket-created',
      ticketId: newId,
      slaInfo,
      routedTech: routed,
    });
  }

  function handleStartTicket(ticketId: string) {
    const tNow = Date.now();
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        const firstResp =
          t.firstResponseMinutes ?? Math.max(1, Math.round((tNow - t.createdAt) / 60000));
        return {
          ...t,
          status: 'In Progress',
          firstResponseMinutes: firstResp,
          timeline: [
            ...t.timeline,
            {
              time: nowTimeStr(),
              text: `${t.assignee} mulai mengerjakan tiket (First Response: ${firstResp} mnt).`,
            },
          ],
        };
      }),
    }));
    showToast(`Tiket ${ticketId} berstatus In Progress.`, 'default');
  }

  function handleResolveTicket(
    ticketId: string,
    note: string,
    proofPhoto: string,
    saveToKb: boolean
  ) {
    const tNow = Date.now();
    let reporterName = '';
    setState((prev) => {
      const target = prev.tickets.find((x) => x.id === ticketId);
      if (target) reporterName = target.reporter;

      const updatedTickets = prev.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        const firstResp =
          t.firstResponseMinutes ?? Math.max(1, Math.round((tNow - t.createdAt) / 60000));
        return {
          ...t,
          status: 'Resolved' as const,
          solutionNote: note,
          proofPhoto: proofPhoto || t.proofPhoto,
          slaPausedRemainingMs: Math.max(0, t.slaDeadline - tNow),
          firstResponseMinutes: firstResp,
          timeline: [
            ...t.timeline,
            { time: nowTimeStr(), text: `${t.assignee} menyelesaikan tiket: ${note}` },
          ],
        };
      });

      const updatedKb =
        saveToKb && target
          ? [
              {
                id: `KB-AUTO-${String(prev.kbArticles.length + 1).padStart(3, '0')}`,
                title: target.title,
                category: target.category,
                estTime: '~2 mnt',
                keywords: target.title
                  .toLowerCase()
                  .split(/\s+/)
                  .filter((w) => w.length > 3),
                steps: note,
              },
              ...prev.kbArticles,
            ]
          : prev.kbArticles;

      return { ...prev, tickets: updatedTickets, kbArticles: updatedKb };
    });

    setModal(null);
    showToast(`Status Resolved dikirim ke pelapor ${reporterName}.`, 'success');
  }

  function handleEscalateTicket(ticketId: string, target: string, reason: string) {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          status: 'Escalated',
          timeline: [
            ...t.timeline,
            { time: nowTimeStr(), text: `Dieskalasi ke ${target}: ${reason}` },
          ],
        };
      }),
    }));
    setModal(null);
    showToast(`Tiket ${ticketId} dieskalasi ke ${target}.`, 'critical');
  }

  function handleRateTicket(ticketId: string, rating: number, tags: string[], note: string) {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          status: 'Closed',
          rating,
          ratingTags: tags,
          ratingNote: note,
          timeline: [
            ...t.timeline,
            {
              time: nowTimeStr(),
              text: `Tiket ditutup (Closed) dengan rating ${rating}/5 (${tags.join(', ') || '-'}).`,
            },
          ],
        };
      }),
    }));
    setModal(null);
    showToast(`Terima kasih! Penilaian ${rating}/5 tersimpan & CSAT diperbarui.`, 'success');
  }

  function handleReopenTicket(ticketId: string, reason: string, extraPhoto: string) {
    const tNow = Date.now();
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          status: 'Reopened',
          photo: extraPhoto || t.photo,
          slaTotalMs: 20 * 60000,
          slaDeadline: tNow + 20 * 60000,
          slaPausedRemainingMs: null,
          timeline: [
            ...t.timeline,
            { time: nowTimeStr(), text: `Tiket dibuka kembali (Reopened): ${reason}` },
          ],
        };
      }),
    }));
    setModal(null);
    showToast(`Tiket ${ticketId} dikembalikan ke antrean atas teknisi.`, 'warning');
  }

  function handleSimulateBreach() {
    const target = state.tickets.find(
      (t) => t.status !== 'Resolved' && t.status !== 'Closed' && !isOverdue(t, now)
    );
    if (!target) {
      showToast('Semua tiket aktif sudah berstatus Overdue / Escalated.', 'warning');
      return;
    }
    const breachDeadline = Date.now() - 180000;
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.id !== target.id) return t;
        return {
          ...t,
          slaDeadline: breachDeadline,
          status: 'Escalated',
          timeline: [
            ...t.timeline,
            { time: nowTimeStr(), text: 'Auto-Escalation: Tiket melewati batas SLA!' },
          ],
        };
      }),
    }));
    showToast(`Simulasi SLA Breach aktif pada ${target.id}.`, 'critical');
  }

  function handleReallocate(ticketId: string, newTech: string, note: string) {
    const tNow = Date.now();
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          assignee: newTech,
          status: 'In Progress',
          slaTotalMs: 30 * 60000,
          slaDeadline: tNow + 30 * 60000,
          timeline: [
            ...t.timeline,
            {
              time: nowTimeStr(),
              text: `Supervisor merealokasi ke ${newTech}${note ? ` (${note})` : ''}.`,
            },
          ],
        };
      }),
    }));
    setModal(null);
    showToast(`Tiket ${ticketId} berhasil direalokasi ke ${newTech}.`, 'success');
  }

  function handleAddKb(data: {
    title: string;
    category: TicketCategory;
    keywords: string[];
    steps: string;
  }) {
    setState((prev) => ({
      ...prev,
      kbArticles: [
        {
          id: `KB-NEW-${String(prev.kbArticles.length + 1).padStart(3, '0')}`,
          title: data.title,
          category: data.category,
          estTime: '~30 detik',
          keywords: data.keywords,
          steps: data.steps,
        },
        ...prev.kbArticles,
      ],
    }));
    setModal(null);
    showToast(`Panduan baru "${data.title}" disimpan & aktif di saran otomatis!`, 'success');
  }

  function handleResetDemo() {
    const fresh = getDefaultState();
    setState({ ...fresh, activeView: state.activeView });
    setStaffDraft(DEFAULT_DRAFT);
    setModal(null);
    showToast('Data simulasi berhasil dikembalikan ke kondisi awal.', 'default');
  }

  function handleExportCsv() {
    const res = exportTicketsCsv(state.tickets);
    if (res.ok) {
      showToast(`File ${res.filename} berhasil diunduh.`, 'success');
    } else {
      showToast('Gagal mengunduh laporan CSV di browser ini.', 'critical');
    }
  }

  // Modal lookup helpers
  const activeModalTicket =
    modal && 'ticketId' in modal
      ? state.tickets.find((t) => t.id === modal.ticketId) ?? null
      : null;

  const activeModalKb =
    modal && modal.type === 'kb-guide'
      ? state.kbArticles.find((k) => k.id === modal.kbId) ?? null
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink-primary">
      <Header
        activeView={state.activeView}
        activeTicketsCount={activeTicketsCount}
        alertsCount={alertsCount}
        onChangeView={setActiveView}
        onOpenReset={() => setModal({ type: 'reset-demo' })}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 pb-20">
        {state.activeView === 'staf' && (
          <StafPortalView
            tickets={state.tickets}
            kbArticles={state.kbArticles}
            now={now}
            draft={staffDraft}
            onChangeDraft={setStaffDraft}
            onOpenQrScan={() => setModal({ type: 'qr-scan' })}
            onCreateTicket={handleCreateTicket}
            onOpenTicketDetail={(ticketId) => setModal({ type: 'ticket-detail', ticketId })}
            onOpenRating={(ticketId) => setModal({ type: 'rating', ticketId })}
            onOpenReopen={(ticketId) => setModal({ type: 'reopen', ticketId })}
            onOpenKbGuide={(kbId) => setModal({ type: 'kb-guide', kbId })}
            onSelfSolved={() => {
              setStaffDraft({ ...DEFAULT_DRAFT, reporter: staffDraft.reporter });
              showToast('Kendala teratasi mandiri! Antrean tiket tetap bersih.', 'success');
            }}
          />
        )}

        {state.activeView === 'teknisi' && (
          <TeknisiWorkspaceView
            tickets={state.tickets}
            kbArticles={state.kbArticles}
            selectedTicketId={state.selectedTechTicketId}
            now={now}
            onSelectTicket={(ticketId) =>
              setState((prev) => ({ ...prev, selectedTechTicketId: ticketId }))
            }
            onStartTicket={handleStartTicket}
            onOpenResolveModal={(ticketId, prefillNote) =>
              setModal({ type: 'resolve', ticketId, prefillNote })
            }
            onOpenEscalateModal={(ticketId) => setModal({ type: 'escalate', ticketId })}
            onCopyKbSolution={(ticketId, text) => {
              setState((prev) => ({
                ...prev,
                tickets: prev.tickets.map((t) =>
                  t.id === ticketId ? { ...t, solutionNote: text } : t
                ),
              }));
              showToast(
                'Solusi disalin ke form penyelesaian. Klik "Tandai Selesai" untuk meninjau.',
                'success'
              );
            }}
            onZoomPhoto={(title, src) => setModal({ type: 'photo-zoom', title, src })}
          />
        )}

        {state.activeView === 'supervisor' && (
          <SupervisorDashboardView
            tickets={state.tickets}
            now={now}
            onSimulateBreach={handleSimulateBreach}
            onExportCsv={handleExportCsv}
            onOpenReallocate={(ticketId) => setModal({ type: 'reallocate', ticketId })}
            onOpenTicketDetail={(ticketId) => setModal({ type: 'ticket-detail', ticketId })}
          />
        )}

        {state.activeView === 'kb' && (
          <KnowledgeBaseView
            kbArticles={state.kbArticles}
            tickets={state.tickets}
            onOpenAddKb={() => setModal({ type: 'add-kb' })}
            onOpenKbGuide={(kbId) => setModal({ type: 'kb-guide', kbId })}
            onOpenAssetHistory={(assetId) => setModal({ type: 'asset-history', assetId })}
          />
        )}
      </main>

      {/* ==================== ALL 10 SUB-SCREEN MODALS + UTILITIES ==================== */}
      {modal?.type === 'qr-scan' && (
        <QrScanModal
          onSelectAsset={(assetId) => fillFormFromAsset(assetId, false)}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'ticket-created' && (
        <TicketCreatedModal
          ticketId={modal.ticketId}
          slaInfo={modal.slaInfo}
          routedTech={modal.routedTech}
          onTrack={() => setModal({ type: 'ticket-detail', ticketId: modal.ticketId })}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'ticket-detail' && activeModalTicket && (
        <TicketDetailModal
          ticket={activeModalTicket}
          now={now}
          onOpenRating={() => setModal({ type: 'rating', ticketId: activeModalTicket.id })}
          onOpenReopen={() => setModal({ type: 'reopen', ticketId: activeModalTicket.id })}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'rating' && activeModalTicket && (
        <RatingModal
          ticket={activeModalTicket}
          onSubmit={(rating, tags, note) =>
            handleRateTicket(activeModalTicket.id, rating, tags, note)
          }
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'reopen' && activeModalTicket && (
        <ReopenModal
          ticket={activeModalTicket}
          onSubmit={(reason, extraPhoto) =>
            handleReopenTicket(activeModalTicket.id, reason, extraPhoto)
          }
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'resolve' && activeModalTicket && (
        <ResolveTicketModal
          ticket={activeModalTicket}
          prefillNote={modal.prefillNote}
          onSubmit={(note, proofPhoto, saveToKb) =>
            handleResolveTicket(activeModalTicket.id, note, proofPhoto, saveToKb)
          }
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'escalate' && activeModalTicket && (
        <EscalateModal
          ticket={activeModalTicket}
          onSubmit={(target, reason) => handleEscalateTicket(activeModalTicket.id, target, reason)}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'reallocate' && activeModalTicket && (
        <ReallocateModal
          ticket={activeModalTicket}
          tickets={state.tickets}
          onSubmit={(newTech, note) => handleReallocate(activeModalTicket.id, newTech, note)}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'kb-guide' && activeModalKb && (
        <KbGuideModal
          article={activeModalKb}
          onCreateTicketFromKb={() => {
            setStaffDraft((prev) => ({
              ...prev,
              category: activeModalKb.category,
              title: activeModalKb.title,
            }));
            setState((prev) => ({ ...prev, activeView: 'staf' }));
            setModal(null);
            showToast('Silakan lengkapi Unit/Ruangan dan kirim tiket.', 'default');
          }}
          onSolved={() => {
            setModal(null);
            showToast('Bagus! Panduan selesai dibaca.', 'success');
          }}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'add-kb' && (
        <AddKbModal onSubmit={handleAddKb} onClose={() => setModal(null)} />
      )}

      {modal?.type === 'asset-history' && (
        <AssetHistoryModal
          assetId={modal.assetId}
          tickets={state.tickets}
          onReportForAsset={(assetId) => fillFormFromAsset(assetId, true)}
          onClose={() => setModal(null)}
        />
      )}

      {modal?.type === 'photo-zoom' && (
        <PhotoZoomModal title={modal.title} src={modal.src} onClose={() => setModal(null)} />
      )}

      {modal?.type === 'reset-demo' && (
        <ResetDemoModal onConfirm={handleResetDemo} onClose={() => setModal(null)} />
      )}

      <ToastStack toasts={toasts} />
    </div>
  );
}

export default App;
