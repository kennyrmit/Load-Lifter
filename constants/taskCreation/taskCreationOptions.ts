import type {
  AppliesTo,
  Frequency,
} from "@/types/taskCreation/taskCreationTypes";

export const taskCreationFrequencyOptions: {
  label: string;
  value: Frequency;
}[] = [
  { label: "One-off", value: "one_off" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
  { label: "Quarterly", value: "quarterly" },
  { label: "Every 6 months", value: "every_6_months" },
  { label: "Annually", value: "annually" },
];

export const taskCreationAppliesToOptions: {
  label: string;
  value: AppliesTo;
}[] = [
  { label: "Adult", value: "adult" },
  { label: "Children", value: "children" },
  { label: "Household", value: "household" },
  { label: "Pet", value: "pet" },
  { label: "Car", value: "car" },
  { label: "Aging parent", value: "aging_parent" },
  { label: "Sports/hobbies", value: "sports_hobbies" },
];

export const taskCreationDefaults = {
  frequency: "one_off" as Frequency,
  appliesTo: "household" as AppliesTo,
};
