export type Frequency =
  | "one_off"
  | "weekly"
  | "monthly"
  | "quarterly"
  | "every_6_months"
  | "annually";

export type AppliesTo =
  | "adult"
  | "children"
  | "household"
  | "pet"
  | "car"
  | "aging_parent"
  | "sports_hobbies";

export type ReminderType = "none" | "in_app" | "push_notification";

// export type Quadrant = "ongoing" | "do_soon" | "for_later" | "do_now";

// Record for a task (stored in the storage)
export type TaskRecord = {
  Task_ID: string;
  Task_Name: string;
  // Category_ID: string;
  // Category_Name: string;
  Applies_To: AppliesTo;
  Default_Frequency: Frequency;
  Default_Due_Date_Rule: string | null;
  Reminder_Type: ReminderType;
  Notes_Default: string | null;
  // Visibility_Rule;
  // Quadrant_Default;
  Created_At: string;
};

// Form data for a task (input from the user)
export type TaskFormData = {
  taskName: string;
  frequency: Frequency;
  appliesTo: AppliesTo;
  dueDate: Date | null;
  notes: string;
};
