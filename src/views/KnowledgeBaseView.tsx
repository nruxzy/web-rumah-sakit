import { useMemo, useState } from 'react';
import { BookOpen, Clock, HardDrive, Plus, Search } from 'lucide-react';
import { StatusBadge } from '../components/Badges';
import { ASSETS, CATEGORIES } from '../data/seedData';
import type { KbArticle, Ticket } from '../types';

interface KnowledgeBaseViewProps {
  kbArticles: KbArticle[];
  tickets: Ticket[];
  onOpenAddKb: () => void;
  onOpenKbGuide: (kbId: string) => void;
  onOpenAssetHistory: (assetId: string) => void;
}

export function KnowledgeBaseView({
  kbArticles,
  tickets,
  onOpenAddKb,
  onOpenKbGuide,
  onOpenAssetHistory,
}: KnowledgeBaseViewProps) {
  const [activeTab, setActiveTab] = useState<'guides' | 'assets'>('guides');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const filteredGuides = useMemo(() => {
    const q = search.toLowerCase().trim();
    return kbArticles.filter(
      (k) =>
        (category === 'all' || k.category === category) &&
        (!q ||
          k.title.toLowerCase().includes(q) ||
          k.steps.toLowerCase().includes(q) ||
          k.id.toLowerCase().includes(q))
    );
  }, [kbArticles, search, category]);

  const filteredAssets = useMemo(() => {
    const q = search.toLowerCase().trim();
    return ASSETS.filter(
      (a) =>
        (category === 'all' || a.category === category) &&
        (!q ||
          a.id.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.unit.toLowerCase().includes(q) ||
          a.ipAddress.includes(q))
    );
  }, [search, category]);

  return (
    <section className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-[26px] leading-tight tracking-[-0.02em] text-ink-primary">
            Knowledge Base &amp; Riwayat Aset TI
          </h1>
          <p className="text-[14px] text-ink-secondary mt-1">
            Panduan solusi mandiri staf medis dan histori perbaikan perangkat rumah sakit per ID QR aset.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAddKb}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-control bg-primary text-white hover:bg-primary-hover text-[13.5px] font-semibold transition-colors shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Tambah Panduan Baru</span>
        </button>
      </div>

      {/* Tab & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border-hairline">
        <div className="inline-flex items-center gap-1 bg-surface-muted p-1 rounded-control border border-border-hairline">
          <button
            type="button"
            onClick={() => setActiveTab('guides')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-badge text-[13px] font-semibold transition-colors ${
              activeTab === 'guides'
                ? 'bg-primary text-white'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Knowledge Base ({kbArticles.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('assets')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-badge text-[13px] font-semibold transition-colors ${
              activeTab === 'assets'
                ? 'bg-primary text-white'
                : 'text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Riwayat Aset TI ({ASSETS.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari panduan, ID aset, atau IP..."
              className="w-60 pl-8 pr-3 py-1.5 rounded-control border border-border-hairline bg-surface text-[13px] text-ink-primary focus:border-brand"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter kategori"
            className="px-3 py-1.5 rounded-control border border-border-hairline bg-surface text-[13px] text-ink-primary focus:border-brand"
          >
            <option value="all">Semua Kategori</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tab 1: Knowledge Base Guides */}
      {activeTab === 'guides' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGuides.map((kb) => (
            <article
              key={kb.id}
              onClick={() => onOpenKbGuide(kb.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenKbGuide(kb.id);
                }
              }}
              className="bg-surface border border-border-hairline hover:border-brand rounded-panel shadow-panel p-5 flex flex-col justify-between gap-4 cursor-pointer transition-colors"
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-badge bg-surface-muted text-ink-secondary text-[11.5px] font-semibold">
                    {kb.category}
                  </span>
                  <span className="font-mono text-[12px] text-ink-muted">{kb.id}</span>
                </div>
                <h3 className="font-display font-bold text-[16px] leading-snug text-ink-primary">
                  {kb.title}
                </h3>
                <p className="text-[13px] text-ink-secondary line-clamp-3 whitespace-pre-line leading-relaxed">
                  {kb.steps}
                </p>
              </div>
              <div className="pt-3 border-t border-border-hairline flex items-center justify-between text-[12.5px]">
                <span className="inline-flex items-center gap-1 text-ink-muted">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {kb.estTime}
                </span>
                <span className="font-semibold text-brand">Baca Langkah Lengkap</span>
              </div>
            </article>
          ))}
          {filteredGuides.length === 0 && (
            <div className="col-span-full bg-surface border border-border-hairline rounded-panel p-10 text-center text-[14px] text-ink-muted">
              Belum ada panduan yang sesuai kata kunci tersebut.
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Asset History */}
      {activeTab === 'assets' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAssets.map((asset) => {
            const liveHist = tickets.filter((t) => t.assetId === asset.id);
            const totalIncidents = liveHist.length + (asset.legacyHistory?.length ?? 0);
            const latestTicket = liveHist[0];
            return (
              <article
                key={asset.id}
                onClick={() => onOpenAssetHistory(asset.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenAssetHistory(asset.id);
                  }
                }}
                className="bg-surface border border-border-hairline hover:border-brand rounded-panel shadow-panel p-5 flex flex-col justify-between gap-4 cursor-pointer transition-colors"
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] font-semibold text-brand">
                      {asset.id}
                    </span>
                    <span className="px-2 py-0.5 rounded-badge bg-surface-muted text-ink-secondary text-[11.5px] font-semibold tabular-nums">
                      {totalIncidents} Riwayat
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-[16px] leading-snug text-ink-primary mt-0.5">
                    {asset.name}
                  </h3>
                  <p className="text-[13px] text-ink-secondary">
                    {asset.locationDetail} ({asset.unit})
                  </p>
                  <p className="text-[12px] text-ink-muted">
                    {asset.category} — IP:{' '}
                    <span className="font-mono text-ink-secondary">{asset.ipAddress}</span>
                  </p>
                </div>

                <div className="pt-3 border-t border-border-hairline flex items-center justify-between gap-2 text-[12.5px]">
                  <div className="flex items-center gap-1.5">
                    <span className="text-ink-muted">Status:</span>
                    {latestTicket ? (
                      <StatusBadge status={latestTicket.status} />
                    ) : (
                      <span className="px-2 py-0.5 rounded-badge bg-safe-soft text-safe-ink text-[11.5px] font-semibold">
                        Normal
                      </span>
                    )}
                  </div>
                  <span className="font-semibold text-brand">Lihat Riwayat</span>
                </div>
              </article>
            );
          })}
          {filteredAssets.length === 0 && (
            <div className="col-span-full bg-surface border border-border-hairline rounded-panel p-10 text-center text-[14px] text-ink-muted">
              Tidak ada perangkat aset TI yang cocok dengan pencarian Anda.
            </div>
          )}
        </div>
      )}
    </section>
  );
}
