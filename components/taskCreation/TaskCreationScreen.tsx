import { TaskCreationIntro } from "@/components/taskCreation/TaskCreationIntro";
import { styles } from "@/components/taskCreation/TaskCreationScreen.styles";
import { taskCreationDefaults } from "@/constants/taskCreation/taskCreationOptions";
import type {
  AppliesTo,
  Frequency,
} from "@/types/taskCreation/taskCreationTypes";
import { useState } from "react";
import { Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TaskCreationScreen() {
  const [taskName, setTaskName] = useState("");
  // default to one_off
  const [frequency, setFrequency] = useState<Frequency>(
    taskCreationDefaults.Default_Frequency,
  );
  const [appliesTo, setAppliesTo] = useState<AppliesTo | null>(null);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [notes, setNotes] = useState("");
  const [activePicker, setActivePicker] = useState<
    "frequency" | "appliesTo" | null
  >(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [taskNameError, setTaskNameError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [showSavedState, setShowSavedState] = useState(false);

  // check current user from local storage if on web
  let currentUser = null;
  if (Platform.OS === "web") {
    const currentUserStr = localStorage.getItem("currentUser");
    currentUser = currentUserStr ? JSON.parse(currentUserStr) : null;
  }
  // avoid errors on mobile by defaulting to Sarah
  const currentUserFirstName = currentUser?.firstName ?? "Sarah";

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.formContent}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TaskCreationIntro userName={currentUserFirstName} />
      </ScrollView>
    </SafeAreaView>
  );
}
