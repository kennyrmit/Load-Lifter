import { TaskCreationIntro } from "@/components/taskCreation/TaskCreationIntro";
import { TaskCreationQuestionRow } from "@/components/taskCreation/TaskCreationQuestionRow";
import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { taskCreationCopy } from "@/constants/taskCreation/taskCreationCopy";
import {
  taskCreationAppliesToOptions,
  taskCreationDefaults,
  taskCreationFrequencyOptions,
} from "@/constants/taskCreation/taskCreationOptions";
import { supabase } from "@/lib/supabase";
import { useTaskContext } from "@/context/TaskContext";
import { saveUserTask } from "@/services/taskCreation/saveUserTask";
import type {
  AppliesTo,
  Frequency,
} from "@/types/taskCreation/taskCreationTypes";
import DateTimePicker, {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { router } from "expo-router";
import { useEffect, useState } from "react";

import { Ionicons } from "@expo/vector-icons";
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CreateTask() {
  const { refreshTasks } = useTaskContext();
  /* Get the start of the today */
  function getTodayStart() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  }

  /* check if the date is before today and return today if it is, otherwise return selected date */
  function clampDueDate(date: Date) {
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);

    const minimumDate = getTodayStart();
    return normalizedDate < minimumDate ? minimumDate : normalizedDate;
  }

  const [taskName, setTaskName] = useState("");
  // default to one_off
  const [frequency, setFrequency] = useState<Frequency>(
    taskCreationDefaults.frequency,
  );
  // default to household
  const [appliesTo, setAppliesTo] = useState<AppliesTo>(
    taskCreationDefaults.appliesTo,
  );
  const [dueDate, setDueDate] = useState(() => getTodayStart());
  const [notes, setNotes] = useState("");
  const [taskNameError, setTaskNameError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [showIOSPicker, setShowIOSPicker] = useState(false);
  const minimumDueDate = getTodayStart();

  const [firstName, setFirstName] = useState<string | null>(null);

  useEffect(() => {
    async function loadFirstName() {
      const { data: { session } } = await supabase.auth.getSession();
      setFirstName(session?.user?.user_metadata?.first_name?.trim() ?? "");
    }

    loadFirstName();
  }, []);

  function handleOpenDatePicker() {
    if (Platform.OS === 'android') {
      const nextDate = clampDueDate(dueDate);
      setDueDate(nextDate);
      DateTimePickerAndroid.open({
        value: nextDate,
        mode: "date",
        minimumDate: minimumDueDate,
        onChange: handleDateChange,
      });
    } else {
      setShowIOSPicker(true);
    }
  }

  /* Reset the form to default values */
  function resetForm() {
    setTaskName("");
    setFrequency(taskCreationDefaults.frequency);
    setAppliesTo(taskCreationDefaults.appliesTo);
    setDueDate(getTodayStart());
    setNotes("");
    setTaskNameError("");
  }

  async function handleSaveTask() {
    if (isSaving) {
      return;
    }

    const normalizedTaskName = taskName.trim();
    if (!normalizedTaskName) {
      setTaskNameError(taskCreationCopy.requiredTaskName);
      return;
    }

    setTaskNameError("");
    setIsSaving(true);

    try {
      await saveUserTask({
        taskName: normalizedTaskName,
        frequency,
        appliesTo,
        dueDate,
        notes,
      });
      await refreshTasks();
      resetForm();
      router.replace("/dashboard/dashboard");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : taskCreationCopy.saveFailed;
      Alert.alert("Unable to save", message);
    } finally {
      setIsSaving(false);
    }
  }

  function handleDateChange(event: DateTimePickerEvent, selectedDate?: Date) {
    if (event.type === "dismissed" || !selectedDate) {
      return;
    }

    setDueDate(clampDueDate(selectedDate));
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons color={palette.success} name="chevron-back" size={28} />
        </Pressable>
      </View>
      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.formContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro section */}
        {firstName !== null && <TaskCreationIntro userName={firstName || "there"} />}

        {/* ------------------------ Task question section -------------------------------- */}

        {/* Task Name */}
        <TaskCreationQuestionRow
          error={taskNameError}
          question={taskCreationCopy.taskNamePrompt}
        >
          <TextInput
            multiline
            placeholder={taskCreationCopy.taskNamePlaceholder}
            placeholderTextColor={palette.muted}
            style={styles.taskNameInput}
            value={taskName}
            onChangeText={(value) => {
              setTaskName(value);
              // clear error if task name is valid
              if (taskNameError && value.trim()) {
                setTaskNameError("");
              }
            }}
          />
        </TaskCreationQuestionRow>

        {/* Frequency - default to one_off */}
        <TaskCreationQuestionRow question={taskCreationCopy.frequencyPrompt}>
          <View style={styles.pickerCard}>
            <Picker
              dropdownIconColor={palette.primary}
              mode="dropdown"
              selectedValue={frequency}
              onValueChange={(value) => setFrequency(value as Frequency)}
            >
              {taskCreationFrequencyOptions.map((option) => (
                <Picker.Item
                  key={option.value}
                  color={palette.primary}
                  label={option.label}
                  value={option.value}
                />
              ))}
            </Picker>
          </View>
        </TaskCreationQuestionRow>

        {/* Applies To - default to household */}
        <TaskCreationQuestionRow question={taskCreationCopy.appliesToPrompt}>
          <View style={styles.pickerCard}>
            <Picker
              dropdownIconColor={palette.primary}
              mode="dropdown"
              selectedValue={appliesTo}
              onValueChange={(value) => setAppliesTo(value as AppliesTo)}
            >
              {taskCreationAppliesToOptions.map((option) => (
                <Picker.Item
                  key={option.value}
                  color={palette.primary}
                  label={option.label}
                  value={option.value}
                />
              ))}
            </Picker>
          </View>
        </TaskCreationQuestionRow>

        {/* Due Date - default to today */}
        <TaskCreationQuestionRow question={taskCreationCopy.dueDatePrompt}>
          <Pressable onPress={handleOpenDatePicker} style={styles.responseCard}>
            <Text style={styles.responseText}>
              {dueDate.toLocaleDateString("en-AU")}
            </Text>
          </Pressable>
        </TaskCreationQuestionRow>

        {/* Notes - optional, default to empty string */}
        <View style={styles.notesSection}>
          <Text style={styles.notesLabel}>{taskCreationCopy.notesLabel}</Text>
          <TextInput
            multiline
            onChangeText={setNotes}
            placeholder={taskCreationCopy.notesPlaceholder}
            placeholderTextColor={palette.muted}
            style={styles.notesInput}
            value={notes}
          />
        </View>
      </KeyboardAwareScrollView>

      {/* Save Button — pinned to bottom */}
      <View style={styles.footer}>
        <Pressable
          onPress={() => { void handleSaveTask(); }}
          style={styles.addTaskButton}
        >
          <Text style={styles.addTaskButtonText}>
            {taskCreationCopy.addTaskButton}
          </Text>
        </Pressable>
      </View>

      {Platform.OS === 'ios' && (
        <Modal visible={showIOSPicker} transparent animationType="slide">
          <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' }}>
            <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 16, paddingTop: 12 }}>
                <Pressable onPress={() => setShowIOSPicker(false)}>
                  <Text style={{ color: '#5AB9A8', fontSize: 16, fontFamily: fonts.semibold }}>Done</Text>
                </Pressable>
              </View>
              <DateTimePicker
                value={dueDate}
                mode="date"
                display="spinner"
                minimumDate={minimumDueDate}
                onChange={(_event, date) => { if (date) setDueDate(clampDueDate(date)); }}
              />
            </View>
          </View>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: palette.background,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 3,
  },
  screen: {
    flex: 1,
    width: "100%",
    backgroundColor: palette.background,
    alignSelf: "center",
  },
  formContent: {
    gap: 28,
    paddingTop: 14,
    paddingHorizontal: 20,
    paddingBottom: 80,
  },
  taskNameInput: {
    height: 75,
    borderRadius: 16,
    backgroundColor: palette.responseCard,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: palette.primary,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fonts.regular,
  },
  responseCard: {
    minHeight: 75,
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: palette.responseCard,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  pickerCard: {
    minHeight: 75,
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: palette.responseCard,
    overflow: "hidden",
    paddingHorizontal: 8,
  },
  responseText: {
    color: palette.primary,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fonts.regular,
  },
  notesSection: {
    gap: 8,
  },
  notesLabel: {
    color: palette.primary,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fonts.medium,
  },
  notesInput: {
    minHeight: 78,
    borderRadius: 16,
    backgroundColor: palette.responseCard,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: palette.primary,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fonts.regular,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: palette.border,
    backgroundColor: palette.background,
  },
  addTaskButton: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: palette.primary,
  },
  addTaskButtonText: {
    color: palette.surface,
    fontSize: 18,
    fontFamily: fonts.semibold,
  },
});
