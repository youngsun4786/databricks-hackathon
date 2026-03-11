import { CheckCircle, XCircle, Sparkles } from 'lucide-react';
import { useTaskStore } from '../../store/taskStore';

interface Props {
  taskId: string;
  checkpointId: string;
  summary: string;
}

export default function ApprovalCard({ taskId, checkpointId, summary }: Props) {
  const approveCheckpoint = useTaskStore((s) => s.approveCheckpoint);
  const rejectCheckpoint = useTaskStore((s) => s.rejectCheckpoint);

  return (
    <div
      className="overflow-hidden rounded-2xl"
      style={{
        background: 'linear-gradient(135deg, rgba(234,179,8,0.06), rgba(234,179,8,0.03))',
        border: '1px solid rgba(234,179,8,0.2)',
      }}
    >
      {/* Header stripe */}
      <div
        className="flex items-center gap-2 px-4 py-2.5"
        style={{ background: 'rgba(234,179,8,0.08)', borderBottom: '1px solid rgba(234,179,8,0.15)' }}
      >
        <Sparkles size={13} className="text-yellow-400" />
        <span className="text-xs font-semibold uppercase tracking-widest text-yellow-400">Review required</span>
      </div>

      {/* Body */}
      <div className="px-4 py-3">
        <p className="mb-3 text-sm leading-relaxed text-gray-300">{summary}</p>
        <div className="flex gap-2">
          <button
            onClick={() => approveCheckpoint(taskId, checkpointId)}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-all hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #059669, #10b981)', boxShadow: '0 2px 12px rgba(16,185,129,0.3)' }}
          >
            <CheckCircle size={14} />
            Approve
          </button>
          <button
            onClick={() => rejectCheckpoint(taskId, checkpointId)}
            className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-all hover:opacity-90"
            style={{ background: 'linear-gradient(135deg, #be123c, #ef4444)', boxShadow: '0 2px 12px rgba(239,68,68,0.3)' }}
          >
            <XCircle size={14} />
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}
