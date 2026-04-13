import type {
  AppliesTo,
  Frequency,
  ReminderType,
} from "@/types/taskCreation/taskCreationTypes";

export const taskCreationFrequencyOptions: Array<{
  label: string;
  value: Frequency;
}> = [
  { label: "One-off", value: "one_off" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
  { label: "Quarterly", value: "quarterly" },
  { label: "Every 6 months", value: "every_6_months" },
  { label: "Annually", value: "annually" },
];

export const taskCreationAppliesToOptions: Array<{
  label: string;
  value: AppliesTo;
}> = [
  { label: "Adult", value: "adult" },
  { label: "Children", value: "children" },
  { label: "Household", value: "household" },
  { label: "Pet", value: "pet" },
  { label: "Car", value: "car" },
  { label: "Aging parent", value: "aging_parent" },
  { label: "Sports/hobbies", value: "sports_hobbies" },
];

export const taskCreationDefaults = {
  Default_Frequency: "one_off" as Frequency,
  Default_Applies_To: "household" as AppliesTo,
  // Default_Due_Date_Rule: new Date(),
  Default_Reminder_Type: "none" as ReminderType,
};
