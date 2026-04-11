import { taskCreationPalette } from "@/constants/taskCreation/taskCreationPalette";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: taskCreationPalette.background,
  },
  formContent: {
    paddingHorizontal: 28,
    paddingTop: 16,
  },
});
