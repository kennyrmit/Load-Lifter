import { taskCreationDefaults } from "@/constants/taskCreation/taskCreationOptions";
import type {
  TaskFormData,
  TaskRecord,
} from "@/types/taskCreation/taskCreationTypes";

export const taskCreationStorageKey = "taskCreation";

// Convert the form data to a task record
export function toTaskRecord(draft: TaskFormData): TaskRecord {
  const timestamp = new Date().toISOString();
  return {
    Task_ID: crypto.randomUUID(),
    Task_Name: draft.taskName.trim(),
    Default_Frequency: draft.frequency,
    Applies_To: draft.appliesTo,
    Default_Due_Date_Rule: draft.dueDate ? draft.dueDate.toISOString() : null,
    Notes_Default: draft.notes.trim() || null,
    Reminder_Type: taskCreationDefaults.Default_Reminder_Type,
    Created_At: timestamp,
  };
}

// Read the tasks from the storage
function readTasks() {
  const raw = localStorage.getItem(taskCreationStorageKey) ?? "[]";
  const tasks = JSON.parse(raw) as TaskRecord[];
  return tasks;
}

// Write the tasks to the storage
function writeTasks(tasks: TaskRecord[]) {
  const serialized = JSON.stringify(tasks);
  localStorage.setItem(taskCreationStorageKey, serialized);
}

// Save a task to the storage
export function saveTask(draft: TaskFormData) {
  const nextTask = toTaskRecord(draft);
  const tasks = readTasks();
  writeTasks([...tasks, nextTask]);
}

// Get all tasks from the storage
export function getTasks() {
  return readTasks();
}

// Clear all tasks from the storage
export function clearTasks() {
  localStorage.removeItem(taskCreationStorageKey);
}
