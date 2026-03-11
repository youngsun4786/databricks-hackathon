import { useState } from 'react';
import { Sparkles, ArrowRight, Check, Plus, X, Pencil } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { WIDGET_CATALOG } from '../store/widgetStore';
import type { WidgetId } from '../types';

interface DraftPage {
  name: string;
  icon: string;
  widgets: WidgetId[];
}

const PERSONAS: { label: string; emoji: string; pages: DraftPage[] }[] = [
  {
    label: 'Marketing',
    emoji: '📣',
    pages: [
      { name: 'Overview', icon: '📊', widgets: ['metrics', 'calendar'] },
      { name: 'Content', icon: '📝', widgets: ['notes', 'todo'] },
    ],
  },
  {
    label: 'Engineering',
    emoji: '⚙️',
    pages: [
      { name: 'Sprint', icon: '✅', widgets: ['todo', 'metrics'] },
      { name: 'Data', icon: '🗃️', widgets: ['table'] },
    ],
  },
  {
    label: 'Sales',
    emoji: '💰',
    pages: [
      { name: 'Pipeline', icon: '📊', widgets: ['metrics', 'table'] },
      { name: 'Schedule', icon: '📅', widgets: ['calendar', 'notes'] },
    ],
  },
  {
    label: 'Operations',
    emoji: '🏗️',
    pages: [
      { name: 'Tasks', icon: '✅', widgets: ['todo', 'calendar'] },
      { name: 'Reports', icon: '🗃️', widgets: ['table', 'metrics'] },
    ],
  },
];

const PAGE_ICONS = ['📊', '✅', '📝', '🗃️', '📅', '🏠', '🔥', '⚡', '🎯', '💡', '🚀', '📈'];

