import { taskCreationCopy } from "@/constants/taskCreation/taskCreationCopy";
import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { Picker } from "@react-native-picker/picker";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

type TaskCreationPickerSheetProps<TValue extends string> = {
  visible: boolean;
  selectedValue: TValue;
  options: { label: string; value: TValue }[];
  onValueChange: (value: TValue) => void;
  onClose: () => void;
};

export function TaskCreationPickerSheet<TValue extends string>({
  visible,
  selectedValue,
  options,
  onValueChange,
  onClose,
}: TaskCreationPickerSheetProps<TValue>) {
  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable onPress={onClose} style={StyleSheet.absoluteFill} />
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Pressable onPress={onClose}>
              <Text style={styles.action}>{taskCreationCopy.done}</Text>
            </Pressable>
          </View>
          <Picker
            itemStyle={styles.pickerItem}
            selectedValue={selectedValue}
            style={styles.picker}
            onValueChange={(value) => onValueChange(value as TValue)}
          >
            {options.map((option) => (
              <Picker.Item
                key={option.value}
                label={option.label}
                value={option.value}
              />
            ))}
          </Picker>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: palette.overlay,
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: palette.surface,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 28,
  },
  header: {
    alignItems: "flex-end",
    marginBottom: 8,
  },
  action: {
    color: palette.primary,
    fontSize: 16,
    fontFamily: fonts.semibold,
  },
  picker: {
    width: "100%",
  },
  pickerItem: {
    color: palette.primary,
    fontFamily: fonts.medium,
  },
});
