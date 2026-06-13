import { supabase } from "@/lib/supabase";
import { getOrCreateSession } from "@/services/auth";
import type {
  Frequency,
  Quadrant,
  TaskFormData,
  UserTaskInsert,
} from "@/types/taskCreation/taskCreationTypes";

// Formats a Date as a YYYY-MM-DD date string using local date parts (not toISOString,
// which would shift to UTC and can land on the wrong day for the user's timezone).
function formatDateForDatabase(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Default quadrant for a user-created task, derived from how often it recurs:
// weekly tasks are "ongoing", annual tasks are "for_later", and everything in between
// (monthly/quarterly/6-monthly/one-off) defaults to "do_soon". Mirrors the library defaults.
function getQuadrantForFrequency(frequency: Frequency): Quadrant {
  switch (frequency) {
    case "weekly":
      return "ongoing";
    case "annually":
      return "for_later";
    case "monthly":
    case "quarterly":
    case "every_6_months":
    case "one_off":
    default:
      return "do_soon";
  }
}

function toUserTaskInsert(draft: TaskFormData, userId: string): UserTaskInsert {
  return {
    user_id: userId,
    library_task_id: null,
    title: draft.taskName.trim(),
    notes: draft.notes.trim() || null,
    category_name: null,
    quadrant: getQuadrantForFrequency(draft.frequency),
    frequency: draft.frequency,
    applies_to: draft.appliesTo,
    entity_type: null,
    entity_id: null,
    due_date: formatDateForDatabase(draft.dueDate),
    completed_at: null,
    is_dismissed: false,
  };
}

export async function saveUserTask(draft: TaskFormData) {
  const session = await getOrCreateSession(supabase);
  const nextTask = toUserTaskInsert(draft, session.user.id);

  const { error } = await supabase.from("user_tasks").insert(nextTask);

  if (error) {
    throw error;
  }
}
