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
