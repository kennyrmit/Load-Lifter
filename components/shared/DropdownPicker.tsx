import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";

type Option = {
  label: string;
  value: string | number;
};

type Props = {
  options: readonly Option[];
  selectedValue: string | number;
  onValueChange: (value: string | number) => void;
  placeholderLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function DropdownPicker({
  options,
  selectedValue,
  onValueChange,
  placeholderLabel,
  style,
}: Props) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === selectedValue);
  const isPlaceholder = !selected;
  const displayLabel = selected?.label ?? placeholderLabel ?? "Select...";

  return (
    <>
      <Pressable
        accessibilityRole="button"
        style={[styles.trigger, style]}
        onPress={() => setOpen(true)}
      >
        <Text style={[styles.triggerText, isPlaceholder && styles.triggerPlaceholder]}>
          {displayLabel}
        </Text>
        <Ionicons color={palette.primary} name="chevron-down" size={16} />
      </Pressable>

      <Modal
        animationType="fade"
        transparent
        visible={open}
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.backdrop}>
          <Pressable
            style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.4)" }]}
            onPress={() => setOpen(false)}
          />
          <View style={styles.sheet}>
          <View style={styles.handle} />
          <ScrollView bounces={false}>
            {options.map((option) => {
              const isSelected = option.value === selectedValue;
              return (
                <TouchableOpacity
                  key={String(option.value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  style={[styles.option, isSelected && styles.optionSelected]}
                  onPress={() => {
                    onValueChange(option.value);
                    setOpen(false);
                  }}
                >
                  <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                    {option.label}
                  </Text>
                  {isSelected && (
                    <Ionicons color={palette.success} name="checkmark" size={18} />
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    backgroundColor: palette.responseCard,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  triggerText: {
    flex: 1,
    fontSize: 16,
    fontFamily: fonts.regular,
    color: palette.primary,
    marginRight: 8,
  },
  triggerPlaceholder: {
    color: palette.muted,
  },
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: palette.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 8,
    paddingBottom: 32,
    maxHeight: "60%",
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: palette.border,
    alignSelf: "center",
    marginBottom: 8,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  optionSelected: {
    backgroundColor: "#F0FAF7",
  },
  optionText: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: palette.primary,
  },
  optionTextSelected: {
    fontFamily: fonts.semibold,
    color: palette.success,
  },
});
