import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { MessageSquare, LayoutDashboard, Bot, Plus } from 'lucide-react';
import { useTaskStore } from '../store/taskStore';
import StatusBadge from './shared/StatusBadge';
import Modal from './shared/Modal';

export default function Layout() {
  const tasks = useTaskStore((s) => s.tasks);
  const activeTaskId = useTaskStore((s) => s.activeTaskId);
  const setActiveTask = useTaskStore((s) => s.setActiveTask);
  const createTask = useTaskStore((s) => s.createTask);
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    setIsSubmitting(true);
    try {
      await createTask(title, description);
      setIsModalOpen(false);
      setTitle('');
      setDescription('');
      navigate('/chat');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100">
      {/* Sidebar */}
      <aside className="flex w-64 flex-col border-r border-gray-800 bg-gray-900">
        {/* Brand */}
        <div className="flex items-center gap-2 border-b border-gray-800 px-4 py-4">
          <Bot size={24} className="text-blue-500" />
          <span className="text-lg font-bold tracking-tight">Workbench</span>
        </div>

        {/* Task list */}
        <div className="flex-1 overflow-y-auto px-2 py-2">
          {tasks.map((task) => (
            <button
              key={task.task_id}
              onClick={() => setActiveTask(task.task_id)}
              className={`mb-1 w-full rounded-lg px-3 py-2 text-left transition-colors ${
                activeTaskId === task.task_id
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
              }`}
            >
              <p className="truncate text-sm font-medium">{task.title}</p>
              <div className="mt-1">
                <StatusBadge status={task.status} />
              </div>
            </button>
          ))}
        </div>

        {/* New Task button */}
        <div className="border-t border-gray-800 p-3">
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500"
          >
            <Plus size={16} />
            New Task
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex flex-1 flex-col">
        {/* Top nav */}
        <nav className="flex items-center gap-1 border-b border-gray-800 px-4 py-2">
          <NavLink
            to="/chat"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-gray-200'
              }`
            }
          >
            <MessageSquare size={16} />
            Chat
          </NavLink>
          <NavLink
            to="/board"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-gray-200'
              }`
            }
          >
            <LayoutDashboard size={16} />
            Board
          </NavLink>
        </nav>

        {/* Content */}
        <main className="flex-1 overflow-hidden">
          <Outlet />
        </main>
      </div>

      {/* Create Task Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Task"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
              Task Title
            </label>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Q1 Revenue Analysis"
              className="rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-sm text-gray-100 outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
              Task Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What needs to be done?"
              rows={4}
              className="rounded-lg bg-gray-800 border border-gray-700 px-3 py-2 text-sm text-gray-100 outline-none focus:border-blue-500 resize-none"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting || !title.trim() || !description.trim()}
            className="mt-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-50"
          >
            {isSubmitting ? 'Creating...' : 'Start Task'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
