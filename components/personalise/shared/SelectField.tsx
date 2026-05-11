import { palette } from "@/constants/palette";
import type { DropdownOption } from "@/constants/personalise/shared/dropdownOption";
import { Picker } from "@react-native-picker/picker";
import { View } from "react-native";
import { formStyles } from "./formStyles";
import { QuestionColumn } from "./questionColumn";

type selectFieldProps<Tvalue extends string> = {
  question: string;
  options: readonly DropdownOption[];
  selectedValue: Tvalue;
  onValueChange: (value: Tvalue) => void;
  placeholderLabel?: string;
};

export function SelectField<Tvalue extends string>({
  question,
  options,
  selectedValue,
  onValueChange,
  placeholderLabel,
}: selectFieldProps<Tvalue>) {
  return (
    <QuestionColumn question={question}>
      <View style={formStyles.pickerCard}>
        <Picker
          dropdownIconColor={palette.primary}
          mode="dropdown"
          selectedValue={selectedValue}
          style={formStyles.picker}
          onValueChange={(value) => onValueChange(value as Tvalue)}
        >
          {placeholderLabel && (
            <Picker.Item
              color={palette.muted}
              label={placeholderLabel}
              value=""
            />
          )}
          {options.map((option) => (
            <Picker.Item
              key={option.value}
              color={palette.primary}
              label={option.label}
              value={option.value}
            />
          ))}
        </Picker>
      </View>
    </QuestionColumn>
  );
}
