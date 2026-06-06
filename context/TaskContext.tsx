import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { supabase } from '../lib/supabase';

export type QuadrantId = 'do-now' | 'plan-ahead' | 'good-to-know' | 'for-later';

const DB_QUADRANT_MAP: Record<string, QuadrantId> = {
  do_now:    'do-now',
  do_soon:   'plan-ahead',
  ongoing:   'good-to-know',
  for_later: 'for-later',
};

const UI_TO_DB_QUADRANT: Record<QuadrantId, string> = {
  'do-now':       'do_now',
  'plan-ahead':   'do_soon',
  'good-to-know': 'ongoing',
  'for-later':    'for_later',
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

type TaskUpdates = {
  label?: string;
  notes?: string | null;
  dueDate?: Date | null;
  quadrant?: QuadrantId;
  frequency?: string | null;
};

type TaskContextType = {
  tasks: Task[];
  completedTasks: CompletedTask[];
  isLoading: boolean;
  addTask: (label: string, quadrant: QuadrantId, dueDate: Date | null) => void;
  updateTask: (id: string, updates: TaskUpdates) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  completeTask: (id: string) => Promise<void>;
  undoTask: (id: string) => Promise<void>;
  refreshTasks: () => Promise<void>;
};

const TaskContext = createContext<TaskContextType | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks]                   = useState<Task[]>([]);
  const [completedTasks, setCompletedTasks] = useState<CompletedTask[]>([]);
  const [isLoading, setIsLoading]           = useState(true);

  const refreshTasks = useCallback(async () => {
    setIsLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setIsLoading(false); return; }

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { data, error } = await supabase
      .from('user_tasks')
      .select('id, title, quadrant, due_date, created_at, notes, frequency, applies_to, completed_at')
      .eq('user_id', user.id)
      .eq('is_dismissed', false)
      .or(`completed_at.is.null,completed_at.gte.${sevenDaysAgo.toISOString()}`);

    if (error) { console.error('Supabase fetch error:', JSON.stringify(error)); setIsLoading(false); return; }

    const validRows = (data ?? []).filter(row => DB_QUADRANT_MAP[row.quadrant]);

    setTasks(validRows
      .filter(row => !row.completed_at)
      .map(row => ({
        id:          String(row.id),
        label:       row.title,
        quadrant:    DB_QUADRANT_MAP[row.quadrant],
        dueDate:     row.due_date   ? new Date(row.due_date)   : null,
        createdAt:   row.created_at ? new Date(row.created_at) : new Date(),
        notes:       row.notes      ?? null,
        frequency:   row.frequency  ?? null,
        appliesTo:   row.applies_to ?? null,
        completedAt: null,
      }))
    );

    setCompletedTasks(validRows
      .filter(row => row.completed_at)
      .map(row => ({
        id:          String(row.id),
        label:       row.title,
        quadrant:    DB_QUADRANT_MAP[row.quadrant],
        dueDate:     row.due_date   ? new Date(row.due_date)   : null,
        createdAt:   row.created_at ? new Date(row.created_at) : new Date(),
        notes:       row.notes      ?? null,
        frequency:   row.frequency  ?? null,
        appliesTo:   row.applies_to ?? null,
        completedAt: new Date(row.completed_at),
      }))
    );
    setIsLoading(false);
  }, []);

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

  const updateTask = async (id: string, updates: TaskUpdates) => {
    const dbUpdates: Record<string, any> = {};
    if (updates.label     !== undefined) dbUpdates.title     = updates.label;
    if (updates.notes     !== undefined) dbUpdates.notes     = updates.notes;
    if (updates.dueDate   !== undefined) dbUpdates.due_date  = updates.dueDate?.toISOString() ?? null;
    if (updates.quadrant  !== undefined) dbUpdates.quadrant  = UI_TO_DB_QUADRANT[updates.quadrant];
    if (updates.frequency !== undefined) dbUpdates.frequency = updates.frequency;

    const { error } = await supabase.from('user_tasks').update(dbUpdates).eq('id', id);
    if (error) { console.error('updateTask error:', error); return; }

    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTask = async (id: string) => {
    const { error } = await supabase
      .from('user_tasks')
      .delete()
      .eq('id', id);
    if (error) { console.error('deleteTask error:', error); return; }
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const completeTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const completedAt = new Date();
    const { error } = await supabase
      .from('user_tasks')
      .update({ completed_at: completedAt.toISOString() })
      .eq('id', id);
    if (error) { console.error('completeTask error:', error); return; }
    setTasks(prev => prev.filter(t => t.id !== id));
    setCompletedTasks(prev => [{ ...task, completedAt }, ...prev]);
  };

  // Move a completed task back to the active tasks list
  const undoTask = async (id: string) => {
    const task = completedTasks.find(t => t.id === id);
    if (!task) return;
    const { error } = await supabase
      .from('user_tasks')
      .update({ completed_at: null })
      .eq('id', id);
    if (error) { console.error('undoTask error:', error); return; }
    setCompletedTasks(prev => prev.filter(t => t.id !== id));
    // Restore as active task (strip completedAt)
    const { completedAt: _completedAt, ...restored } = task;
    setTasks(prev => [{ ...restored, completedAt: null }, ...prev]);
  };

  return (
    <TaskContext.Provider value={{ tasks, completedTasks, isLoading, addTask, updateTask, deleteTask, completeTask, undoTask, refreshTasks }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskContext must be used inside TaskProvider');
  return ctx;
}