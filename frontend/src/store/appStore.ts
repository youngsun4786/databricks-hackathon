import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppPage, Notification, NotifKind, WidgetId } from '../types';

interface AppStore {
  // ── Pages ────────────────────────────────────────────────────────────────
  pages: AppPage[];
  activePageId: string; // 'agent' | 'notifications' | page.id
  addPage: (opts: { name: string; icon: string; widgets: WidgetId[] }) => string;
  removePage: (id: string) => void;
  renamePage: (id: string, name: string) => void;
  setActivePage: (id: string) => void;
  addWidgetToPage: (pageId: string, widgetId: WidgetId) => void;
  removeWidgetFromPage: (pageId: string, widgetId: WidgetId) => void;

  // ── Notifications ─────────────────────────────────────────────────────────
  notifications: Notification[];
  pushNotif: (kind: NotifKind, title: string, body: string, taskId?: string) => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
  clearNotifs: () => void;

  // ── Onboarding ────────────────────────────────────────────────────────────
  onboardingDone: boolean;
  finishOnboarding: (pages: { name: string; icon: string; widgets: WidgetId[] }[]) => void;
  resetAll: () => void;

  // ── Profile ───────────────────────────────────────────────────────────────
  profile: { name: string; role: string; avatar: string };
  setProfile: (p: Partial<AppStore['profile']>) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, _get) => ({
      pages: [],
      activePageId: 'agent',
      onboardingDone: false,
      profile: { name: 'You', role: 'Team Member', avatar: '' },
      notifications: [],

      addPage: ({ name, icon, widgets }) => {
        const id = crypto.randomUUID();
        set((s) => ({ pages: [...s.pages, { id, name, icon, widgets }] }));
        return id;
      },

      removePage: (id) =>
        set((s) => ({
          pages: s.pages.filter((p) => p.id !== id),
          activePageId: s.activePageId === id ? 'agent' : s.activePageId,
        })),

      renamePage: (id, name) =>
        set((s) => ({ pages: s.pages.map((p) => (p.id === id ? { ...p, name } : p)) })),

      setActivePage: (id) => set({ activePageId: id }),

      addWidgetToPage: (pageId, widgetId) =>
        set((s) => ({
          pages: s.pages.map((p) =>
            p.id === pageId && !p.widgets.includes(widgetId)
              ? { ...p, widgets: [...p.widgets, widgetId] }
              : p,
          ),
        })),

      removeWidgetFromPage: (pageId, widgetId) =>
        set((s) => ({
          pages: s.pages.map((p) =>
            p.id === pageId ? { ...p, widgets: p.widgets.filter((w) => w !== widgetId) } : p,
          ),
        })),

      pushNotif: (kind, title, body, taskId) => {
        const notif: Notification = {
          id: crypto.randomUUID(),
          kind,
          title,
          body,
          ts: new Date().toISOString(),
          read: false,
          taskId,
        };
        set((s) => ({ notifications: [notif, ...s.notifications].slice(0, 50) }));
      },

      markAllRead: () =>
        set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),

      markRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),

      clearNotifs: () => set({ notifications: [] }),

      finishOnboarding: (pages) => {
        const built = pages.map((p) => ({ ...p, id: crypto.randomUUID() }));
        const firstId = built[0]?.id ?? 'agent';
        set({ pages: built, onboardingDone: true, activePageId: firstId });
      },

      resetAll: () =>
        set({
          pages: [],
          onboardingDone: false,
          activePageId: 'agent',
          notifications: [],
        }),

      setProfile: (p) =>
        set((s) => ({ profile: { ...s.profile, ...p } })),
    }),
    { name: 'workbench-app-v3', version: 1, migrate: () => ({}) },
  ),
);
