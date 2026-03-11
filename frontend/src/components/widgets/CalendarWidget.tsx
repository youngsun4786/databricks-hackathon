import type { CalendarEvent } from '../../types';

const TODAY = new Date();
const fmt = (offset: number) => {
  const d = new Date(TODAY);
  d.setDate(d.getDate() + offset);
  return d.toISOString().split('T')[0];
};

const DEMO: CalendarEvent[] = [
  { id: '1', title: 'Design Review',        date: fmt(0),  time: '10:00 AM', color: '#8b5cf6' },
  { id: '2', title: 'Sales Pipeline Sync',  date: fmt(0),  time: '2:30 PM',  color: '#06b6d4' },
  { id: '3', title: 'Q2 Planning Kickoff',  date: fmt(1),  time: '9:00 AM',  color: '#f59e0b' },
  { id: '4', title: 'Customer Interview',   date: fmt(2),  time: '11:00 AM', color: '#10b981' },
  { id: '5', title: 'Board Prep',           date: fmt(4),  time: '3:00 PM',  color: '#f43f5e' },
  { id: '6', title: 'Marketing All-Hands',  date: fmt(7),  time: '10:00 AM', color: '#8b5cf6' },
];

function groupByDate(events: CalendarEvent[]) {
  const map: Record<string, CalendarEvent[]> = {};
  events.forEach((e) => {
    if (!map[e.date]) map[e.date] = [];
    map[e.date].push(e);
  });
  return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  const today = new Date(); today.setHours(0,0,0,0);
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function CalendarWidget({ data }: { data: unknown }) {
  const events: CalendarEvent[] = Array.isArray(data) ? (data as CalendarEvent[]) : DEMO;
  const groups = groupByDate(events);

  return (
    <div className="flex flex-col gap-0">
      {groups.map(([date, evs], gi) => (
        <div key={date} className="px-4 py-3" style={{ borderTop: gi > 0 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-gray-600">
            {formatDate(date)}
          </p>
          <div className="flex flex-col gap-1.5">
            {evs.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-colors hover:brightness-110"
                style={{ background: `${ev.color}14`, border: `1px solid ${ev.color}25` }}
              >
                <div
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ background: ev.color, boxShadow: `0 0 6px ${ev.color}` }}
                />
                <span className="flex-1 text-sm font-medium text-gray-200">{ev.title}</span>
                {ev.time && (
                  <span className="shrink-0 text-xs font-medium" style={{ color: ev.color }}>
                    {ev.time}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
