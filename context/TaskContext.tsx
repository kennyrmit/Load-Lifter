// TaskContext: single source of truth for a user's tasks. Loads tasks from Supabase and
// exposes the add/update/delete/complete/dismiss/undo actions used across the app. It also
// handles recurring-task regeneration — completing or dismissing a recurring task spawns the
// next occurrence — and translates between UI quadrant ids ('do-now') and DB values ('do_now').
import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { supabase } from '../lib/supabase';

export type QuadrantId = 'do-now' | 'plan-ahead' | 'good-to-know' | 'for-later';

const safeDate = (s: string | null | undefined): Date | null => {
  if (!s) return null;
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
};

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
  recurringChildId?: string;
};

function toLocalDateString(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// Frequencies that recur on a fixed date schedule (used to compute the next due date)...
const RECURRING_FREQUENCIES = new Set([
  'weekly', 'monthly', 'quarterly', 'every_6_months', 'annually',
]);

// ...vs frequencies that regenerate but have no fixed next date (as-needed, seasonal, etc.).
const REGENERATE_WITHOUT_DATE = new Set([
  'as_needed_user_decides',
  'seasonal_weather_based',
  'every_x_years',
  'triggered_by_event',
  'manual_reminder',
  'specific_date',
]);

const REGEN_ESCALATION_DAYS: Partial<Record<string, number>> = {
  weekly:                 1,
  monthly:                3,
  quarterly:              7,
  every_6_months:         14,
  annually:               30,
  every_x_years:          30,
  specific_date:          7,
};

// When a recurring task regenerates, decide which quadrant the next occurrence lands in.
// Only "do-now" tasks are reconsidered: if the next due date is still further away than the
// frequency's escalation threshold, it drops back to "plan-ahead"; otherwise it stays "do-now".
function resolveRegenQuadrant(
  quadrant: QuadrantId,
  frequency: string | null,
  nextDue: Date | null,
): QuadrantId {
  if (quadrant !== 'do-now' || !nextDue) return quadrant;
  const raw = frequency ? (REGEN_ESCALATION_DAYS[frequency] ?? 3) : 3;
  const threshold = raw === 0 ? 3 : raw;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(nextDue);
  due.setHours(0, 0, 0, 0);
  const daysUntil = Math.round((due.getTime() - today.getTime()) / 86400000);
  return daysUntil > threshold ? 'plan-ahead' : 'do-now';
}

function getNextDueDate(frequency: string | null, from: Date): Date | null {
  if (!frequency || !RECURRING_FREQUENCIES.has(frequency)) return null;
  const next = new Date(from);
  switch (frequency) {
    case 'weekly':         next.setDate(next.getDate() + 7);         break;
    case 'monthly':        next.setMonth(next.getMonth() + 1);       break;
    case 'quarterly':      next.setMonth(next.getMonth() + 3);       break;
    case 'every_6_months': next.setMonth(next.getMonth() + 6);       break;
    case 'annually':       next.setFullYear(next.getFullYear() + 1); break;
  }
  return next;
}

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
  addTask: (label: string, quadrant: QuadrantId, dueDate: Date | null) => Promise<void>;
  updateTask: (id: string, updates: TaskUpdates) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  dismissOccurrence: (id: string) => Promise<void>;
  dismissTask: (id: string) => Promise<void>;
  completeTask: (id: string) => Promise<void>;
  undoTask: (id: string) => Promise<void>;
  refreshTasks: () => Promise<void>;
  clearCompletedTasks: () => Promise<void>;
};

