import { useRef, useEffect, useState, type KeyboardEvent } from 'react';
import { Send, Sparkles, Clock, Plus, CheckCircle2, Loader2, XCircle, AlertCircle } from 'lucide-react';
import { useTaskStore } from '../../store/taskStore';
import AgentStepCard from './AgentStepCard';
import ApprovalCard from './ApprovalCard';
import type { Message, Task } from '../../types';

// ─── Typing indicator ────────────────────────────────────────────────────────
function ThinkingIndicator() {
  return (
    <div className="flex items-center gap-2 px-4 py-2">
      <div
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
        style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}
      >
        <Sparkles size={11} className="text-white" />
      </div>
      <div className="flex items-end gap-[3px] pb-0.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="w-[3px] rounded-full thinking-bar"
            style={{ height: '14px', background: 'linear-gradient(to top, #6366f1, #a855f7)', animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
      <span className="text-xs text-gray-500">Agent is thinking…</span>
    </div>
  );
}

// ─── Status icon ─────────────────────────────────────────────────────────────
function StatusIcon({ status }: { status: Task['status'] }) {
  if (status === 'completed') return <CheckCircle2 size={12} style={{ color: '#34d399' }} />;
  if (status === 'in_progress') return <Loader2 size={12} className="animate-spin" style={{ color: '#818cf8' }} />;
  if (status === 'awaiting_approval') return <AlertCircle size={12} style={{ color: '#fbbf24' }} />;
  if (status === 'failed') return <XCircle size={12} style={{ color: '#f87171' }} />;
  return <Clock size={12} style={{ color: '#6b7280' }} />;
}

// ─── Single message bubble ────────────────────────────────────────────────────
function MessageBubble({ message }: { message: Message }) {
  if (message.role === 'step') {
    return (
      <div className="slide-up px-3 py-1">
        <AgentStepCard
          agentName={message.agent_name ?? 'agent'}
          step={(message.metadata?.step as string) ?? ''}
          detail={message.content}
        />
      </div>
    );
  }

  if (message.role === 'checkpoint') {
    const checkpointId = (message.metadata?.checkpoint_id as string) ?? '';
    return (
      <div className="px-3 py-1">
        <ApprovalCard taskId={message.task_id} checkpointId={checkpointId} summary={message.content} />
      </div>
    );
  }

  if (message.role === 'system') {
    return (
      <div className="my-1 flex items-center gap-2 px-4">
        <div className="h-px flex-1" style={{ background: 'rgba(255,255,255,0.06)' }} />
        <span className="text-[11px] text-gray-500">{message.content}</span>
        <div className="h-px flex-1" style={{ background: 'rgba(255,255,255,0.06)' }} />
      </div>
    );
  }

  if (message.role === 'user') {
    return (
      <div className="my-1 flex justify-end px-3">
        <div
          className="max-w-[80%] rounded-2xl rounded-br-sm px-4 py-2.5 text-sm text-white"
          style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', boxShadow: '0 2px 16px rgba(99,102,241,0.25)' }}
        >
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="my-1 flex items-start gap-2.5 px-3">
      <div
        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
        style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)' }}
      >
        {(message.agent_name ?? 'A').charAt(0).toUpperCase()}
      </div>
      <div className="flex max-w-[82%] flex-col gap-0.5">
        {message.agent_name && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">{message.agent_name}</span>
        )}
        <div
          className="rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm leading-relaxed text-gray-100"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}
        >
          {message.content}
        </div>
      </div>
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────
const EXAMPLES = [
  "Pull last week's pipeline metrics",
  'Draft a Q2 campaign brief',
  'Schedule a design review for Thursday',
  'Summarise the latest customer feedback',
];

function EmptyState({ onExample }: { onExample: (t: string) => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6">
      <div
        className="flex h-14 w-14 items-center justify-center rounded-2xl"
        style={{ background: 'linear-gradient(135deg, #6366f1, #a855f7)', boxShadow: '0 0 40px rgba(99,102,241,0.35)' }}
      >
        <Sparkles size={26} className="text-white" />
      </div>
      <div className="text-center">
        <h2 className="mb-1.5 text-lg font-semibold text-white">What can I help with?</h2>
        <p className="text-sm text-gray-500">Type anything — the agent will figure out the right tools and sequence.</p>
      </div>
      <div className="grid w-full grid-cols-1 gap-2">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            onClick={() => onExample(ex)}
            className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-left text-sm text-gray-400 transition-all hover:text-white"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <span
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs"
              style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8' }}
            >→</span>
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Chat thread (existing task) ─────────────────────────────────────────────
const EMPTY_MSGS: Message[] = [];

function ChatThread({ taskId }: { taskId: string }) {
  const allMessages = useTaskStore((s) => s.messages);
  const isThinking = useTaskStore((s) => s.isThinking);
  const activeTaskId = useTaskStore((s) => s.activeTaskId);
  const sendMessage = useTaskStore((s) => s.sendMessage);

  const messages = allMessages[taskId] ?? EMPTY_MSGS;
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isThinking]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    sendMessage(trimmed, taskId);
    setText('');
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-1 flex-col overflow-y-auto py-3">
        {messages.length === 0 ? (
          <EmptyState onExample={(t) => { setText(t); textareaRef.current?.focus(); }} />
        ) : (
          <>
            {messages.map((msg) => <MessageBubble key={msg.message_id} message={msg} />)}
            {isThinking && activeTaskId === taskId && <ThinkingIndicator />}
          </>
        )}
        <div ref={bottomRef} />
      </div>
      <InputBar text={text} onChange={setText} onSend={handleSend} onKeyDown={handleKeyDown} textareaRef={textareaRef} />
    </div>
  );
}

// ─── New thread (no task yet) ─────────────────────────────────────────────────
function NewThread({ onSend }: { onSend: (text: string) => void }) {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const t = text.trim();
    if (!t) return;
    onSend(t);
    setText('');
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex flex-1 flex-col overflow-y-auto py-3">
        <EmptyState onExample={(t) => { setText(t); textareaRef.current?.focus(); }} />
      </div>
      <InputBar text={text} onChange={setText} onSend={handleSend} onKeyDown={handleKeyDown} textareaRef={textareaRef} />
    </div>
  );
}

