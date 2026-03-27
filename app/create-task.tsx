import { styles } from "@/styles/createTaskStyles";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";

// Temporary user data
const user = { name: "Sarah" };

export type TaskFrequency =
  | "weekly"
  | "monthly"
  | "quarterly"
  | "every_6_months"
  | "annually";

export type AppliesTo =
  | "adult"
  | "children"
  | "household"
  | "pet"
  | "car"
  | "aging_parent"
  | "sport_hobby";

export const frequencyOptions = [
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
  { label: "Quarterly", value: "quarterly" },
  { label: "Every 6 Months", value: "every_6_months" },
  { label: "Annually", value: "annually" },
];

export const appliesToOptions = [
  { label: "Adult", value: "adult" },
  { label: "Children", value: "children" },
  { label: "Household", value: "household" },
  { label: "Pet", value: "pet" },
  { label: "Car", value: "car" },
  { label: "Aging Parent", value: "aging_parent" },
  { label: "Sport Hobby", value: "sport_hobby" },
];

// Date formatting helper - converts Date object to "DD/MM/YY" format
const formatDueDate = (date: Date) => {
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear().toString().slice(-2);

  return `${day}/${month}/${year}`;
};

// Helper to get display label for selected option
const getOptionLabel = <T extends string>(
  value: T | "",
  options: { label: string; value: T }[],
) => options.find((option) => option.value === value)?.label ?? "";

// Reduced code duplication
// Reusable component for consistent layout of question & input
type FormRowProps = {
  label: string;
  children: ReactNode;
};

const FormRow = ({ label, children }: FormRowProps) => (
  <View style={styles.questionRow}>
    <View style={styles.questionLabelPill}>
      <Text style={styles.questionLabelText}>{label}</Text>
    </View>
    {children}
  </View>
);

