import React, { createContext, useContext, useState, ReactNode } from 'react';

export type QuadrantId = 'do-now' | 'plan-ahead' | 'good-to-know' | 'for-later';

export type Task = {
  id: string;
  label: string;
  quadrant: QuadrantId;
  dueDate: Date | null;
  createdAt: Date;
};

export type CompletedTask = Task & {
  completedAt: Date;
};

type TaskContextType = {
  tasks: Task[];
  completedTasks: CompletedTask[];
  addTask: (label: string, quadrant: QuadrantId, dueDate: Date | null) => void;
  deleteTask: (id: string) => void;
  completeTask: (id: string) => void;
  undoTask: (id: string) => void;
};

const TaskContext = createContext<TaskContextType | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks]                   = useState<Task[]>([]);
  const [completedTasks, setCompletedTasks] = useState<CompletedTask[]>([]);

  const addTask = (label: string, quadrant: QuadrantId, dueDate: Date | null) => {
    setTasks(prev => [...prev, {
      id: Date.now().toString(), label, quadrant, dueDate, createdAt: new Date(),
    }]);
  };

  const deleteTask = (id: string) => setTasks(prev => prev.filter(t => t.id !== id));

  const completeTask = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    setTasks(prev => prev.filter(t => t.id !== id));
    setCompletedTasks(prev => [{ ...task, completedAt: new Date() }, ...prev]);
  };

  // Move a completed task back to the active tasks list
  const undoTask = (id: string) => {
    const task = completedTasks.find(t => t.id === id);
    if (!task) return;
    setCompletedTasks(prev => prev.filter(t => t.id !== id));
    // Restore as active task (strip completedAt)
    const { completedAt, ...restored } = task;
    setTasks(prev => [restored, ...prev]);
  };

  return (
    <TaskContext.Provider value={{ tasks, completedTasks, addTask, deleteTask, completeTask, undoTask }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskContext must be used inside TaskProvider');
  return ctx;
}