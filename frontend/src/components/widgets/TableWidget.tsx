import type { TableData } from '../../types';

const DEMO: TableData = {
  columns: ['Company', 'Stage', 'Value', 'Owner', 'Close'],
  rows: [
    ['Acme Corp',      'Proposal',    '$120K', 'J. Park',   'Apr 15'],
    ['Globex Inc',     'Negotiation', '$85K',  'S. Chen',   'Mar 28'],
    ['Initech',        'Demo',        '$200K', 'A. Rivera', 'May 01'],
    ['Umbrella Co',    'Closed Won',  '$55K',  'J. Park',   'Mar 11'],
    ['Monsters Inc',   'Discovery',   '$310K', 'T. Okafor', 'Jun 10'],
  ],
};

const STAGE_COLOR: Record<string, { bg: string; text: string }> = {
  'Proposal':    { bg: 'rgba(99,102,241,0.12)',  text: '#a5b4fc' },
  'Negotiation': { bg: 'rgba(251,191,36,0.12)',  text: '#fcd34d' },
  'Demo':        { bg: 'rgba(6,182,212,0.12)',   text: '#67e8f9' },
  'Discovery':   { bg: 'rgba(168,85,247,0.12)', text: '#d8b4fe' },
  'Closed Won':  { bg: 'rgba(16,185,129,0.12)',  text: '#6ee7b7' },
  'Closed Lost': { bg: 'rgba(239,68,68,0.12)',   text: '#fca5a5' },
};

function Cell({ value, col }: { value: string; col: string }) {
  if (col === 'Stage') {
    const c = STAGE_COLOR[value] ?? { bg: 'rgba(255,255,255,0.06)', text: '#9ca3af' };
    return (
      <td className="px-3 py-2.5">
        <span
          className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
          style={{ background: c.bg, color: c.text }}
        >
          {value}
        </span>
      </td>
    );
  }
  return (
    <td className="px-3 py-2.5 text-xs text-gray-300">{value}</td>
  );
}

export default function TableWidget({ data }: { data: unknown }) {
  const table = (data as TableData | null) ?? DEMO;

  return (
    <div className="overflow-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            {table.columns.map((col) => (
              <th
                key={col}
                className="px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-widest text-gray-500"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr
              key={i}
              className="transition-colors hover:bg-white/[0.02]"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
            >
              {row.map((cell, j) => (
                <Cell key={j} value={cell} col={table.columns[j]} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
