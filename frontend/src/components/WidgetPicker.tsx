import { useState } from 'react';
import { Sparkles, ArrowRight, Check } from 'lucide-react';
import { useWidgetStore, WIDGET_CATALOG } from '../store/widgetStore';
import type { WidgetId } from '../types';

const PERSONAS = [
  { label: 'Marketing', widgets: ['metrics', 'notes', 'calendar'] as WidgetId[] },
  { label: 'Engineering', widgets: ['todo', 'table', 'metrics'] as WidgetId[] },
  { label: 'Sales', widgets: ['metrics', 'calendar', 'notes'] as WidgetId[] },
  { label: 'Operations', widgets: ['todo', 'table', 'calendar'] as WidgetId[] },
];

export default function WidgetPicker() {
  const { activeWidgets, toggleWidget, confirmWorkspace } = useWidgetStore();
  const [hoveredId, setHoveredId] = useState<WidgetId | null>(null);
  const selected = new Set(activeWidgets.map((w) => w.id));

  const applyPersona = (widgets: WidgetId[]) => {
    // Clear all, then add persona widgets
    activeWidgets.forEach((w) => toggleWidget(w.id));
    widgets.forEach((id) => toggleWidget(id));
  };

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{
        background: 'radial-gradient(ellipse 120% 80% at 50% -20%, rgba(99,102,241,0.18) 0%, rgba(5,7,20,1) 60%)',
      }}
    >
      {/* Ambient orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-40 -left-40 h-96 w-96 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }}
        />
        <div
          className="absolute top-1/3 -right-32 h-80 w-80 rounded-full opacity-15 blur-3xl"
          style={{ background: 'radial-gradient(circle, #a855f7, transparent)' }}
        />
        <div
          className="absolute bottom-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full opacity-10 blur-3xl"
          style={{ background: 'radial-gradient(circle, #06b6d4, transparent)' }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-6 py-16">
        {/* Header */}
        <div className="mb-14 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-indigo-300">
            <Sparkles size={12} />
            Workbench AI
          </div>
          <h1 className="mb-4 text-5xl font-bold tracking-tight text-white">
            Build your{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #a5b4fc 0%, #818cf8 40%, #c084fc 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              workspace
            </span>
          </h1>
          <p className="mx-auto max-w-md text-base text-gray-400">
            Choose the panels that matter to your team. The AI will populate them automatically as it works.
          </p>
        </div>

        {/* Persona quick-picks */}
        <div className="mb-10">
          <p className="mb-3 text-center text-xs font-medium uppercase tracking-widest text-gray-500">
            Quick-pick by role
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {PERSONAS.map((p) => (
              <button
                key={p.label}
                onClick={() => applyPersona(p.widgets)}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-medium text-gray-300 transition-all hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Widget cards */}
        <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {WIDGET_CATALOG.map((w) => {
            const isActive = selected.has(w.id);
            const isHovered = hoveredId === w.id;
            return (
              <button
                key={w.id}
                onClick={() => toggleWidget(w.id)}
                onMouseEnter={() => setHoveredId(w.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="group relative overflow-hidden rounded-2xl p-px text-left transition-all duration-300"
                style={{
                  background: isActive
                    ? `linear-gradient(135deg, ${w.borderColor.replace('0.2', '0.6')}, ${w.borderColor.replace('0.2', '0.3')})`
                    : isHovered
                    ? `linear-gradient(135deg, ${w.borderColor.replace('0.2', '0.35')}, rgba(255,255,255,0.05))`
                    : 'linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))',
                  transform: isActive ? 'scale(1.01)' : isHovered ? 'scale(1.005)' : 'scale(1)',
                }}
              >
                <div
                  className="relative h-full rounded-2xl p-5 transition-all duration-300"
                  style={{
                    background: isActive
                      ? w.lightColor.replace('0.1', '0.15')
                      : 'rgba(255,255,255,0.03)',
                  }}
                >
                  {/* Gradient glow on active */}
                  {isActive && (
                    <div
                      className="absolute inset-0 rounded-2xl opacity-20 blur-xl"
                      style={{ background: `linear-gradient(135deg, ${w.accent}, transparent)` }}
                    />
                  )}

                  <div className="relative">
                    <div className="mb-3 flex items-start justify-between">
                      <span className="text-2xl">{w.emoji}</span>
                      <div
                        className="flex h-5 w-5 items-center justify-center rounded-full transition-all duration-200"
                        style={{
                          background: isActive ? w.accent : 'rgba(255,255,255,0.08)',
                          border: isActive ? `1.5px solid ${w.accent}` : '1.5px solid rgba(255,255,255,0.15)',
                        }}
                      >
                        {isActive && <Check size={11} className="text-white" strokeWidth={3} />}
                      </div>
                    </div>
                    <p className="mb-1 text-sm font-semibold text-white">{w.label}</p>
                    <p className="text-xs leading-relaxed text-gray-400">{w.description}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* CTA */}
        <div className="flex justify-center">
          <button
            onClick={confirmWorkspace}
            disabled={selected.size === 0}
            className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full px-8 py-3.5 text-sm font-semibold text-white transition-all duration-300 disabled:opacity-40"
            style={{
              background:
                selected.size > 0
                  ? 'linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7)'
                  : 'rgba(255,255,255,0.08)',
              boxShadow: selected.size > 0 ? '0 0 40px rgba(99,102,241,0.4), 0 0 80px rgba(99,102,241,0.15)' : 'none',
            }}
          >
            <span>Open workspace</span>
            <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>

        {selected.size > 0 && (
          <p className="mt-3 text-center text-xs text-gray-500">
            {selected.size} panel{selected.size !== 1 ? 's' : ''} selected
          </p>
        )}
      </div>
    </div>
  );
}
