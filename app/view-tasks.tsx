// View Tasks screen: detailed task view with edit/save, snooze/dismiss, and supporting modals.
import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { taskCreationFrequencyOptions } from "@/constants/taskCreation/taskCreationOptions";
import { useTaskContext, type QuadrantId } from "@/context/TaskContext";
import DateTimePicker, { DateTimePickerAndroid, type DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { DropdownPicker } from "@/components/shared/DropdownPicker";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const QUADRANT_OPTIONS: { label: string; value: QuadrantId }[] = [
  { label: "Do Now",       value: "do-now" },
  { label: "Plan Ahead",   value: "plan-ahead" },
  { label: "Good to Know", value: "good-to-know" },
  { label: "For Later",    value: "for-later" },
];

export default function ViewTasks() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, completeTask, updateTask, dismissOccurrence, dismissTask } = useTaskContext();
  const task = tasks.find((t) => t.id === id);

  // Modal visibility flags: the edit sheet, the dismiss-confirmation sheet, and (iOS only) the date picker.
  const [isEditOpen,    setIsEditOpen]    = useState(false);
  const [isDismissOpen, setIsDismissOpen] = useState(false);
  const [showIOSPicker, setShowIOSPicker] = useState(false);
  // Draft copies of the task's fields. The Edit modal mutates these locally and only commits to
  // the real task (via updateTask) on Save, so cancelling discards the changes.
  const [editedLabel,     setEditedLabel]     = useState(task?.label ?? "");
  const [editedNotes,     setEditedNotes]     = useState(task?.notes ?? "");
  const [editedDueDate,   setEditedDueDate]   = useState<Date | null>(task?.dueDate ?? null);
  const [editedQuadrant,  setEditedQuadrant]  = useState<QuadrantId>(task?.quadrant ?? "good-to-know");
  const [editedFrequency, setEditedFrequency] = useState<string>(task?.frequency ?? "one_off");
  const scrollViewRef  = useRef<ScrollView>(null);
  const notesScrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fallbackDate = useMemo(() => new Date(), []);

  // Re-seed the draft fields whenever a different task is opened (id changes), so the edit form
  // always reflects the task currently being viewed.
  useEffect(() => {
    if (task) {
      setEditedLabel(task.label ?? "");
      setEditedNotes(task.notes ?? "");
      setEditedDueDate(task.dueDate ?? null);
      setEditedQuadrant(task.quadrant ?? "good-to-know");
      setEditedFrequency(task.frequency ?? "one_off");
    }
  }, [task?.id]);

  if (!task) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centred}>
          <Text style={styles.title}>Task not found.</Text>
          <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
            <Text style={{ color: '#5AB9A8', fontWeight: '600', fontSize: 15 }}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const formattedDue = task.dueDate
    ? task.dueDate.toLocaleDateString("en-AU", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "No due date";

  const formatEditedDue = editedDueDate
    ? editedDueDate.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" })
    : "No due date";

  // Cross-platform date picker: Android opens the native dialog imperatively, while iOS has no
  // imperative API so we toggle an inline picker rendered in the JSX (showIOSPicker). Both clamp
  // to today as the minimum so a task can't be given a past due date.
  const openDatePicker = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: editedDueDate ?? today,
        mode: "date",
        minimumDate: today,
        onChange: (event: DateTimePickerEvent, date?: Date) => {
          if (event.type !== "dismissed" && date) setEditedDueDate(date);
        },
      });
    } else {
      setShowIOSPicker(true);
    }
  };

  const shareTask = async () => {
    const message = [
      `Task: ${task.label}`,
      `Due: ${formattedDue}`,
      `Applies to: ${task.appliesTo ?? "—"}`,
      `Frequency: ${task.frequency ?? "—"}`,
      `Quadrant: ${task.quadrant}`,
      `Notes: ${task.notes ?? "—"}`,
    ].join("\n");

    try {
      await Share.share({ message });
    } catch {
      Alert.alert("Unable to share", "Something went wrong sharing this task.");
    }
  };

  const markDone = async () => {
    try {
      await completeTask(task.id);
      router.back();
    } catch (err) {
      console.error('markDone error:', err);
      Alert.alert("Unable to complete task", "Something went wrong. Please try again.");
    }
  };

  const handleSave = async () => {
    if (!editedLabel.trim()) return;
    try {
      await updateTask(task.id, {
        label:     editedLabel.trim(),
        notes:     editedNotes.trim() || null,
        dueDate:   editedDueDate,
        quadrant:  editedQuadrant,
        frequency: editedFrequency,
      });
      setIsEditOpen(false);
      setShowIOSPicker(false);
    } catch (err) {
      console.error('handleSave error:', err);
      Alert.alert("Unable to save", "Something went wrong saving your changes. Please try again.");
    }
  };

  const infoRows: { label: string; value: string }[] = [
    { label: "Due",        value: formattedDue },
    { label: "Applies to", value: task.appliesTo ?? "—" },
    { label: "Frequency",  value: task.frequency ?? "—" },
    { label: "Quadrant",   value: task.quadrant },
    { label: "Notes",      value: task.notes ?? "—" },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerBlock}>
          <Text style={styles.title}>{task.label}</Text>
        </View>

        <View style={styles.card}>
          {infoRows.map((row, index) => (
            <View
              key={row.label}
              style={[
                styles.infoRow,
                index < infoRows.length - 1 && styles.infoRowBorder,
              ]}
            >
              <Text style={styles.infoLabel}>{row.label}</Text>
              <Text style={styles.infoValue}>{row.value}</Text>
            </View>
          ))}
        </View>

        <View style={styles.actionsBlock}>
          <Text style={styles.sectionHeading}>Actions</Text>
          <View style={styles.actionsRow}>
            <Pressable
              style={({ pressed }) => [styles.actionButton, styles.actionDone, pressed && styles.pressed]}
              onPress={markDone}
            >
              <Text style={styles.actionButtonText}>✓  Mark done</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.actionButton, styles.actionShare, pressed && styles.pressed]}
              onPress={shareTask}
            >
              <Text style={styles.actionButtonText}>↑  Share</Text>
            </Pressable>
          </View>

          <Pressable
            style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
            onPress={() => setIsEditOpen(true)}
          >
            <Text style={styles.editButtonText}>Edit task</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.dismissButton, pressed && styles.pressed]}
            onPress={() => setIsDismissOpen(true)}
          >
            <Text style={styles.dismissButtonText}>Dismiss task</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        visible={isDismissOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsDismissOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Dismiss task</Text>

            {(() => {
              const noOccurrenceDismiss = task.frequency === 'as_needed_user_decides';
              const occurrenceDesc = noOccurrenceDismiss
                ? 'Not available for this task type. Use "Dismiss permanently" to remove it.'
                : 'Skips this instance. For recurring tasks, the next occurrence will still appear on schedule.';
              return (
                <Pressable
                  style={[styles.dismissOption, noOccurrenceDismiss && { opacity: 0.35 }]}
                  disabled={noOccurrenceDismiss}
                  onPress={async () => {
                    setIsDismissOpen(false);
                    try {
                      await dismissOccurrence(task.id);
                      router.back();
                    } catch (err) {
                      console.error('dismissOccurrence error:', err);
                      Alert.alert("Unable to dismiss", "Something went wrong. Please try again.");
                    }
                  }}
                >
                  <Text style={styles.dismissOptionLabel}>Dismiss this occurrence</Text>
                  <Text style={styles.dismissOptionDesc}>{occurrenceDesc}</Text>
                </Pressable>
              );
            })()}

            <Pressable
              style={({ pressed }) => [styles.dismissOption, pressed && styles.pressed]}
              onPress={async () => {
                setIsDismissOpen(false);
                try {
                  await dismissTask(task.id);
                  router.back();
                } catch (err) {
                  console.error('dismissTask error:', err);
                  Alert.alert("Unable to dismiss", "Something went wrong. Please try again.");
                }
              }}
            >
              <Text style={styles.dismissOptionLabel}>Dismiss permanently</Text>
              <Text style={styles.dismissOptionDesc}>Removes this task entirely.</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.backButton, { marginTop: 8 }, pressed && styles.pressed]}
              onPress={() => setIsDismissOpen(false)}
            >
              <Text style={styles.backButtonText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={isEditOpen}
        transparent
        animationType="slide"
        onRequestClose={() => { if (notesScrollTimer.current) clearTimeout(notesScrollTimer.current); setIsEditOpen(false); setShowIOSPicker(false); }}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Edit task</Text>
              <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">

                {/* Name */}
                <Text style={styles.fieldLabel}>Name</Text>
                <TextInput
                  style={styles.textInput}
                  value={editedLabel}
                  onChangeText={setEditedLabel}
                  placeholder="Task name"
                  placeholderTextColor={palette.muted}
                />

                {/* Due Date */}
                <Text style={styles.fieldLabel}>Due Date</Text>
                <Pressable style={styles.responseCard} onPress={openDatePicker}>
                  <Text style={[styles.responseText, !editedDueDate && { color: palette.muted }]}>
                    {formatEditedDue}
                  </Text>
                </Pressable>
                {editedDueDate && (
                  <TouchableOpacity onPress={() => setEditedDueDate(null)}>
                    <Text style={styles.clearText}>Clear date</Text>
                  </TouchableOpacity>
                )}

                {/* Quadrant */}
                <Text style={styles.fieldLabel}>Quadrant</Text>
                <DropdownPicker
                  options={QUADRANT_OPTIONS}
                  selectedValue={editedQuadrant}
                  onValueChange={(v) => setEditedQuadrant(v as QuadrantId)}
                />

                {/* Frequency */}
                <Text style={styles.fieldLabel}>Frequency</Text>
                <DropdownPicker
                  options={taskCreationFrequencyOptions}
                  selectedValue={editedFrequency}
                  onValueChange={(v) => setEditedFrequency(v as string)}
                />

                {/* Notes */}
                <Text style={styles.fieldLabel}>Notes</Text>
                <TextInput
                  style={[styles.textInput, styles.notesInput]}
                  value={editedNotes}
                  onChangeText={setEditedNotes}
                  placeholder="Notes"
                  placeholderTextColor={palette.muted}
                  multiline
                  onFocus={() => {
                    if (notesScrollTimer.current) clearTimeout(notesScrollTimer.current);
                    notesScrollTimer.current = setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
                  }}
                />

              </ScrollView>

              {/* Sticky footer — always visible */}
              <View style={styles.modalButtons}>
                <Pressable
                  style={({ pressed }) => [styles.actionButton, styles.actionDone, pressed && styles.pressed]}
                  onPress={handleSave}
                >
                  <Text style={styles.actionButtonText}>Save</Text>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [styles.actionButton, styles.actionShare, pressed && styles.pressed]}
                  onPress={() => { setIsEditOpen(false); setShowIOSPicker(false); }}
                >
                  <Text style={styles.actionButtonText}>Cancel</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>

        {Platform.OS === 'ios' && (
          <Modal visible={showIOSPicker} transparent animationType="slide">
            <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.3)' }}>
              <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 16, paddingTop: 12 }}>
                  <TouchableOpacity onPress={() => setShowIOSPicker(false)}>
                    <Text style={{ color: '#5AB9A8', fontSize: 16, fontWeight: '600' }}>Done</Text>
                  </TouchableOpacity>
                </View>
                <DateTimePicker
                  value={editedDueDate ?? fallbackDate}
                  mode="date"
                  display="spinner"
                  minimumDate={(() => { const t = new Date(); t.setHours(0,0,0,0); return t; })()}
                  onChange={(_event, date) => { if (date) setEditedDueDate(date); }}
                />
              </View>
            </View>
          </Modal>
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    padding: 24,
    gap: 24,
    paddingBottom: 40,
  },
  centred: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerBlock: {
    gap: 6,
  },
  title: {
    fontFamily: fonts.semibold,
    fontSize: 24,
    color: palette.primary,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
  },
  infoRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  infoLabel: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: palette.primary,
  },
  infoValue: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: palette.secondary,
    flexShrink: 1,
    textAlign: "right",
    marginLeft: 16,
  },
  sectionHeading: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: palette.primary,
    marginBottom: 4,
  },
  actionsBlock: {
    gap: 12,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
  actionDone: {
    backgroundColor: palette.success,
  },
  actionShare: {
    backgroundColor: palette.primary,
  },
  actionButtonText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: palette.surface,
  },
  editButton: {
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: palette.primary,
    backgroundColor: "transparent",
  },
  editButtonText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: palette.primary,
  },
  backButton: {
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: palette.responseCard,
  },
  backButtonText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: palette.secondary,
  },
  pressed: {
    opacity: 0.7,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: palette.overlay,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalContent: {
    width: "100%",
    maxHeight: "85%",
    backgroundColor: palette.surface,
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  modalTitle: {
    fontFamily: fonts.semibold,
    fontSize: 20,
    color: palette.primary,
    marginBottom: 12,
  },
  fieldLabel: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: palette.secondary,
    marginTop: 12,
    marginBottom: 6,
  },
  textInput: {
    borderRadius: 16,
    backgroundColor: palette.responseCard,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: palette.primary,
    fontSize: 16,
    fontFamily: fonts.regular,
  },
  notesInput: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  responseCard: {
    borderRadius: 16,
    backgroundColor: palette.responseCard,
    paddingHorizontal: 16,
    paddingVertical: 16,
    justifyContent: "center",
  },
  responseText: {
    color: palette.primary,
    fontSize: 16,
    fontFamily: fonts.regular,
  },
  clearText: {
    fontSize: 13,
    color: palette.muted,
    fontFamily: fonts.regular,
    textDecorationLine: "underline",
    marginTop: 6,
    marginLeft: 4,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
    marginBottom: 4,
  },
  dismissButton: {
    paddingVertical: 13,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#D94F4F",
    backgroundColor: "transparent",
  },
  dismissButtonText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: "#D94F4F",
  },
  dismissOption: {
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  dismissOptionLabel: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: palette.primary,
    marginBottom: 3,
  },
  dismissOptionDesc: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: palette.secondary,
    lineHeight: 18,
  },
});
