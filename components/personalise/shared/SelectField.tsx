import { DropdownPicker } from "@/components/shared/DropdownPicker";
import type { DropdownOption } from "@/constants/personalise/shared/dropdownOption";
import type { StyleProp, ViewStyle } from "react-native";
import { QuestionColumn } from "./questionColumn";

type selectFieldProps<Tvalue extends string | number> = {
  question?: string;
  options: readonly DropdownOption[];
  selectedValue: Tvalue;
  onValueChange: (value: Tvalue) => void;
  placeholderLabel?: string;
  containerStyle?: StyleProp<ViewStyle>;
};

export function SelectField<Tvalue extends string | number>({
  question,
  options,
  selectedValue,
  onValueChange,
  placeholderLabel,
  containerStyle,
}: selectFieldProps<Tvalue>) {
  const field = (
    <DropdownPicker
      options={options}
      selectedValue={selectedValue as string | number}
      onValueChange={(v) => onValueChange(v as Tvalue)}
      placeholderLabel={placeholderLabel}
      style={containerStyle}
    />
  );

  if (!question) {
    return field;
  }

  return <QuestionColumn question={question}>{field}</QuestionColumn>;
}
