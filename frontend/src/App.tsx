import { useEffect } from 'react';
import { useTaskStore } from './store/taskStore';
import Workspace from './components/Workspace';

export default function App() {
  useEffect(() => {
    useTaskStore.getState().connect();

    // Deep-link: ?task_id=xxx sets the active task on load
    const params = new URLSearchParams(window.location.search);
    const taskId = params.get('task_id');
    if (taskId) {
      useTaskStore.getState().setActiveTask(taskId);
    }

    return () => useTaskStore.getState().disconnect();
  }, []);

  return <Workspace />;
}
