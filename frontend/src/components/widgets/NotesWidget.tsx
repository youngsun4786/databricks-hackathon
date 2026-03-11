import { useState } from 'react';
import type { NoteData } from '../../types';

const DEMO: NoteData = {
  content: `## Q2 Campaign Brief

**Objective:** Drive 20% increase in top-of-funnel leads through targeted digital campaigns.

**Target Audience:** Mid-market SaaS companies (50–500 employees), decision-makers in ops and revenue.

**Key Channels:**
- LinkedIn sponsored content
- Intent-based retargeting
- Partner co-marketing with 3 ecosystem players

**Success Metrics:**
- 500 MQLs by end of Q2
- CAC ≤ $420
- Demo request conversion ≥ 8%

*Last updated by Agent — March 11, 2026*`,
  updatedAt: new Date().toISOString(),
};

export default function NotesWidget({ data }: { data: unknown }) {
  const note = (data as NoteData | null) ?? DEMO;
  const [content, setContent] = useState(note.content);
  const [editing, setEditing] = useState(false);

  // Very simple markdown-ish renderer
  const render = (text: string) =>
    text.split('\n').map((line, i) => {
      if (line.startsWith('## '))
        return <p key={i} className="mb-2 text-base font-bold text-white">{line.slice(3)}</p>;
      if (line.startsWith('**') && line.endsWith('**'))
        return <p key={i} className="mb-1 text-sm font-semibold text-gray-200">{line.slice(2, -2)}</p>;
      if (line.startsWith('- '))
        return (
          <div key={i} className="mb-0.5 flex items-start gap-2 text-sm text-gray-400">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
            {line.slice(2)}
          </div>
        );
      if (line.startsWith('*') && line.endsWith('*'))
        return <p key={i} className="mt-2 text-[11px] italic text-gray-600">{line.slice(1, -1)}</p>;
      if (line === '') return <div key={i} className="h-2" />;
      return <p key={i} className="mb-0.5 text-sm text-gray-400">{line}</p>;
    });

  return (
    <div className="relative flex flex-col">
      <button
        onClick={() => setEditing((v) => !v)}
        className="absolute right-3 top-3 rounded-lg px-2 py-1 text-[10px] font-medium transition-colors"
        style={{
          background: editing ? 'rgba(251,191,36,0.12)' : 'rgba(255,255,255,0.06)',
          color: editing ? '#fbbf24' : '#6b7280',
        }}
      >
        {editing ? 'Done' : 'Edit'}
      </button>

      {editing ? (
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="min-h-[200px] w-full resize-none bg-transparent p-4 text-sm leading-relaxed text-gray-300 outline-none"
          style={{ fontFamily: 'monospace' }}
        />
      ) : (
        <div className="p-4 leading-relaxed">{render(content)}</div>
      )}
    </div>
  );
}
