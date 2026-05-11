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

export type Quadrant = "ongoing" | "do_soon" | "for_later" | "do_now";

export type UserTaskInsert = {
  user_id: string;
  library_task_id: string | null;
  title: string;
  notes: string | null;
  category_name: string | null;
  quadrant: Quadrant;
  frequency: Frequency;
  applies_to: AppliesTo;
  entity_type: string | null;
  entity_id: string | null;
  due_date: string;
  completed_at: string | null;
  is_dismissed: boolean;
};

export type TaskFormData = {
  taskName: string;
  frequency: Frequency;
  appliesTo: AppliesTo;
  dueDate: Date;
  notes: string;
};