// Main screen component
export default function CreateTaskScreen() {
  const [description, setDescription] = useState("");
  const [frequency, setFrequency] = useState<TaskFrequency | "">("");
  const [appliesTo, setAppliesTo] = useState<AppliesTo | "">("");
  const [dueDateValue, setDueDateValue] = useState<Date | null>(null);
  const [notes, setNotes] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [activePicker, setActivePicker] = useState<
    "frequency" | "appliesTo" | null
  >(null);
  const [formError, setFormError] = useState("");

  const dueDate = dueDateValue ? formatDueDate(dueDateValue) : "";

  const pickerConfig = {
    frequency: {
      options: frequencyOptions,
      value: frequency,
      setter: (v: string) => setFrequency(v as TaskFrequency),
    },
    appliesTo: {
      options: appliesToOptions,
      value: appliesTo,
      setter: (v: string) => setAppliesTo(v as AppliesTo),
    },
  };

  const openPicker = (picker: "frequency" | "appliesTo") => {
    if (picker === "frequency" && !frequency)
      setFrequency(frequencyOptions[0]!.value as TaskFrequency);
    if (picker === "appliesTo" && !appliesTo)
      setAppliesTo(appliesToOptions[0]!.value as AppliesTo);
    setActivePicker(picker);
  };

  const handleSave = () => {
    if (!description.trim() || !frequency || !appliesTo || !dueDate) {
      setFormError("Please fill in all fields before adding your task.");
      return;
    }
    setFormError("");
    Alert.alert("Task created", "Your task has been created successfully.", [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  const renderSelectionSheet = () => {
    if (!activePicker) return null;
    const { options, value, setter } = pickerConfig[activePicker];

    return (
      // Overlay with semi-transparent background and bottom-aligned card
      <View style={styles.bottomSheetOverlay}>
        <Pressable
          /* Backdrop to close picker when tapping outside */
          style={styles.bottomSheetBackdrop}
          onPress={() => setActivePicker(null)}
        />
        <View style={styles.bottomSheetCard}>
          <View style={styles.bottomSheetHeader}>
            <Pressable onPress={() => setActivePicker(null)}>
              <Text style={styles.bottomSheetAction}>Done</Text>
            </Pressable>
          </View>
          <Picker
            selectedValue={value || options[0]?.value}
            onValueChange={setter}
            style={styles.sheetPicker}
            itemStyle={styles.sheetPickerItem}
          >
            {options.map((o) => (
              <Picker.Item key={o.value} label={o.label} value={o.value} />
            ))}
          </Picker>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="never" // Prevents keyboard from blocking taps on inputs and buttons
        keyboardDismissMode="interactive"
        enableOnAndroid
      >
        <View style={styles.introSection}>
          <Text style={styles.pageGreeting}>Hi {user.name}</Text>
          <Text style={styles.pageSubtitle}>
            You don't have to carry it all.{"\n"}We'll remember for you.
          </Text>
          <Text style={styles.pageTitle}>Create New Task</Text>
        </View>

        <View style={styles.formStack}>
          <FormRow label="What do you need to remember?">
            <TextInput
              placeholder="E.g. Pay electricity bill"
              placeholderTextColor="#6B6B6B"
              style={[styles.responseInput, styles.multilineInput]}
              value={description}
              onChangeText={setDescription}
              multiline
            />
          </FormRow>

          <FormRow label="How often does this happen?">
            <Pressable
              style={styles.responseInput}
              onPress={() => openPicker("frequency")}
            >
              <Text
                style={
                  frequency
                    ? styles.responseValueText
                    : styles.responsePlaceholderText
                }
              >
                {frequency
                  ? getOptionLabel(frequency, frequencyOptions)
                  : "Select frequency"}
              </Text>
            </Pressable>
          </FormRow>

          <FormRow label="Who does this task apply to?">
            <Pressable
              style={styles.responseInput}
              onPress={() => openPicker("appliesTo")}
            >
              <Text
                style={
                  appliesTo
                    ? styles.responseValueText
                    : styles.responsePlaceholderText
                }
              >
                {appliesTo
                  ? getOptionLabel(appliesTo, appliesToOptions)
                  : "Select an option"}
              </Text>
            </Pressable>
          </FormRow>

          <FormRow label="When is it next due?">
            <Pressable
              style={styles.responseInput}
              onPress={() => setShowDatePicker(true)}
            >
              <TextInput
                pointerEvents="none"
                editable={false}
                style={styles.dateDisplay}
                placeholder="Select due date"
                placeholderTextColor="#6B6B6B"
                value={dueDate}
              />
            </Pressable>
          </FormRow>
        </View>

        <View style={styles.notesSection}>
          <Text style={styles.notesLabel}>Notes</Text>
          <TextInput
            placeholder="Anything else you want to remember about this task?"
            placeholderTextColor="#6B6B6B"
            style={[styles.responseInput, styles.notesInput]}
            multiline
            value={notes}
            onChangeText={setNotes}
          />
        </View>

        {/* Display form error message if validation fails on save */}
        {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

        {/* Save button */}
        <Pressable style={styles.primaryButton} onPress={handleSave}>
          <Text style={styles.primaryButtonText}>Add Task</Text>
        </Pressable>
      </KeyboardAwareScrollView>

      {/* Date picker modal for selecting due date */}
      {showDatePicker && (
        <View style={styles.bottomSheetOverlay}>
          <Pressable
            style={styles.bottomSheetBackdrop}
            onPress={() => setShowDatePicker(false)}
          />
          <View style={styles.bottomSheetCard}>
            <View style={styles.bottomSheetHeader}>
              <Pressable onPress={() => setShowDatePicker(false)}>
                <Text style={styles.bottomSheetAction}>Done</Text>
              </Pressable>
            </View>
            <DateTimePicker
              value={dueDateValue ?? new Date()}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(_, date) => {
                if (date) setDueDateValue(date);
              }}
              minimumDate={new Date()}
              style={styles.iosPicker}
            />
          </View>
        </View>
      )}

      {renderSelectionSheet()}
    </SafeAreaView>
  );
}
