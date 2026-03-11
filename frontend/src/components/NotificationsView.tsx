import { useAppStore } from '../store/appStore';
import { Bell, BotMessageSquare, CheckSquare, AlertCircle, Info, CheckCheck, Trash2 } from 'lucide-react';
import type { Notification, NotifKind } from '../types';

const KIND_META: Record<NotifKind, { icon: React.ReactNode; bg: string; border: string; dot: string; label: string }> = {
  agent: {
    icon: <BotMessageSquare size={15} />,
    bg: 'rgba(99,102,241,0.12)',
    border: 'rgba(99,102,241,0.25)',
    dot: '#818cf8',
    label: 'Agent',
  },
  task: {
    icon: <CheckSquare size={15} />,
    bg: 'rgba(59,130,246,0.10)',
    border: 'rgba(59,130,246,0.22)',
    dot: '#60a5fa',
    label: 'Task',
  },
  approval: {
    icon: <AlertCircle size={15} />,
    bg: 'rgba(245,158,11,0.10)',
    border: 'rgba(245,158,11,0.22)',
    dot: '#fbbf24',
    label: 'Approval',
  },
  info: {
    icon: <Info size={15} />,
    bg: 'rgba(107,114,128,0.10)',
    border: 'rgba(107,114,128,0.22)',
    dot: '#9ca3af',
    label: 'Info',
  },
};

function relTime(ts: string): string {
  const diff = Date.now() - new Date(ts).getTime();
  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

export default function NotificationsView() {
  const { notifications, markAllRead, markRead, clearNotifs } = useAppStore();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div
        className="flex h-14 shrink-0 items-center justify-between px-6"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div className="flex items-center gap-2.5">
          <Bell size={16} className="text-indigo-400" />
          <h1 className="text-sm font-semibold text-white">Notifications</h1>
          {unreadCount > 0 && (
            <span
              className="flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white"
              style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}
            >
              {unreadCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-400 transition-all hover:text-indigo-300"
              style={{ background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.15)' }}
            >
              <CheckCheck size={12} /> Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              onClick={clearNotifs}
              className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-gray-600 transition-all hover:text-red-400"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
            >
              <Trash2 size={12} /> Clear all
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {notifications.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="mx-auto max-w-2xl space-y-2">
            {[...notifications].reverse().map((n) => (
              <NotifCard key={n.id} notif={n} onRead={() => markRead(n.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function NotifCard({ notif, onRead }: { notif: Notification; onRead: () => void }) {
  const meta = KIND_META[notif.kind];

  return (
    <button
      onClick={onRead}
      className="flex w-full items-start gap-3 rounded-2xl px-4 py-3.5 text-left transition-all hover:brightness-110"
      style={{
        background: notif.read ? 'rgba(255,255,255,0.025)' : meta.bg,
        border: `1px solid ${notif.read ? 'rgba(255,255,255,0.06)' : meta.border}`,
      }}
    >
      {/* Icon */}
      <div
        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl"
        style={{ background: notif.read ? 'rgba(255,255,255,0.05)' : meta.bg, color: meta.dot, border: `1px solid ${meta.border}` }}
      >
        {meta.icon}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-white">{notif.title}</span>
          {!notif.read && (
            <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: meta.dot }} />
          )}
        </div>
        <p className="mt-0.5 text-xs text-gray-500 leading-relaxed line-clamp-2">{notif.body}</p>
      </div>

      {/* Time + kind */}
      <div className="flex shrink-0 flex-col items-end gap-1 pt-0.5">
        <span className="text-[10px] text-gray-600">{relTime(notif.ts)}</span>
        <span
          className="rounded-md px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide"
          style={{ background: meta.bg, color: meta.dot }}
        >
          {meta.label}
        </span>
      </div>
    </button>
  );
}

function EmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 py-32 text-center">
      <div
        className="flex h-16 w-16 items-center justify-center rounded-2xl"
        style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}
      >
        <Bell size={28} className="text-indigo-500" />
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-400">All caught up</p>
        <p className="mt-1 text-xs text-gray-600">Notifications from the agent and tasks will appear here</p>
      </div>
    </div>
  );
}
