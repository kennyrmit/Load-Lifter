import { palette } from "@/constants/palette";
import type { DropdownOption } from "@/constants/personalise/shared/dropdownOption";
import { Picker } from "@react-native-picker/picker";
import type { StyleProp, ViewStyle } from "react-native";
import { View } from "react-native";
import { formStyles } from "./formStyles";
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
    <View style={[formStyles.pickerCard, containerStyle]}>
      <Picker
        dropdownIconColor={palette.primary}
        mode="dropdown"
        selectedValue={selectedValue}
        onValueChange={(value) => onValueChange(value as Tvalue)}
      >
        {placeholderLabel && (
          <Picker.Item
            color={palette.muted}
            style={formStyles.pickerItemText}
            label={placeholderLabel}
            value=""
          />
        )}
        {options.map((option) => (
          <Picker.Item
            color={palette.primary}
            style={formStyles.pickerItemText}
            key={option.value}
            label={option.label}
            value={option.value}
          />
        ))}
      </Picker>
    </View>
  );

  if (!question) {
    return field;
  }

  return <QuestionColumn question={question}>{field}</QuestionColumn>;
}
