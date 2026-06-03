import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { useTaskContext } from "@/context/TaskContext";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { formStyles } from "@/components/personalise/shared/formStyles";
import { Frequency, AppliesTo } from "@/styles/viewTasksStyles";

export default function ViewTasks() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, completeTask } = useTaskContext();
  const task = tasks.find((t) => t.id === id);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editedLabel, setEditedLabel] = useState(task?.label ?? "");
  const [editedNotes, setEditedNotes] = useState(task?.notes ?? "");

  if (!task) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centred}>
          <Text style={styles.title}>Task not found.</Text>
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

  const markDone = () => {
    completeTask(task.id);
    router.back();
  };

  const infoRows: { label: string; value: string }[] = [
    { label: "Due", value: formattedDue },
    { label: "Applies to", value: task.appliesTo ?? "—" },
    { label: "Frequency", value: task.frequency ?? "—" },
    { label: "Quadrant", value: task.quadrant },
    { label: "Notes", value: task.notes ?? "—" },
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
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Back</Text>
          </Pressable>
        </View>
      </ScrollView>

      <Modal
        visible={isEditOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsEditOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit task</Text>

            <Text style={styles.fieldLabel}>Name</Text>
            <TextInput
              style={formStyles.responseCard}
              value={editedLabel}
              onChangeText={setEditedLabel}
              placeholder="Task name"
              placeholderTextColor={palette.muted}
            />

            <Text style={styles.fieldLabel}>Notes</Text>
            <TextInput
              style={[formStyles.notesInput, { marginBottom: 8 }]}
              value={editedNotes}
              onChangeText={setEditedNotes}
              placeholder="Notes"
              placeholderTextColor={palette.muted}
              multiline
            />

            <View style={styles.modalButtons}>
              <Pressable
                style={({ pressed }) => [styles.actionButton, styles.actionDone, pressed && styles.pressed]}
                onPress={() => {
                  // TODO: wire up save to context/supabase
                  setIsEditOpen(false);
                }}
              >
                <Text style={styles.actionButtonText}>Save</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.actionButton, styles.actionShare, pressed && styles.pressed]}
                onPress={() => setIsEditOpen(false)}
              >
                <Text style={styles.actionButtonText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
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
  modalOverlay: {
    flex: 1,
    backgroundColor: palette.overlay,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalContent: {
    width: "100%",
    backgroundColor: palette.surface,
    borderRadius: 20,
    padding: 24,
    gap: 10,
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
    marginBottom: 6,
  },
  fieldLabel: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: palette.secondary,
    marginTop: 4,
  },
  modalButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
});