export type DropdownOption = {
  label: string;
  value: string;
};

export const numberOfOptions: Array<DropdownOption> = [
  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3", value: "3" },
  { label: "4+", value: "4" }, // maximum 4 for now
] as const;
