import { useState } from 'react';
import {
  Sparkles, Bell, Bot, Plus, LogOut,
  ChevronDown, Pencil, User, Trash2,
} from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { useTaskStore } from '../store/taskStore';
import ChatPanel from './chat/ChatPanel';
import PageView from './PageView';
import NewPageView from './NewPageView';
import NotificationsView from './NotificationsView';

// ── Palette tokens ────────────────────────────────────────────────────────────
const BG       = '#0d0f1a';
const SIDEBAR  = '#10121f';
const TOPBAR   = 'rgba(13,15,26,0.9)';
const BORDER   = 'rgba(139,92,246,0.12)';
const ACCENT   = '#7c3aed';   // vivid violet
const ACCENT2  = '#6366f1';   // indigo
const ACCENT_G = 'linear-gradient(135deg, #7c3aed, #6366f1)';

// ── Profile dropdown ──────────────────────────────────────────────────────────
function ProfileDropdown({ onClose }: { onClose: () => void }) {
  const { profile, setProfile, resetAll } = useAppStore();
  const [name, setName] = useState(profile.name === 'You' ? '' : profile.name);
  const [role, setRole] = useState(profile.role === 'Team Member' ? '' : profile.role);

  const save = () => {
    setProfile({ name: name.trim() || 'You', role: role.trim() || 'Team Member' });
    onClose();
  };

  return (
    <div
      className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl shadow-2xl"
      style={{ background: '#181a2e', border: `1px solid ${BORDER}`, backdropFilter: 'blur(24px)' }}
    >
      <div className="flex items-center gap-3 px-4 py-4" style={{ borderBottom: `1px solid ${BORDER}` }}>
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
          style={{ background: ACCENT_G, boxShadow: '0 0 16px rgba(124,58,237,0.4)' }}
        >
          {profile.name === 'You' ? <User size={16} /> : profile.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{profile.name}</p>
          <p className="truncate text-xs" style={{ color: '#6b7280' }}>{profile.role}</p>
        </div>
      </div>
      <div className="flex flex-col gap-2.5 px-4 py-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && save()}
          className="w-full rounded-xl px-3 py-2 text-xs text-white outline-none placeholder:text-gray-600"
          style={{ background: 'rgba(255,255,255,0.05)', border: `1px solid ${BORDER}` }}
          placeholder="Your name"
        />
        <input
          value={role}
          onChange={(e) => setRole(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && save()}
          className="w-full rounded-xl px-3 py-2 text-xs text-white outline-none placeholder:text-gray-600"
          style={{ background: 'rgba(255,255,255,0.05)', border: `1px solid ${BORDER}` }}
          placeholder="Your role"
        />
        <button
          onClick={save}
          className="w-full rounded-xl py-2 text-xs font-semibold text-white transition-all hover:opacity-90"
          style={{ background: ACCENT_G, boxShadow: '0 0 14px rgba(124,58,237,0.3)' }}
        >
          Save
        </button>
      </div>
      <div style={{ borderTop: `1px solid ${BORDER}` }}>
        <button
          onClick={() => { resetAll(); onClose(); }}
          className="flex w-full items-center gap-2 px-4 py-3 text-xs font-medium text-rose-400 transition-colors hover:bg-rose-500/10"
        >
          <LogOut size={13} /> Reset workspace
        </button>
      </div>
    </div>
  );
}

// ── Main shell ────────────────────────────────────────────────────────────────
export default function AppShell() {
  const { pages, activePageId, setActivePage, removePage, notifications, markAllRead, profile, renamePage } = useAppStore();
  const connected = useTaskStore((s) => s.connected);
  const unread = notifications.filter((n) => !n.read).length;

  const [showProfile, setShowProfile] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState('');

  const startRename = (id: string, current: string) => { setRenamingId(id); setRenameVal(current); };
  const commitRename = () => {
    if (renamingId && renameVal.trim()) renamePage(renamingId, renameVal.trim());
    setRenamingId(null);
  };

  const deletePage = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    removePage(id);
  };

  const displayName = profile.name === 'You' ? null : profile.name;
  const initials = displayName
    ? displayName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
    : null;

  return (
    <div className="flex h-screen overflow-hidden mesh-bg" style={{ background: BG, fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* ── Sidebar ── */}
      <aside
        className="relative flex w-56 shrink-0 flex-col overflow-hidden"
        style={{ background: SIDEBAR, borderRight: `1px solid ${BORDER}` }}
      >
        {/* Subtle top glow */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-32 opacity-40"
          style={{ background: 'radial-gradient(ellipse 120% 60% at 50% 0%, rgba(124,58,237,0.35) 0%, transparent 70%)' }}
        />

        {/* Brand */}
        <div className="relative flex h-14 items-center gap-2.5 px-4" style={{ borderBottom: `1px solid ${BORDER}` }}>
          <div
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl"
            style={{ background: ACCENT_G, boxShadow: '0 0 18px rgba(124,58,237,0.5)' }}
          >
            <Sparkles size={14} className="text-white" />
          </div>
          <span className="text-sm font-bold tracking-tight text-white">Workbench</span>
          <div
            className="ml-auto flex h-4 items-center gap-1 rounded-full px-1.5 text-[9px] font-bold uppercase tracking-widest"
            style={{
              background: connected ? 'rgba(52,211,153,0.12)' : 'rgba(248,113,113,0.12)',
              color: connected ? '#34d399' : '#f87171',
              border: `1px solid ${connected ? 'rgba(52,211,153,0.25)' : 'rgba(248,113,113,0.25)'}`,
            }}
          >
            <span className="h-1 w-1 rounded-full" style={{ background: connected ? '#34d399' : '#f87171', boxShadow: connected ? '0 0 5px #34d399' : '0 0 5px #f87171' }} />
            {connected ? 'live' : 'off'}
          </div>
        </div>

        {/* Nav */}
        <nav className="relative flex flex-1 flex-col gap-0.5 overflow-y-auto px-2 py-3">
          <NavItem active={activePageId === 'agent'} onClick={() => setActivePage('agent')} icon={<Bot size={15} />} label="Agent" accent={ACCENT2} />
          <NavItem
            active={activePageId === 'notifications'}
            onClick={() => { setActivePage('notifications'); markAllRead(); }}
            icon={<Bell size={15} />}
            label="Notifications"
            accent="#f59e0b"
            badge={unread > 0 ? unread : undefined}
          />

          <div className="my-2 px-1">
            <div className="h-px" style={{ background: BORDER }} />
            <p className="mt-2 px-1 text-[9px] font-bold uppercase tracking-[0.12em]" style={{ color: 'rgba(139,92,246,0.5)' }}>Pages</p>
          </div>

          {pages.map((page) => (
            <div key={page.id} className="group relative flex items-center">
              {renamingId === page.id ? (
                <input
                  autoFocus value={renameVal}
                  onChange={(e) => setRenameVal(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(e) => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setRenamingId(null); }}
                  className="flex-1 rounded-lg px-2 py-1.5 text-xs text-white outline-none"
                  style={{ background: 'rgba(124,58,237,0.15)', border: `1px solid ${BORDER}` }}
                />
              ) : (
                <NavItem
                  active={activePageId === page.id}
                  onClick={() => setActivePage(page.id)}
                  icon={<span className="text-base leading-none">{page.icon}</span>}
                  label={page.name}
                  accent="#a78bfa"
                  onEdit={() => startRename(page.id, page.name)}
                  onDelete={(e) => deletePage(page.id, e)}
                />
              )}
            </div>
          ))}

          <button
            onClick={() => setActivePage('new-page')}
            className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-all hover:bg-white/[0.04]"
            style={{ color: 'rgba(139,92,246,0.6)' }}
          >
            <Plus size={13} /> New page
          </button>
        </nav>
      </aside>

      {/* ── Content ── */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header
          className="flex h-14 shrink-0 items-center justify-end gap-3 px-5"
          style={{ borderBottom: `1px solid ${BORDER}`, background: TOPBAR, backdropFilter: 'blur(16px)' }}
        >
          <div className="relative">
            <button
              onClick={() => setShowProfile((v) => !v)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 transition-all hover:bg-white/[0.05]"
              style={{ border: `1px solid ${BORDER}` }}
            >
              <div
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ background: ACCENT_G, boxShadow: '0 0 10px rgba(124,58,237,0.35)' }}
              >
                {initials ?? <User size={13} />}
              </div>
              <span className="text-xs font-medium" style={{ color: displayName ? '#c4b5fd' : '#6b7280' }}>
                {displayName ?? 'Profile'}
              </span>
              <ChevronDown size={12} style={{ color: '#6b7280', transform: showProfile ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.15s' }} />
            </button>
            {showProfile && <ProfileDropdown onClose={() => setShowProfile(false)} />}
          </div>
        </header>

        {/* Page content */}
        <main className="flex flex-1 flex-col overflow-hidden">
          {activePageId === 'agent'         && <ChatPanel />}
          {activePageId === 'notifications' && <NotificationsView />}
          {activePageId === 'new-page'      && <NewPageView />}
          {pages.map((page) => activePageId === page.id ? <PageView key={page.id} page={page} /> : null)}
          {pages.length === 0 && !['agent','notifications','new-page'].includes(activePageId) && (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl"
                style={{ background: 'rgba(124,58,237,0.12)', border: `1px solid rgba(124,58,237,0.25)` }}
              >
                <Sparkles size={28} style={{ color: '#a78bfa' }} />
              </div>
              <div>
                <p className="text-base font-semibold text-white">No pages yet</p>
                <p className="mt-1 text-xs" style={{ color: '#6b7280' }}>Create a page and choose your widgets</p>
              </div>
              <button
                onClick={() => setActivePage('new-page')}
                className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white"
                style={{ background: ACCENT_G, boxShadow: '0 0 22px rgba(124,58,237,0.35)' }}
              >
                <Plus size={15} /> New page
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

// ── Nav item ──────────────────────────────────────────────────────────────────
function NavItem({
  active, onClick, icon, label, accent, badge, onEdit, onDelete,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  accent: string;
  badge?: number;
  onEdit?: () => void;
  onDelete?: (e: React.MouseEvent) => void;
}) {
  return (
    <div className="group relative flex items-center">
      <button
        onClick={onClick}
        className="flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-all"
        style={{
          background: active ? `${accent}1a` : 'transparent',
          color: active ? '#fff' : '#6b7280',
          border: active ? `1px solid ${accent}30` : '1px solid transparent',
        }}
      >
        <span style={{ color: active ? accent : '#4b5563' }}>{icon}</span>
        <span className={`truncate ${active ? 'font-semibold text-white' : 'text-gray-400 group-hover:text-gray-200'}`}>{label}</span>
        {badge !== undefined && (
          <span
            className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
            style={{ background: '#f59e0b', boxShadow: '0 0 8px rgba(245,158,11,0.5)' }}
          >
            {badge > 9 ? '9+' : badge}
          </span>
        )}
      </button>
      {/* Edit / delete actions on hover */}
      {(onEdit || onDelete) && (
        <div className="absolute right-1 hidden items-center gap-0.5 group-hover:flex">
          {onEdit && (
            <button
              onClick={(e) => { e.stopPropagation(); onEdit(); }}
              className="rounded-md p-1 transition-colors hover:bg-white/10"
              style={{ color: '#6b7280' }}
            >
              <Pencil size={10} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              className="rounded-md p-1 transition-colors hover:bg-rose-500/15"
              style={{ color: '#6b7280' }}
              title="Delete page"
            >
              <Trash2 size={10} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
