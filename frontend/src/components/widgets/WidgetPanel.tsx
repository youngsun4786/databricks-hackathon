import type { WidgetId } from '../../types';
import { WIDGET_CATALOG } from '../../store/widgetStore';
import TodoWidget from './TodoWidget';
import MetricsWidget from './MetricsWidget';
import TableWidget from './TableWidget';
import NotesWidget from './NotesWidget';
import CalendarWidget from './CalendarWidget';

interface Props {
  widgetId: WidgetId;
  data: unknown;
}

function WidgetBody({ widgetId, data }: Props) {
  switch (widgetId) {
    case 'todo':     return <TodoWidget data={data} />;
    case 'metrics':  return <MetricsWidget data={data} />;
    case 'table':    return <TableWidget data={data} />;
    case 'notes':    return <NotesWidget data={data} />;
    case 'calendar': return <CalendarWidget data={data} />;
  }
}

export default function WidgetPanel({ widgetId, data }: Props) {
  const def = WIDGET_CATALOG.find((c) => c.id === widgetId)!;

  return (
    <div
      className="flex flex-col overflow-hidden rounded-2xl"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: `1px solid ${def.borderColor}`,
        boxShadow: `0 4px 32px ${def.lightColor}`,
      }}
    >
      {/* Widget header */}
      <div
        className="flex items-center gap-2.5 px-4 py-3"
        style={{
          background: def.lightColor,
          borderBottom: `1px solid ${def.borderColor}`,
        }}
      >
        <span className="text-lg">{def.emoji}</span>
        <span className="text-sm font-semibold" style={{ color: def.accent }}>
          {def.label}
        </span>
        <div
          className="ml-auto h-1.5 w-1.5 rounded-full"
          style={{ background: def.accent, boxShadow: `0 0 6px ${def.accent}` }}
        />
      </div>

      {/* Widget content */}
      <div className="flex-1">
        <WidgetBody widgetId={widgetId} data={data} />
      </div>
    </div>
  );
}
