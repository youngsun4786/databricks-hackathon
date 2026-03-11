import { useState } from 'react';
import { Sparkles, Settings, Plus, X } from 'lucide-react';
import { useWidgetStore, WIDGET_CATALOG } from '../store/widgetStore';
import { useTaskStore } from '../store/taskStore';
import ChatPanel from './chat/ChatPanel';
import WidgetPanel from './widgets/WidgetPanel';
import type { WidgetId } from '../types';

export default function WorkspaceLayout() {
  const { activeWidgets, toggleWidget, resetWorkspace } = useWidgetStore();
  const connected = useTaskStore((s) => s.connected);
  const [showWidgetMenu, setShowWidgetMenu] = useState(false);

  const selectedIds = new Set(activeWidgets.map((w) => w.id));
  const hasWidgets = activeWidgets.length > 0;

  return (
    <div
      className="flex h-screen flex-col overflow-hidden"
      style={{ background: '#050714' }}
    >
      {/* Top bar */}
      <header
        className="relative z-20 flex h-12 shrink-0 items-center justify-between px-5"
        style={{
          background: 'rgba(5,7,20,0.8)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          backdropFilter: 'blur(20px)',
        }}
      >
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-6 w-6 items-center justify-center rounded-lg"
            style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}
          >
            <Sparkles size={13} className="text-white" />
          </div>
          <span className="text-sm font-bold tracking-tight text-white">Workbench</span>
          <div
            className="ml-1 flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest"
            style={{
              background: connected ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
              color: connected ? '#34d399' : '#f87171',
              border: `1px solid ${connected ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                background: connected ? '#34d399' : '#f87171',
                boxShadow: connected ? '0 0 6px #34d399' : '0 0 6px #f87171',
              }}
            />
            {connected ? 'Live' : 'Offline'}
          </div>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          {/* Widget add pill */}
          <div className="relative">
            <button
              onClick={() => setShowWidgetMenu((v) => !v)}
              className="flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium text-gray-300 transition-all hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white"
              style={{ borderColor: 'rgba(255,255,255,0.1)' }}
            >
              <Plus size={12} />
              Panels
            </button>

            {showWidgetMenu && (
              <div
                className="absolute right-0 top-8 z-50 w-48 overflow-hidden rounded-xl py-1 shadow-2xl"
                style={{
                  background: 'rgba(10,12,30,0.95)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  backdropFilter: 'blur(24px)',
                }}
              >
                {WIDGET_CATALOG.map((w) => {
                  const active = selectedIds.has(w.id);
                  return (
                    <button
                      key={w.id}
                      onClick={() => { toggleWidget(w.id); setShowWidgetMenu(false); }}
                      className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors hover:bg-white/5"
                    >
                      <span className="text-base">{w.emoji}</span>
                      <span className={active ? 'text-white font-medium' : 'text-gray-400'}>{w.label}</span>
                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full" style={{ background: w.accent }} />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            onClick={resetWorkspace}
            title="Reset workspace"
            className="rounded-full border p-1.5 text-gray-500 transition-colors hover:border-gray-600 hover:text-gray-300"
            style={{ borderColor: 'rgba(255,255,255,0.08)' }}
          >
            <Settings size={13} />
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Chat panel — always visible, shrinks when widgets present */}
        <div
          className="flex shrink-0 flex-col border-r"
          style={{
            width: hasWidgets ? '420px' : '100%',
            borderColor: 'rgba(255,255,255,0.06)',
            transition: 'width 0.35s cubic-bezier(0.4,0,0.2,1)',
          }}
        >
          <ChatPanel />
        </div>

        {/* Widget panels */}
        {hasWidgets && (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Active widget tabs */}
            <div
              className="flex h-9 shrink-0 items-center gap-1 overflow-x-auto px-3"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
            >
              {activeWidgets.map((aw) => {
                const def = WIDGET_CATALOG.find((c) => c.id === aw.id)!;
                return (
                  <div
                    key={aw.id}
                    className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
                    style={{
                      background: def.lightColor,
                      border: `1px solid ${def.borderColor}`,
                      color: def.accent,
                    }}
                  >
                    <span>{def.emoji}</span>
                    <span>{def.label}</span>
                    <button
                      onClick={() => toggleWidget(aw.id as WidgetId)}
                      className="ml-0.5 opacity-50 transition-opacity hover:opacity-100"
                    >
                      <X size={10} />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Widget grid */}
            <div
              className="flex-1 overflow-y-auto p-4"
              style={{
                display: 'grid',
                gridTemplateColumns: activeWidgets.length === 1 ? '1fr' : 'repeat(auto-fill, minmax(300px, 1fr))',
                gridAutoRows: 'min-content',
                gap: '16px',
                alignContent: 'start',
              }}
            >
              {activeWidgets.map((aw) => (
                <WidgetPanel key={aw.id} widgetId={aw.id as WidgetId} data={aw.data} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