export default function Onboarding() {
  const { finishOnboarding, setProfile, profile } = useAppStore();
  const [step, setStep] = useState<'profile' | 'pages'>('profile');
  const [name, setName] = useState(profile.name === 'You' ? '' : profile.name);
  const [role, setRole] = useState(profile.role === 'Team Member' ? '' : profile.role);
  const [pages, setPages] = useState<DraftPage[]>([
    { name: 'My Dashboard', icon: '🏠', widgets: [] },
  ]);
  const [editingPage, setEditingPage] = useState<number | null>(null);

  const applyPersona = (p: typeof PERSONAS[0]) => setPages(p.pages);

  const addPage = () =>
    setPages((prev) => [...prev, { name: 'New Page', icon: '📄', widgets: [] }]);

  const removePage = (i: number) =>
    setPages((prev) => prev.filter((_, idx) => idx !== i));

  const updatePage = (i: number, patch: Partial<DraftPage>) =>
    setPages((prev) => prev.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));

  const toggleWidget = (pageIdx: number, id: WidgetId) => {
    const has = pages[pageIdx].widgets.includes(id);
    updatePage(pageIdx, {
      widgets: has
        ? pages[pageIdx].widgets.filter((w) => w !== id)
        : [...pages[pageIdx].widgets, id],
    });
  };

  const canContinue = name.trim().length > 0;
  const canFinish = pages.every((p) => p.widgets.length > 0);

  const finish = () => {
    setProfile({ name: name.trim() || 'You', role: role.trim() || 'Team Member' });
    finishOnboarding(pages);
  };

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12"
      style={{
        background: 'radial-gradient(ellipse 140% 80% at 50% -10%, rgba(99,102,241,0.2) 0%, #050714 55%)',
      }}
    >
      {/* Ambient */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full opacity-20 blur-3xl" style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
        <div className="absolute -right-32 top-1/3 h-80 w-80 rounded-full opacity-15 blur-3xl" style={{ background: 'radial-gradient(circle, #a855f7, transparent)' }} />
        <div className="absolute bottom-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full opacity-10 blur-3xl" style={{ background: 'radial-gradient(circle, #06b6d4, transparent)' }} />
      </div>

      <div className="relative z-10 w-full max-w-2xl">
        {/* Brand */}
        <div className="mb-10 text-center">
          <div
            className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl"
            style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', boxShadow: '0 0 50px rgba(99,102,241,0.4)' }}
          >
            <Sparkles size={28} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white">
            Welcome to{' '}
            <span style={{ background: 'linear-gradient(135deg, #a5b4fc, #818cf8, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Workbench
            </span>
          </h1>
          <p className="mt-2 text-gray-400">Your AI-powered command centre. Let's get you set up.</p>
        </div>

        {/* Step indicator */}
        <div className="mb-8 flex items-center justify-center gap-3">
          {(['profile', 'pages'] as const).map((s, i) => (
            <div key={s} className="flex items-center gap-3">
              <div
                className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all"
                style={{
                  background: step === s ? 'linear-gradient(135deg, #6366f1, #a855f7)' : s === 'profile' && step === 'pages' ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.06)',
                  color: step === s ? 'white' : s === 'profile' && step === 'pages' ? '#818cf8' : '#4b5563',
                  border: `1px solid ${step === s ? 'transparent' : 'rgba(255,255,255,0.08)'}`,
                }}
              >
                {s === 'profile' && step === 'pages' ? <Check size={12} /> : i + 1}
              </div>
              <span className={`text-sm font-medium ${step === s ? 'text-white' : 'text-gray-600'}`}>
                {s === 'profile' ? 'Your profile' : 'Your pages'}
              </span>
              {i === 0 && <div className="h-px w-8" style={{ background: 'rgba(255,255,255,0.1)' }} />}
            </div>
          ))}
        </div>

        {/* ── Step 1: Profile ── */}
        {step === 'profile' && (
          <div
            className="rounded-2xl p-8"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <h2 className="mb-6 text-lg font-semibold text-white">Tell us a bit about yourself</h2>
            <div className="flex flex-col gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-500">Your name</label>
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex Rivera"
                  className="w-full rounded-xl px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-gray-600"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                  onKeyDown={(e) => e.key === 'Enter' && canContinue && setStep('pages')}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-gray-500">Your role</label>
                <input
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Head of Marketing"
                  className="w-full rounded-xl px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-gray-600"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div>
            </div>
            <button
              onClick={() => setStep('pages')}
              disabled={!canContinue}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-white transition-all disabled:opacity-30"
              style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', boxShadow: canContinue ? '0 0 30px rgba(99,102,241,0.3)' : 'none' }}
            >
              Continue <ArrowRight size={15} />
            </button>
          </div>
        )}

        {/* ── Step 2: Pages ── */}
        {step === 'pages' && (
          <div className="flex flex-col gap-4">
            {/* Persona quick picks */}
            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gray-500">Start with a template</p>
              <div className="flex flex-wrap gap-2">
                {PERSONAS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => applyPersona(p)}
                    className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-gray-300 transition-all hover:text-white"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)' }}
                  >
                    {p.emoji} {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Page editor */}
            <div className="flex flex-col gap-3">
              {pages.map((page, pi) => (
                <div
                  key={pi}
                  className="overflow-hidden rounded-2xl transition-all"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                  {/* Page header */}
                  <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    {/* Icon picker */}
                    <div className="relative">
                      <button
                        onClick={() => setEditingPage(editingPage === pi ? null : pi)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-lg transition-colors hover:bg-white/10"
                      >
                        {page.icon}
                      </button>
                      {editingPage === pi && (
                        <div
                          className="absolute left-0 top-10 z-50 flex flex-wrap gap-1 rounded-xl p-2 shadow-2xl"
                          style={{ background: 'rgba(10,12,30,0.97)', border: '1px solid rgba(255,255,255,0.1)', width: '180px' }}
                        >
                          {PAGE_ICONS.map((ico) => (
                            <button
                              key={ico}
                              onClick={() => { updatePage(pi, { icon: ico }); setEditingPage(null); }}
                              className="h-8 w-8 rounded-lg text-lg transition-colors hover:bg-white/10"
                            >
                              {ico}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <input
                      value={page.name}
                      onChange={(e) => updatePage(pi, { name: e.target.value })}
                      className="flex-1 bg-transparent text-sm font-semibold text-white outline-none placeholder:text-gray-600"
                      placeholder="Page name"
                    />
                    <Pencil size={12} className="text-gray-700" />
                    {pages.length > 1 && (
                      <button onClick={() => removePage(pi)} className="text-gray-600 transition-colors hover:text-red-400">
                        <X size={15} />
                      </button>
                    )}
                  </div>

                  {/* Widget picker */}
                  <div className="flex flex-wrap gap-2 px-4 py-3">
                    {WIDGET_CATALOG.map((w) => {
                      const active = page.widgets.includes(w.id);
                      return (
                        <button
                          key={w.id}
                          onClick={() => toggleWidget(pi, w.id)}
                          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all"
                          style={{
                            background: active ? w.lightColor : 'rgba(255,255,255,0.04)',
                            border: `1px solid ${active ? w.borderColor : 'rgba(255,255,255,0.08)'}`,
                            color: active ? w.accent : '#6b7280',
                          }}
                        >
                          {w.emoji} {w.label}
                          {active && <Check size={10} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Add page */}
            <button
              onClick={addPage}
              className="flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-medium text-gray-500 transition-all hover:text-gray-300"
              style={{ background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.1)' }}
            >
              <Plus size={15} /> Add another page
            </button>

            {/* Finish */}
            <button
              onClick={finish}
              disabled={!canFinish}
              className="flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold text-white transition-all disabled:opacity-30"
              style={{
                background: canFinish ? 'linear-gradient(135deg, #6366f1, #a855f7)' : 'rgba(255,255,255,0.06)',
                boxShadow: canFinish ? '0 0 40px rgba(99,102,241,0.35)' : 'none',
              }}
            >
              Launch my workspace <ArrowRight size={15} />
            </button>
            {!canFinish && (
              <p className="text-center text-xs text-gray-600">Add at least one widget to each page</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
