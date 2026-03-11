import { useState } from 'react';
import { CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import type { TodoItem } from '../../types';

const DEMO: TodoItem[] = [
  { id: '1', text: 'Review Q2 campaign assets', done: false, priority: 'high' },
  { id: '2', text: 'Send pipeline report to leadership', done: false, priority: 'medium' },
  { id: '3', text: 'Schedule retro meeting', done: true, priority: 'low' },
];

const PRIORITY_COLOR: Record<string, string> = {
  high:   '#f87171',
  medium: '#fbbf24',
  low:    '#34d399',
};

export default function TodoWidget({ data }: { data: unknown }) {
  const initial = Array.isArray(data) ? (data as TodoItem[]) : DEMO;
  const [items, setItems] = useState<TodoItem[]>(initial);
  const [draft, setDraft] = useState('');

  const toggle = (id: string) =>
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));

  const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));

  const add = () => {
    if (!draft.trim()) return;
    setItems((prev) => [...prev, { id: crypto.randomUUID(), text: draft.trim(), done: false, priority: 'medium' }]);
    setDraft('');
  };

  const done = items.filter((i) => i.done).length;

  return (
    <div className="flex flex-col gap-0">
      {/* Progress */}
      <div className="px-4 pt-3 pb-2">
        <div className="mb-1.5 flex justify-between text-[11px] text-gray-500">
          <span>{done} of {items.length} done</span>
          <span>{items.length > 0 ? Math.round((done / items.length) * 100) : 0}%</span>
        </div>
        <div className="h-1 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${items.length > 0 ? (done / items.length) * 100 : 0}%`,
              background: 'linear-gradient(90deg, #8b5cf6, #6366f1)',
            }}
          />
        </div>
      </div>

      {/* Items */}
      <div className="flex max-h-64 flex-col gap-0.5 overflow-y-auto px-3 pb-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="group flex items-center gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-white/[0.03]"
          >
            <button onClick={() => toggle(item.id)} className="shrink-0 text-gray-600 hover:text-violet-400 transition-colors">
              {item.done
                ? <CheckCircle2 size={16} className="text-violet-500" />
                : <Circle size={16} />}
            </button>
            <div
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ background: PRIORITY_COLOR[item.priority] }}
            />
            <span className={`flex-1 text-sm ${item.done ? 'text-gray-600 line-through' : 'text-gray-200'}`}>
              {item.text}
            </span>
            <button
              onClick={() => remove(item.id)}
              className="hidden shrink-0 text-gray-700 transition-colors hover:text-red-400 group-hover:block"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>

      {/* Add */}
      <div
        className="flex items-center gap-2 px-3 pb-3"
        style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '8px', marginTop: '2px' }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Add item…"
          className="flex-1 rounded-lg bg-transparent px-2 py-1.5 text-xs text-gray-300 outline-none placeholder:text-gray-600 focus:bg-white/[0.03]"
        />
        <button
          onClick={add}
          disabled={!draft.trim()}
          className="rounded-lg p-1.5 transition-colors disabled:opacity-30"
          style={{ background: 'rgba(139,92,246,0.15)', color: '#8b5cf6' }}
        >
          <Plus size={13} />
        </button>
      </div>
    </div>
  );
}
