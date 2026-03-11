import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { WidgetId, ActiveWidget } from '../types';

export const WIDGET_CATALOG = [
  {
    id: 'todo' as WidgetId,
    label: 'To-Do List',
    description: 'Action items and tasks created by the agent',
    emoji: '✅',
    color: 'from-violet-500 via-purple-600 to-indigo-700',
    lightColor: 'rgba(139,92,246,0.1)',
    borderColor: 'rgba(139,92,246,0.2)',
    accent: '#8b5cf6',
  },
  {
    id: 'metrics' as WidgetId,
    label: 'Metrics',
    description: 'KPIs and numbers surfaced in real-time',
    emoji: '📊',
    color: 'from-cyan-500 via-blue-600 to-indigo-600',
    lightColor: 'rgba(6,182,212,0.1)',
    borderColor: 'rgba(6,182,212,0.2)',
    accent: '#06b6d4',
  },
  {
    id: 'table' as WidgetId,
    label: 'Data Table',
    description: 'Structured data from queries & APIs',
    emoji: '🗃️',
    color: 'from-emerald-500 via-teal-600 to-cyan-700',
    lightColor: 'rgba(16,185,129,0.1)',
    borderColor: 'rgba(16,185,129,0.2)',
    accent: '#10b981',
  },
  {
    id: 'notes' as WidgetId,
    label: 'Notes',
    description: 'Summaries and drafts written by the agent',
    emoji: '📝',
    color: 'from-amber-400 via-orange-500 to-rose-600',
    lightColor: 'rgba(251,191,36,0.1)',
    borderColor: 'rgba(251,191,36,0.2)',
    accent: '#f59e0b',
  },
  {
    id: 'calendar' as WidgetId,
    label: 'Calendar',
    description: 'Events and meetings the agent schedules',
    emoji: '📅',
    color: 'from-rose-500 via-pink-600 to-fuchsia-700',
    lightColor: 'rgba(244,63,94,0.1)',
    borderColor: 'rgba(244,63,94,0.2)',
    accent: '#f43f5e',
  },
] as const;

export type WidgetCatalogItem = typeof WIDGET_CATALOG[number];

interface WidgetStore {
  activeWidgets: ActiveWidget[];
  workspaceReady: boolean;
  addWidget: (id: WidgetId) => void;
  removeWidget: (id: WidgetId) => void;
  toggleWidget: (id: WidgetId) => void;
  confirmWorkspace: () => void;
  resetWorkspace: () => void;
  updateWidgetData: (id: WidgetId, data: unknown) => void;
}

export const useWidgetStore = create<WidgetStore>()(
  persist(
    (set, get) => ({
      activeWidgets: [],
      workspaceReady: false,

      addWidget: (id) => {
        if (get().activeWidgets.find((w) => w.id === id)) return;
        set((s) => ({ activeWidgets: [...s.activeWidgets, { id, data: null }] }));
      },

      removeWidget: (id) => {
        set((s) => ({ activeWidgets: s.activeWidgets.filter((w) => w.id !== id) }));
      },

      toggleWidget: (id) => {
        const exists = get().activeWidgets.find((w) => w.id === id);
        if (exists) get().removeWidget(id);
        else get().addWidget(id);
      },

      confirmWorkspace: () => set({ workspaceReady: true }),

      resetWorkspace: () => set({ activeWidgets: [], workspaceReady: false }),

      updateWidgetData: (id, data) => {
        set((s) => ({
          activeWidgets: s.activeWidgets.map((w) => (w.id === id ? { ...w, data } : w)),
        }));
      },
    }),
    { name: 'workbench-widgets' },
  ),
);