// ─── Shared input bar ─────────────────────────────────────────────────────────
function InputBar({
  text, onChange, onSend, onKeyDown, textareaRef,
}: {
  text: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onKeyDown: (e: KeyboardEvent) => void;
  textareaRef: React.RefObject<HTMLTextAreaElement>;
}) {
  return (
    <div className="shrink-0 p-3">
      <div
        className="flex items-end gap-2 rounded-2xl p-2 transition-all"
        style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: text ? '0 0 0 1px rgba(99,102,241,0.3)' : 'none',
        }}
      >
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Ask anything…"
          rows={1}
          className="flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-gray-100 outline-none placeholder:text-gray-600"
          style={{ maxHeight: '120px' }}
        />
        <button
          onClick={onSend}
          disabled={!text.trim()}
          className="mb-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all disabled:opacity-30"
          style={{
            background: text.trim() ? 'linear-gradient(135deg, #6366f1, #a855f7)' : 'rgba(255,255,255,0.06)',
            boxShadow: text.trim() ? '0 0 16px rgba(99,102,241,0.4)' : 'none',
          }}
        >
          <Send size={14} className="text-white" />
        </button>
      </div>
      <p className="mt-1.5 text-center text-[10px] text-gray-700">Enter to send · Shift+Enter for newline</p>
    </div>
  );
}

// ─── Root panel ───────────────────────────────────────────────────────────────
export default function ChatPanel() {
  const tasks = useTaskStore((s) => s.tasks);
  const activeTaskId = useTaskStore((s) => s.activeTaskId);
  const setActiveTask = useTaskStore((s) => s.setActiveTask);
  const sendMessage = useTaskStore((s) => s.sendMessage);

  const [openChatId, setOpenChatId] = useState<string | null>(activeTaskId);

  // When a new task is created via WS, auto-switch to it
  useEffect(() => {
    if (activeTaskId && openChatId !== activeTaskId) {
      setOpenChatId(activeTaskId);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTaskId]);

  const openTask = (id: string) => {
    setOpenChatId(id);
    setActiveTask(id);
  };

  const handleNewSend = (text: string) => {
    sendMessage(text);
    // task_created WS event will fire → activeTaskId updates → useEffect switches to it
  };

  return (
    <div className="flex h-full overflow-hidden">
      {/* ── Sidebar: list of chats ── */}
      <aside
        className="flex w-52 shrink-0 flex-col overflow-hidden"
        style={{ borderRight: '1px solid rgba(255,255,255,0.06)', background: 'rgba(6,7,20,0.5)' }}
      >
        <div
          className="flex h-11 items-center justify-between px-3"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
        >
          <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-600">Chats</span>
          <button
            onClick={() => setOpenChatId(null)}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-gray-500 transition-all hover:bg-white/[0.06] hover:text-indigo-400"
          >
            <Plus size={11} /> New
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-2 py-2">
          {/* New chat entry */}
          <button
            onClick={() => setOpenChatId(null)}
            className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-left transition-all"
            style={{
              background: openChatId === null ? 'rgba(99,102,241,0.12)' : 'transparent',
              border: openChatId === null ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent',
            }}
          >
            <div
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
              style={{ background: 'rgba(99,102,241,0.15)' }}
            >
              <Plus size={11} style={{ color: '#818cf8' }} />
            </div>
            <span className="text-xs font-medium" style={{ color: openChatId === null ? '#a5b4fc' : '#6b7280' }}>
              New chat
            </span>
          </button>

          {tasks.length > 0 && (
            <div className="my-1.5 px-1">
              <div className="h-px" style={{ background: 'rgba(255,255,255,0.05)' }} />
            </div>
          )}

          {tasks.map((task) => (
            <button
              key={task.task_id}
              onClick={() => openTask(task.task_id)}
              className="flex items-start gap-2 rounded-xl px-3 py-2.5 text-left transition-all"
              style={{
                background: openChatId === task.task_id ? 'rgba(99,102,241,0.12)' : 'transparent',
                border: openChatId === task.task_id ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent',
              }}
            >
              <div className="mt-0.5 shrink-0">
                <StatusIcon status={task.status} />
              </div>
              <span
                className="line-clamp-2 text-xs font-medium leading-snug"
                style={{ color: openChatId === task.task_id ? '#c7d2fe' : '#6b7280' }}
              >
                {task.title}
              </span>
            </button>
          ))}
        </div>
      </aside>

      {/* ── Chat area ── */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {openChatId === null
          ? <NewThread onSend={handleNewSend} />
          : <ChatThread key={openChatId} taskId={openChatId} />
        }
      </div>
    </div>
  );
}
