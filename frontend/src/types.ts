export interface Task {
  task_id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'awaiting_approval' | 'completed' | 'failed';
  assigned_agents: string[];
  created_at: string;
  updated_at: string;
  result: string | null;
}

export interface Message {
  message_id: string;
  task_id: string;
  role: 'user' | 'assistant' | 'system' | 'checkpoint' | 'step';
  content: string;
  agent_name: string | null;
  created_at: string;
  metadata: Record<string, unknown> | null;
}

export type WSMessage =
  | { type: 'task_created'; task_id: string; title: string }
  | { type: 'agent_message'; task_id: string; agent_name: string; content: string }
  | { type: 'agent_step'; task_id: string; agent_name: string; step: string; detail: string }
  | { type: 'status_update'; task_id: string; status: string }
  | { type: 'checkpoint'; task_id: string; checkpoint_id: string; summary: string }
  | { type: 'task_complete'; task_id: string; result: string };

// ── Widget system ─────────────────────────────────────────────────────────────

export type WidgetId = 'todo' | 'metrics' | 'table' | 'notes' | 'calendar';

export interface ActiveWidget {
  id: WidgetId;
  data: unknown;
}

// ── Page system ───────────────────────────────────────────────────────────────

export interface AppPage {
  id: string;
  name: string;
  icon: string; // emoji
  widgets: WidgetId[];
}

// ── Notification system ───────────────────────────────────────────────────────

export type NotifKind = 'agent' | 'task' | 'approval' | 'info';

export interface Notification {
  id: string;
  kind: NotifKind;
  title: string;
  body: string;
  ts: string;
  read: boolean;
  taskId?: string;
}

// ── Widget data shapes ────────────────────────────────────────────────────────

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface MetricItem {
  label: string;
  value: string | number;
  delta?: string;
  trend?: 'up' | 'down' | 'flat';
}

export interface TableData {
  columns: string[];
  rows: string[][];
}

export interface NoteData {
  content: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  color?: string;
}
