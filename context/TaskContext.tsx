import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';

export type QuadrantId = 'do-now' | 'plan-ahead' | 'good-to-know' | 'for-later';

const DB_QUADRANT_MAP: Record<string, QuadrantId> = {
  do_now:    'do-now',
  do_soon:   'plan-ahead',
  ongoing:   'good-to-know',
  for_later: 'for-later',
};

export type Task = {
  id: string;
  label: string;
  quadrant: QuadrantId;
  dueDate: Date | null;
  createdAt: Date;
  notes: string | null;
  frequency: string | null;
  appliesTo: string | null;
  completedAt: Date | null;
};

export type CompletedTask = Task & {
  completedAt: Date;
};

type TaskContextType = {
  tasks: Task[];
  completedTasks: CompletedTask[];
  addTask: (label: string, quadrant: QuadrantId, dueDate: Date | null) => void;
  deleteTask: (id: string) => Promise<void>;
  completeTask: (id: string) => void;
  undoTask: (id: string) => void;
  refreshTasks: () => Promise<void>;
};

const TaskContext = createContext<TaskContextType | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks]                   = useState<Task[]>([]);
  const [completedTasks, setCompletedTasks] = useState<CompletedTask[]>([]);

  const refreshTasks = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('user_tasks')
      .select('id, title, quadrant, due_date, created_at, notes, frequency, applies_to, completed_at')
      .eq('user_id', user.id)
      .eq('is_dismissed', false);
    if (error) { console.error('Supabase fetch error:', JSON.stringify(error)); return; }
    if (!data || data.length === 0) { console.warn('user_tasks returned no rows'); return; }
    console.log('Fetched rows:', JSON.stringify(data));
    const loaded: Task[] = data
      .filter(row => DB_QUADRANT_MAP[row.quadrant])
      .map(row => ({
        id:          String(row.id),
        label:       row.title,
        quadrant:    DB_QUADRANT_MAP[row.quadrant],
        dueDate:     row.due_date     ? new Date(row.due_date)     : null,
        createdAt:   row.created_at   ? new Date(row.created_at)   : new Date(),
        notes:       row.notes        ?? null,
        frequency:   row.frequency    ?? null,
        appliesTo:   row.applies_to   ?? null,
        completedAt: row.completed_at ? new Date(row.completed_at) : null,
      }));
    setTasks(loaded);
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        refreshTasks();
      } else {
        setTasks([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const addTask = (label: string, quadrant: QuadrantId, dueDate: Date | null) => {
    setTasks(prev => [...prev, {
      id: Date.now().toString(), label, quadrant, dueDate, createdAt: new Date(),
      notes: null, frequency: null, appliesTo: null, completedAt: null,
    }]);
  };

  const deleteTask = async (id: string) => {
    const { error } = await supabase
      .from('user_tasks')
      .delete()
      .eq('id', id);
    if (error) { console.error('deleteTask error:', error); return; }
    setTasks(prev => prev.filter(t => t.id !== id));
  };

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
    const { completedAt: _completedAt, ...restored } = task;
    setTasks(prev => [{ ...restored, completedAt: null }, ...prev]);
  };

  return (
    <TaskContext.Provider value={{ tasks, completedTasks, addTask, deleteTask, completeTask, undoTask, refreshTasks }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskContext must be used inside TaskProvider');
  return ctx;
}