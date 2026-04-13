import { TaskCreationIntro } from "@/components/taskCreation/TaskCreationIntro";
import { TaskCreationQuestionRow } from "@/components/taskCreation/TaskCreationQuestionRow";
import { styles } from "@/components/taskCreation/TaskCreationScreen.styles";
import { taskCreationCopy } from "@/constants/taskCreation/taskCreationCopy";
import {
  taskCreationAppliesToOptions,
  taskCreationDefaults,
  taskCreationFrequencyOptions,
} from "@/constants/taskCreation/taskCreationOptions";
import { taskCreationPalette } from "@/constants/taskCreation/taskCreationPalette";
import { saveTask } from "@/storage/taskCreation/taskCreationStorage";
import type {
  AppliesTo,
  Frequency,
} from "@/types/taskCreation/taskCreationTypes";
import DateTimePicker from "@react-native-community/datetimepicker";
import { router } from "expo-router";
import type { ChangeEvent, CSSProperties } from "react";
import { useRef, useState } from "react";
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
import { TaskCreationPickerSheet } from "./TaskCreationPickerSheet";

export default function TaskCreationScreen() {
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

  /* web only: format the date for input */
  function formatInputDate(date: Date) {
    const localDate = clampDueDate(date);
    const year = localDate.getFullYear();
    const month = String(localDate.getMonth() + 1).padStart(2, "0");
    const day = String(localDate.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  /* web only: parse the input date */
  function parseInputDate(value: string) {
    const parsedDate = new Date(value);
    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
  }

  const [taskName, setTaskName] = useState("");
  // default to one_off
  const [frequency, setFrequency] = useState<Frequency>(
    taskCreationDefaults.Default_Frequency,
  );
  // default to household
  const [appliesTo, setAppliesTo] = useState<AppliesTo>(
    taskCreationDefaults.Default_Applies_To,
  );
  const [dueDate, setDueDate] = useState(() => getTodayStart());
  const [notes, setNotes] = useState("");
  const [activePicker, setActivePicker] = useState<
    "frequency" | "appliesTo" | null
  >(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [taskNameError, setTaskNameError] = useState("");
  const [saveError, setSaveError] = useState("");
  // refs for the scroll view and notes input
  const scrollViewRef = useRef<KeyboardAwareScrollView | null>(null);
  const notesInputRef = useRef<TextInput | null>(null);

  // check current user from local storage if on web
  let currentUser = null;
  if (Platform.OS === "web") {
    const currentUserStr = localStorage.getItem("currentUser");
    currentUser = currentUserStr ? JSON.parse(currentUserStr) : null;
  }
  // avoid errors on mobile by defaulting to Sarah
  const currentUserFirstName = currentUser?.firstName ?? "Sarah";
  const minimumDueDate = getTodayStart();

  /* Get the label for an option: frequency, applies to */
  function getOptionLabel<TValue extends string>(
    value: TValue,
    options: { label: string; value: TValue }[],
  ) {
    return options.find((option) => option.value === value)?.label ?? value;
  }

  /**
   * Handle opening the date picker:
   * - On iOS, open the date picker modal
   * - On web, do nothing
   */
  function handleOpenDatePicker() {
    setDueDate(clampDueDate(dueDate));
    setShowDatePicker(true);
  }

  /**
   * Handle confirming the date on iOS:
   * - Set the due date to the clamped date
   * - Close the date picker modal
   */
  function handleConfirmIosDate() {
    setDueDate(clampDueDate(dueDate));
    setShowDatePicker(false);
  }

  /* Reset the form to default values */
  function resetForm() {
    setTaskName("");
    setFrequency(taskCreationDefaults.Default_Frequency);
    setAppliesTo(taskCreationDefaults.Default_Applies_To);
    setDueDate(getTodayStart());
    setNotes("");
    setTaskNameError("");
    setSaveError("");
    setActivePicker(null);
    setShowDatePicker(false);
  }

  /**
   * Handle saving the task:
   * - On iOS, show a saved alert and reset the form
   * - On web, save the task and show a saved alert, awaiting task view screen to be connected
   */
  function handleSaveTask() {
    const normalizedTaskName = taskName.trim();
    if (!normalizedTaskName) {
      setTaskNameError(taskCreationCopy.requiredTaskName);
      return;
    }

    // show saved alert on iOS
    if (Platform.OS === "ios") {
      Alert.alert(taskCreationCopy.saved, undefined, [
        {
          text: "OK",
          onPress: resetForm,
        },
      ]);
      return;
    }

    // save task on web, awaiting task view screen to be connected
    if (Platform.OS === "web") {
      setTaskNameError("");
      setSaveError("");

      saveTask({
        taskName: normalizedTaskName,
        frequency,
        appliesTo,
        dueDate,
        notes,
      });

      // show saved alert on web
      window.alert("Task saved");
      resetForm();
      // router.replace("/task-view"); // awaiting task view screen to be connected
    }
  }

  /**
   * Handle changing the date:
   * - Return to today (start of the day) if no date is selected
   * - Clamp the date to the start of the day
   * - Set the due date to the clamped date
   */
  function handleDateChange(_event: unknown, selectedDate?: Date) {
    if (!selectedDate) {
      return;
    }

    setDueDate(clampDueDate(selectedDate));
  }

  /**
   * Handle changing the date on web:
   * - Parse the input date
   * - Return to today (start of the day) if no date is selected
   * - Set the due date to the parsed date
   */
  function handleWebDateChange(event: ChangeEvent<HTMLInputElement>) {
    const nextDate = parseInputDate(event.target.value);
    if (!nextDate) {
      return;
    }

    setDueDate(nextDate);
  }

  /**
   * Handle focusing the notes input:
   * - On iOS, scroll to the notes input
   * - On web, do nothing
   */
  function handleNotesFocus() {
    if (Platform.OS !== "ios") {
      return;
    }
    scrollViewRef.current?.scrollToFocusedInput(
      notesInputRef.current as any,
      75,
      0,
    );
  }

  /* web only: style the date input */
  const webDateInputStyle: CSSProperties = {
    minHeight: 75,
    width: "100%",
    border: "none",
    outline: "none",
    borderRadius: 14,
    backgroundColor: taskCreationPalette.responseCard,
    padding: "12px 18px",
    color: taskCreationPalette.primary,
    fontSize: 16,
    lineHeight: "22px",
    fontFamily: "inherit",
    boxSizing: "border-box",
  };

  return (
    /**
     * Viewport for the screen:
     * - On web, center the screen
     * - On mobile, do nothing
     */
    <View style={styles.screenViewport}>
      <SafeAreaView style={styles.screen}>
        <KeyboardAwareScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.formContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Intro section */}
          <TaskCreationIntro userName={currentUserFirstName} />

          {/* ------------------------ Task question section -------------------------------- */}

          {/* Task Name */}
          <TaskCreationQuestionRow
            error={taskNameError}
            question={taskCreationCopy.taskNamePrompt}
          >
            <TextInput
              multiline
              placeholder={taskCreationCopy.taskNamePlaceholder}
              placeholderTextColor={taskCreationPalette.muted}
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
            <Pressable
              onPress={() => setActivePicker("frequency")}
              style={styles.responseCard}
            >
              <Text style={styles.centeredResponseText}>
                {getOptionLabel(frequency, taskCreationFrequencyOptions)}
              </Text>
            </Pressable>
          </TaskCreationQuestionRow>

          {/* Applies To - default to household */}
          <TaskCreationQuestionRow question={taskCreationCopy.appliesToPrompt}>
            <Pressable
              onPress={() => setActivePicker("appliesTo")}
              style={styles.responseCard}
            >
              <Text style={styles.centeredResponseText}>
                {getOptionLabel(appliesTo, taskCreationAppliesToOptions)}
              </Text>
            </Pressable>
          </TaskCreationQuestionRow>

          {/* Due Date - default to today */}
          <TaskCreationQuestionRow question={taskCreationCopy.dueDatePrompt}>
            <View style={styles.dueDateGroup}>
              {/* Web only: show the date input */}
              {Platform.OS === "web" ? (
                <input
                  min={formatInputDate(minimumDueDate)}
                  style={webDateInputStyle}
                  type="date"
                  value={formatInputDate(dueDate)}
                  onChange={handleWebDateChange}
                />
              ) : (
                /* iOS only: show the date picker button */
                <Pressable
                  onPress={handleOpenDatePicker}
                  style={styles.responseCard}
                >
                  <Text style={styles.centeredResponseText}>
                    {dueDate.toLocaleDateString("en-AU")}
                  </Text>
                </Pressable>
              )}
            </View>
          </TaskCreationQuestionRow>

          {/* Notes - optional, default to empty string */}
          <View style={styles.notesSection}>
            <Text style={styles.notesLabel}>{taskCreationCopy.notesLabel}</Text>
            <TextInput
              ref={notesInputRef}
              multiline
              onChangeText={setNotes}
              onFocus={handleNotesFocus}
              placeholder={taskCreationCopy.notesPlaceholder}
              placeholderTextColor={taskCreationPalette.muted}
              style={styles.notesInput}
              value={notes}
            />
          </View>

          {saveError ? <Text style={styles.saveError}>{saveError}</Text> : null}

          {/* Save Button */}
          <Pressable onPress={handleSaveTask} style={styles.addTaskButton}>
            <Text style={styles.addTaskButtonText}>
              {taskCreationCopy.addTaskButton}
            </Text>
          </Pressable>
        </KeyboardAwareScrollView>

        {/* Frequency Picker */}
        <TaskCreationPickerSheet
          options={taskCreationFrequencyOptions}
          selectedValue={frequency}
          visible={activePicker === "frequency"}
          onClose={() => setActivePicker(null)}
          onValueChange={setFrequency}
        />

        {/* Applies To Picker */}
        <TaskCreationPickerSheet
          options={taskCreationAppliesToOptions}
          selectedValue={appliesTo}
          visible={activePicker === "appliesTo"}
          onClose={() => setActivePicker(null)}
          onValueChange={setAppliesTo}
        />

        {/* Date Picker display modal - iOS only */}
        {showDatePicker && (
          <Modal
            animationType="fade"
            onRequestClose={() => setShowDatePicker(false)}
            transparent
            visible={showDatePicker}
          >
            <View style={styles.modalOverlay}>
              <Pressable
                onPress={() => setShowDatePicker(false)}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.modalCard}>
                <View style={styles.modalHeader}>
                  <Pressable onPress={handleConfirmIosDate}>
                    <Text style={styles.modalAction}>
                      {taskCreationCopy.done}
                    </Text>
                  </Pressable>
                </View>
                <DateTimePicker
                  display="spinner"
                  minimumDate={minimumDueDate}
                  mode="date"
                  onChange={handleDateChange}
                  value={dueDate}
                />
              </View>
            </View>
          </Modal>
        )}
      </SafeAreaView>
    </View>
  );
}