const TaskContext = createContext<TaskContextType | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks]                   = useState<Task[]>([]);
  const [completedTasks, setCompletedTasks] = useState<CompletedTask[]>([]);
  const [isLoading, setIsLoading]           = useState(true);

  const isRefreshing = useRef(false);

  // Reloads the user's tasks from Supabase into state: active tasks plus anything completed in
  // the last 7 days (for the "recently completed" list). Guards against overlapping refreshes.
  const refreshTasks = useCallback(async () => {
    if (isRefreshing.current) return;
    isRefreshing.current = true;
    setIsLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const { data, error } = await supabase
        .from('user_tasks')
        .select('id, title, quadrant, due_date, created_at, notes, frequency, applies_to, completed_at, recurring_child_id')
        .eq('user_id', user.id)
        .eq('is_dismissed', false)
        .or(`completed_at.is.null,completed_at.gte.${sevenDaysAgo.toISOString()}`);

      if (error) { console.error('Supabase fetch error:', JSON.stringify(error)); return; }

      const validRows = (data ?? []).filter(row => DB_QUADRANT_MAP[row.quadrant]);

      setTasks(validRows
        .filter(row => !row.completed_at)
        .map(row => ({
          id:          String(row.id),
          label:       row.title ?? '',
          quadrant:    DB_QUADRANT_MAP[row.quadrant],
          dueDate:     safeDate(row.due_date ? row.due_date + 'T00:00:00' : null),
          createdAt:   safeDate(row.created_at) ?? new Date(),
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
          label:       row.title ?? '',
          quadrant:    DB_QUADRANT_MAP[row.quadrant],
          dueDate:     safeDate(row.due_date ? row.due_date + 'T00:00:00' : null),
          createdAt:   safeDate(row.created_at) ?? new Date(),
          notes:            row.notes             ?? null,
          frequency:        row.frequency         ?? null,
          appliesTo:        row.applies_to        ?? null,
          completedAt:      safeDate(row.completed_at) ?? new Date(),
          recurringChildId: row.recurring_child_id ? String(row.recurring_child_id) : undefined,
        }))
      );
    } catch (err) {
      console.error('refreshTasks error:', err);
    } finally {
      setIsLoading(false);
      isRefreshing.current = false;
    }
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

  const addTask = async (label: string, quadrant: QuadrantId, dueDate: Date | null) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: newRow, error } = await supabase
        .from('user_tasks')
        .insert({
          user_id:         user.id,
          title:           label,
          quadrant:        UI_TO_DB_QUADRANT[quadrant],
          due_date:        dueDate ? toLocalDateString(dueDate) : null,
          is_dismissed:    false,
          library_task_id: null,
          category_name:   null,
          completed_at:    null,
        })
        .select('id, created_at')
        .single();

      if (error || !newRow) { console.error('addTask error:', error); return; }

      setTasks(prev => [...prev, {
        id:          String(newRow.id),
        label,
        quadrant,
        dueDate,
        createdAt:   safeDate(newRow.created_at) ?? new Date(),
        notes:       null,
        frequency:   null,
        appliesTo:   null,
        completedAt: null,
      }]);
    } catch (err) {
      console.error('addTask error:', err);
    }
  };

  const updateTask = async (id: string, updates: TaskUpdates) => {
    const dbUpdates: Record<string, any> = {};
    if (updates.label     !== undefined) dbUpdates.title     = updates.label;
    if (updates.notes     !== undefined) dbUpdates.notes     = updates.notes;
    if (updates.dueDate   !== undefined) dbUpdates.due_date  = updates.dueDate ? toLocalDateString(updates.dueDate) : null;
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

  // Dismiss a single occurrence: if the task recurs, spawn its next occurrence first (so the
  // user keeps the series), then remove the current one. Dismissing a one-off just deletes it.
  const dismissOccurrence = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const nextDue = getNextDueDate(task.frequency, new Date());
    const shouldRegenerate = nextDue || REGENERATE_WITHOUT_DATE.has(task.frequency ?? '');
    if (shouldRegenerate) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const regenQuadrant = resolveRegenQuadrant(task.quadrant, task.frequency, nextDue);
          const { data: newRow, error: insertError } = await supabase
            .from('user_tasks')
            .insert({
              user_id:         user.id,
              title:           task.label,
              notes:           task.notes,
              quadrant:        UI_TO_DB_QUADRANT[regenQuadrant],
              frequency:       task.frequency,
              applies_to:      task.appliesTo,
              due_date:        nextDue ? toLocalDateString(nextDue) : null,
              is_dismissed:    false,
              library_task_id: null,
              category_name:   null,
              completed_at:    null,
            })
            .select('id')
            .single();
          if (!insertError && newRow) {
            setTasks(prev => [...prev, {
              id:          String(newRow.id),
              label:       task.label,
              quadrant:    regenQuadrant,
              dueDate:     nextDue,
              createdAt:   new Date(),
              notes:       task.notes,
              frequency:   task.frequency,
              appliesTo:   task.appliesTo,
              completedAt: null,
            }]);
          }
        }
      } catch (err) {
        console.error('dismissOccurrence regen error:', err);
      }
    }

    await deleteTask(id);
  };

  const dismissTask = async (id: string) => {
    await deleteTask(id);
  };

  // Mark a task complete. If it recurs, spawn the next occurrence and link it back via
  // recurring_child_id so undo can also remove that spawned occurrence.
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

    let recurringChildId: string | undefined;
    const isAsNeeded = REGENERATE_WITHOUT_DATE.has(task.frequency ?? '');
    const nextDue = getNextDueDate(task.frequency, completedAt);
    if (nextDue || isAsNeeded) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const regenQuadrant = resolveRegenQuadrant(task.quadrant, task.frequency, nextDue);
          const { data: newRow, error: insertError } = await supabase
            .from('user_tasks')
            .insert({
              user_id:         user.id,
              title:           task.label,
              notes:           task.notes,
              quadrant:        UI_TO_DB_QUADRANT[regenQuadrant],
              frequency:       task.frequency,
              applies_to:      task.appliesTo,
              due_date:        nextDue ? toLocalDateString(nextDue) : null,
              is_dismissed:    false,
              library_task_id: null,
              category_name:   null,
              completed_at:    null,
            })
            .select('id')
            .single();
          if (!insertError && newRow) {
            recurringChildId = String(newRow.id);

            await supabase
              .from('user_tasks')
              .update({ recurring_child_id: newRow.id })
              .eq('id', id);

            setTasks(prev => [...prev, {
              id:          String(newRow.id),
              label:       task.label,
              quadrant:    regenQuadrant,
              dueDate:     nextDue,
              createdAt:   new Date(),
              notes:       task.notes,
              frequency:   task.frequency,
              appliesTo:   task.appliesTo,
              completedAt: null,
            }]);
          }
        }
      } catch (err) {
        console.error('completeTask regen error:', err);
      }
    }

    setCompletedTasks(prev => [
      { ...task, completedAt, recurringChildId },
      ...prev,
    ]);
  };

  // Reverse a completion: restore the task to active, and if completing it had spawned a next
  // occurrence (recurring_child_id) that hasn't itself been completed, remove that spawned one.
  const undoTask = async (id: string): Promise<void> => {
    try {
      const task = completedTasks.find(t => t.id === id);
      if (!task) return;

      if (task.recurringChildId) {
        const { data: childRow } = await supabase
          .from('user_tasks')
          .select('completed_at')
          .eq('id', task.recurringChildId)
          .single();

        if (childRow?.completed_at) return;

        await supabase.from('user_tasks').delete().eq('id', task.recurringChildId);
        setTasks(prev => prev.filter(t => t.id !== task.recurringChildId));
      }

      const { error } = await supabase
        .from('user_tasks')
        .update({ completed_at: null })
        .eq('id', id);
      if (error) { console.error('undoTask error:', error); return; }

      setCompletedTasks(prev => prev.filter(t => t.id !== id));
      const { completedAt: _c, recurringChildId: _r, ...restored } = task;
      setTasks(prev => [{ ...restored, completedAt: null }, ...prev]);
    } catch (err) {
      console.error('undoTask error:', err);
    }
  };

  const clearCompletedTasks = useCallback(async () => {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) throw new Error('Not authenticated');
    const { error } = await supabase
      .from('user_tasks')
      .delete()
      .eq('user_id', user.id)
      .not('completed_at', 'is', null);
    if (error) throw error;
    setCompletedTasks([]);
  }, []);

  return (
    <TaskContext.Provider value={{ tasks, completedTasks, isLoading, addTask, updateTask, deleteTask, dismissOccurrence, dismissTask, completeTask, undoTask, refreshTasks, clearCompletedTasks }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskContext must be used inside TaskProvider');
  return ctx;
}