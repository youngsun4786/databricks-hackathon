import { useState } from 'react';
import { Plus, X, Pencil, Check } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { WIDGET_CATALOG } from '../store/widgetStore';
import WidgetPanel from './widgets/WidgetPanel';
import type { AppPage, WidgetId } from '../types';

interface Props {
  page: AppPage;
}

export default function PageView({ page: initialPage }: Props) {
  const { addWidgetToPage, removeWidgetFromPage, renamePage } = useAppStore();
  // Subscribe directly to this page's live data from the store so widget
  // additions/removals re-render immediately without relying on prop propagation.
  const page = useAppStore((s) => s.pages.find((p) => p.id === initialPage.id) ?? initialPage);
  const [editing, setEditing] = useState(false);
  const [renameVal, setRenameVal] = useState(page.name);

  const addableWidgets = WIDGET_CATALOG.filter((w) => !page.widgets.includes(w.id));

  const colCount = page.widgets.length <= 1 ? 1 : page.widgets.length <= 2 ? 2 : page.widgets.length <= 4 ? 2 : 3;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Page header */}
      <div
        className="flex h-14 shrink-0 items-center justify-between px-6"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="flex items-center gap-2.5">
          <span className="text-xl">{page.icon}</span>
          {editing ? (
            <input
              autoFocus
              value={renameVal}
              onChange={(e) => setRenameVal(e.target.value)}
              onBlur={() => { renamePage(page.id, renameVal || page.name); setEditing(false); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { renamePage(page.id, renameVal || page.name); setEditing(false); } }}
              className="rounded-lg bg-white/10 px-2 py-1 text-sm font-semibold text-white outline-none"
            />
          ) : (
            <h1 className="text-sm font-semibold text-white">{page.name}</h1>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Add widget dropdown */}
          {addableWidgets.length > 0 && (
            <div className="relative">
              <WidgetAdder pageId={page.id} available={addableWidgets} onAdd={(id) => addWidgetToPage(page.id, id)} />
            </div>
          )}

          {/* Edit toggle */}
          <button
            onClick={() => { setEditing((v) => !v); setRenameVal(page.name); }}
            className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all"
            style={{
              background: editing ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.04)',
              color: editing ? '#818cf8' : '#6b7280',
              border: `1px solid ${editing ? 'rgba(99,102,241,0.25)' : 'rgba(255,255,255,0.08)'}`,
            }}
          >
            {editing ? <><Check size={12} /> Done</> : <><Pencil size={12} /> Edit</>}
          </button>
        </div>
      </div>

      {/* Widget grid */}
      {page.widgets.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-gray-600">
          <span className="text-5xl">✦</span>
          <p className="text-sm">No widgets yet — add one above</p>
        </div>
      ) : (
        <div
          className="flex-1 overflow-y-auto p-5"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))`,
            gap: '16px',
            alignContent: 'start',
          }}
        >
          {page.widgets.map((wid) => (
            <div key={wid} className="group relative" style={{ overflow: 'visible' }}>
              <button
                onClick={(e) => { e.stopPropagation(); removeWidgetFromPage(page.id, wid); }}
                className="absolute -right-2.5 -top-2.5 z-30 flex h-6 w-6 items-center justify-center rounded-full text-white shadow-lg transition-all opacity-0 group-hover:opacity-100 hover:scale-110"
                style={{ background: 'linear-gradient(135deg, #ef4444, #be123c)', boxShadow: '0 0 10px rgba(239,68,68,0.5)' }}
              >
                <X size={11} />
              </button>
              <WidgetPanel widgetId={wid as WidgetId} data={null} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Widget adder dropdown ─────────────────────────────────────────────────────
function WidgetAdder({
  pageId, available, onAdd,
}: {
  pageId: string;
  available: typeof WIDGET_CATALOG[number][];
  onAdd: (id: WidgetId) => void;
}) {
  const [open, setOpen] = useState(false);
  void pageId;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-400 transition-all hover:text-white"
        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        <Plus size={12} /> Add widget
      </button>
      {open && (
        <div
          className="absolute right-0 top-8 z-50 w-44 overflow-hidden rounded-xl py-1 shadow-2xl"
          style={{ background: 'rgba(16,18,31,0.98)', border: '1px solid rgba(139,92,246,0.15)', backdropFilter: 'blur(24px)' }}
        >
          {available.map((w) => (
            <button
              key={w.id}
              onClick={() => { onAdd(w.id); setOpen(false); }}
              className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
            >
              <span>{w.emoji}</span>
              <span>{w.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
