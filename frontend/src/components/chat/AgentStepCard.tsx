import { useState } from 'react';
import { ChevronDown, Zap } from 'lucide-react';

const AGENT_COLORS: Record<string, { bg: string; border: string; dot: string; text: string }> = {
  orchestrator: { bg: 'rgba(99,102,241,0.08)', border: 'rgba(99,102,241,0.2)', dot: '#818cf8', text: '#a5b4fc' },
  researcher:   { bg: 'rgba(6,182,212,0.08)',  border: 'rgba(6,182,212,0.2)',  dot: '#22d3ee', text: '#67e8f9' },
  analyst:      { bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)', dot: '#34d399', text: '#6ee7b7' },
  writer:       { bg: 'rgba(251,191,36,0.08)', border: 'rgba(251,191,36,0.2)', dot: '#fbbf24', text: '#fcd34d' },
  planner:      { bg: 'rgba(168,85,247,0.08)', border: 'rgba(168,85,247,0.2)', dot: '#c084fc', text: '#d8b4fe' },
};

const DEFAULT_COLOR = { bg: 'rgba(255,255,255,0.05)', border: 'rgba(255,255,255,0.1)', dot: '#9ca3af', text: '#d1d5db' };

interface Props {
  agentName: string;
  step: string;
  detail: string;
}

export default function AgentStepCard({ agentName, step, detail }: Props) {
  const [expanded, setExpanded] = useState(false);
  const c = AGENT_COLORS[agentName.toLowerCase()] ?? DEFAULT_COLOR;

  return (
    <button
      onClick={() => setExpanded((v) => !v)}
      className="w-full overflow-hidden rounded-xl text-left transition-all"
      style={{ background: c.bg, border: `1px solid ${c.border}` }}
    >
      <div className="flex items-center gap-2.5 px-3 py-2">
        {/* Pulsing dot */}
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ background: c.dot, boxShadow: `0 0 6px ${c.dot}` }}
        />

        {/* Agent badge */}
        <span
          className="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
          style={{ background: `${c.dot}1a`, color: c.text }}
        >
          {agentName}
        </span>

        {/* Step label */}
        <span className="flex-1 truncate text-xs font-medium text-gray-300">{step}</span>

        <Zap size={11} className="shrink-0 text-gray-600" />
        <ChevronDown
          size={12}
          className="shrink-0 text-gray-600 transition-transform"
          style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </div>

      {expanded && detail && (
        <div
          className="border-t px-3 py-2.5 text-xs leading-relaxed text-gray-400"
          style={{ borderColor: c.border }}
        >
          {detail}
        </div>
      )}
    </button>
  );
}
