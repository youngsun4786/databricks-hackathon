import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import ChatView from './components/chat/ChatView';
import BoardView from './components/board/BoardView';
import { useTaskStore } from './store/taskStore';

export default function App() {
  const location = useLocation();

  useEffect(() => {
    useTaskStore.getState().connect();
    useTaskStore.getState().fetchTasks();
    return () => useTaskStore.getState().disconnect();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const taskId = params.get('task_id');
    if (taskId) {
      useTaskStore.getState().setActiveTask(taskId);
    }
  }, [location.search]);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/chat" replace />} />
        <Route path="chat" element={<ChatView />} />
        <Route path="board" element={<BoardView />} />
      </Route>
    </Routes>
  );
}
