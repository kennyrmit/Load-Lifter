export type DropdownOption = {
  label: string;
  value: string;
};

// children - pets - cars - partners - parents
export const numberOfOptions: Array<DropdownOption> = [
  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3", value: "3" },
  { label: "4+", value: "4" }, // maximum 4 for now
] as const;

export const ageBracketOptions: Array<DropdownOption> = [
  { label: "<21", value: "age_less_than_21" },
  { label: "21-30", value: "age_21_30" },
  { label: "31-45", value: "age_31_45" },
  { label: "46-60", value: "age_46_60" },
  { label: "60+", value: "age_60_plus" },
  { label: "Prefer not to say", value: "prefer_not_to_say" },
] as const;

export const partnerGenderOptions: Array<DropdownOption> = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Prefer not to say", value: "prefer_not_to_say" },
] as const;

export const trainingFrequencyOptions = [
  { label: "Once a week", value: "1" },
  { label: "Twice a week", value: "2" },
  { label: "3 times a week", value: "3" },
  { label: "4 times a week", value: "4" },
  { label: "5+ times a week", value: "5+" },
] as const;

export const trainingDayOptions = [
  { label: "Monday", value: "monday" },
  { label: "Tuesday", value: "tuesday" },
  { label: "Wednesday", value: "wednesday" },
  { label: "Thursday", value: "thursday" },
  { label: "Friday", value: "friday" },
  { label: "Saturday", value: "saturday" },
  { label: "Sunday", value: "sunday" },
  { label: "Monday & Wednesday", value: "monday_wednesday" },
  { label: "Tuesday & Thursday", value: "tuesday_thursday" },
  { label: "Monday & Thursday", value: "monday_thursday" },
  { label: "Tuesday & Friday", value: "tuesday_friday" },
  { label: "Various / changes each week", value: "varies" },
] as const;

export const gameTimeOptions = [
  { label: "Morning (before 12pm)", value: "morning" },
  { label: "Midday (12pm – 2pm)", value: "midday" },
  { label: "Afternoon (2pm – 5pm)", value: "afternoon" },
  { label: "Evening (5pm – 8pm)", value: "evening" },
  { label: "Night (after 8pm)", value: "night" },
  { label: "No game this week", value: "none" },
] as const;

