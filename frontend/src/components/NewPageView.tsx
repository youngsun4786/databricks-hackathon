import { useState } from 'react';
import { Search, Plus, Check, Sparkles } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { WIDGET_CATALOG } from '../store/widgetStore';
import type { WidgetId } from '../types';

const ICONS = ['📋', '📊', '🗂️', '📌', '🧠', '🚀', '💡', '🔧', '📈', '🎯', '⚡', '🌊'];
const ACCENT_G = 'linear-gradient(135deg, #7c3aed, #6366f1)';
const BORDER   = 'rgba(139,92,246,0.12)';

export default function NewPageView() {
  const { addPage, setActivePage } = useAppStore();
  const [name, setName]         = useState('');
  const [icon, setIcon]         = useState('📋');
  const [selected, setSelected] = useState<WidgetId[]>([]);
  const [query, setQuery]       = useState('');

  const filtered = WIDGET_CATALOG.filter(
    (w) => query === '' || w.label.toLowerCase().includes(query.toLowerCase()) || w.description.toLowerCase().includes(query.toLowerCase())
  );

  const toggle = (id: WidgetId) =>
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  const create = () => {
    if (!name.trim()) return;
    const id = addPage({ name: name.trim(), icon, widgets: selected });
    setActivePage(id);
  };

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden" style={{ background: '#0d0f1a' }}>
      {/* Background glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 60% 30% at 50% 0%, rgba(124,58,237,0.18) 0%, transparent 70%)' }}
      />

      <div className="relative flex flex-1 flex-col overflow-hidden">
        {/* ── Hero header ── */}
        <div className="flex flex-col items-center gap-1 px-6 pb-6 pt-10 text-center">
          <div
            className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
            style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)', boxShadow: '0 0 28px rgba(124,58,237,0.2)' }}
          >
            <Sparkles size={22} style={{ color: '#a78bfa' }} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Create a new page</h1>
          <p className="text-sm" style={{ color: '#6b7280' }}>Name your page and pick the widgets to display</p>
        </div>

        {/* ── Scrollable body ── */}
        <div className="flex flex-1 flex-col overflow-y-auto px-6 pb-24">
          {/* Name + icon row */}
          <div
            className="mx-auto mb-6 w-full max-w-2xl rounded-2xl p-5"
            style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${BORDER}` }}
          >
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(139,92,246,0.6)' }}>Page details</p>
            <div className="flex items-center gap-3">
              {/* Icon picker */}
              <div className="relative group">
                <button
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl transition-all hover:scale-105"
                  style={{ background: 'rgba(124,58,237,0.12)', border: `1px solid rgba(124,58,237,0.25)` }}
                >
                  {icon}
                </button>
                <div
                  className="absolute left-0 top-14 z-40 hidden grid-cols-6 gap-1 rounded-xl p-2 shadow-2xl group-focus-within:grid group-hover:grid"
                  style={{ background: '#181a2e', border: `1px solid ${BORDER}`, backdropFilter: 'blur(20px)' }}
                >
                  {ICONS.map((i) => (
                    <button
                      key={i}
                      onClick={() => setIcon(i)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-base transition-all hover:bg-white/10"
                      style={{ background: icon === i ? 'rgba(124,58,237,0.2)' : 'transparent' }}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name input */}
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && create()}
                placeholder="Page name…"
                className="flex-1 rounded-xl px-4 py-3 text-sm font-medium text-white outline-none placeholder:text-gray-600 transition-all"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: `1px solid ${name.trim() ? 'rgba(124,58,237,0.4)' : BORDER}`,
                  boxShadow: name.trim() ? '0 0 0 2px rgba(124,58,237,0.1)' : 'none',
                }}
              />
            </div>
          </div>

          {/* Widget browser */}
          <div className="mx-auto w-full max-w-2xl">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(139,92,246,0.6)' }}>
                Widgets
                {selected.length > 0 && (
                  <span className="ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: 'rgba(124,58,237,0.2)', color: '#a78bfa' }}>
                    {selected.length} selected
                  </span>
                )}
              </p>

              {/* Search */}
              <div
                className="flex items-center gap-2 rounded-xl px-3 py-1.5"
                style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${BORDER}` }}
              >
                <Search size={12} style={{ color: '#6b7280' }} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search…"
                  className="w-28 bg-transparent text-xs text-white outline-none placeholder:text-gray-600"
                />
              </div>
            </div>

            {/* Grid */}
            <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
              {filtered.map((w) => {
                const isSelected = selected.includes(w.id as WidgetId);
                return (
                  <button
                    key={w.id}
                    onClick={() => toggle(w.id as WidgetId)}
                    className="relative flex flex-col items-start gap-2 rounded-2xl p-4 text-left transition-all hover:scale-[1.02]"
                    style={{
                      background: isSelected ? `${w.color}20` : 'rgba(255,255,255,0.03)',
                      border: isSelected ? `1.5px solid ${w.color}60` : `1px solid ${BORDER}`,
                      boxShadow: isSelected ? `0 0 20px ${w.color}25` : 'none',
                    }}
                  >
                    {isSelected && (
                      <span
                        className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full"
                        style={{ background: w.color, boxShadow: `0 0 10px ${w.color}70` }}
                      >
                        <Check size={11} className="text-white" />
                      </span>
                    )}
                    <span className="text-2xl">{w.emoji}</span>
                    <div>
                      <p className="text-sm font-semibold text-white">{w.label}</p>
                      <p className="mt-0.5 text-[11px] leading-tight" style={{ color: '#6b7280' }}>{w.description}</p>
                    </div>
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <div className="col-span-full py-8 text-center text-sm" style={{ color: '#4b5563' }}>
                  No widgets match "{query}"
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Sticky create bar ── */}
        <div
          className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 px-6 py-4"
          style={{
            background: 'rgba(13,15,26,0.96)',
            borderTop: `1px solid ${BORDER}`,
            backdropFilter: 'blur(20px)',
          }}
        >
          <p className="text-xs" style={{ color: '#6b7280' }}>
            {selected.length === 0 ? 'No widgets selected — you can add them later' : `${selected.length} widget${selected.length !== 1 ? 's' : ''} selected`}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActivePage('agent')}
              className="rounded-xl px-4 py-2.5 text-xs font-medium transition-all hover:bg-white/[0.04]"
              style={{ color: '#6b7280', border: `1px solid ${BORDER}` }}
            >
              Cancel
            </button>
            <button
              onClick={create}
              disabled={!name.trim()}
              className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-40 hover:opacity-90"
              style={{ background: ACCENT_G, boxShadow: name.trim() ? '0 0 20px rgba(124,58,237,0.4)' : 'none' }}
            >
              <Plus size={13} /> Create page
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
