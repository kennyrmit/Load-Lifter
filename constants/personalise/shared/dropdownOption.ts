export type DropdownOption = {
  label: string;
  value: string | number;
};

// children - pets - cars - partners - parents
export const numberOfOptions: Array<DropdownOption> = [
  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3", value: "3" },
  { label: "4+", value: "4" }, // maximum 4 for now
] as const;

// cars renewal month dropdown options
export const monthDropdownOptions: Array<DropdownOption> = [
  { label: "January", value: 1 },
  { label: "February", value: 2 },
  { label: "March", value: 3 },
  { label: "April", value: 4 },
  { label: "May", value: 5 },
  { label: "June", value: 6 },
  { label: "July", value: 7 },
  { label: "August", value: 8 },
  { label: "September", value: 9 },
  { label: "October", value: 10 },
  { label: "November", value: 11 },
  { label: "December", value: 12 },
] as const;

export const petTypeOptions: Array<DropdownOption> = [
  { label: "Dog", value: "dog" },
  { label: "Cat", value: "cat" },
  { label: "Other", value: "other" },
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

export const sportsActivityOptions: Array<DropdownOption> = [
  { label: "Cricket", value: "cricket" },
  { label: "Swimming", value: "swimming" },
  { label: "Dance", value: "dance" },
  { label: "Martial arts", value: "martial_arts" },
  { label: "Gymnastics", value: "gymnastics" },
  { label: "Music lessons", value: "music_lessons" },
  { label: "Art", value: "art" },
  { label: "Football", value: "football" },
  { label: "Other", value: "other" },
] as const;
