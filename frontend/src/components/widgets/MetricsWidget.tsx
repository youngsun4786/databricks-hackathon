import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { MetricItem } from '../../types';

const DEMO: MetricItem[] = [
  { label: 'Pipeline Value', value: '$2.4M', delta: '+12%', trend: 'up' },
  { label: 'Leads This Week', value: '143', delta: '+8', trend: 'up' },
  { label: 'Avg Deal Size', value: '$18.2K', delta: '-3%', trend: 'down' },
  { label: 'Win Rate', value: '34%', delta: '0%', trend: 'flat' },
];

const TrendIcon = ({ trend }: { trend: MetricItem['trend'] }) => {
  if (trend === 'up')   return <TrendingUp  size={12} className="text-emerald-400" />;
  if (trend === 'down') return <TrendingDown size={12} className="text-red-400" />;
  return <Minus size={12} className="text-gray-500" />;
};

const trendColor = (trend: MetricItem['trend']) => {
  if (trend === 'up')   return '#34d399';
  if (trend === 'down') return '#f87171';
  return '#6b7280';
};

export default function MetricsWidget({ data }: { data: unknown }) {
  const items: MetricItem[] = Array.isArray(data) ? (data as MetricItem[]) : DEMO;

  return (
    <div className="grid grid-cols-2 gap-px p-0.5" style={{ background: 'rgba(255,255,255,0.04)' }}>
      {items.map((m, i) => (
        <div
          key={i}
          className="flex flex-col gap-1.5 p-4"
          style={{ background: '#050714' }}
        >
          <span className="text-[11px] font-medium uppercase tracking-wider text-gray-500">{m.label}</span>
          <span className="text-2xl font-bold tracking-tight text-white">{m.value}</span>
          {m.delta !== undefined && (
            <div className="flex items-center gap-1">
              <TrendIcon trend={m.trend} />
              <span className="text-xs font-semibold" style={{ color: trendColor(m.trend) }}>
                {m.delta}
              </span>
              <span className="text-xs text-gray-600">vs last week</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
