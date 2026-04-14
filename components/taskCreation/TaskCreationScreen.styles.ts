import { taskCreationFonts } from "@/constants/taskCreation/taskCreationFonts";
import { taskCreationPalette } from "@/constants/taskCreation/taskCreationPalette";
import { Platform, StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screenViewport: {
    flex: 1,
  },
  screen: {
    flex: 1,
    width: "100%",
    maxWidth: Platform.OS === "web" ? 430 : undefined,
    backgroundColor: taskCreationPalette.background,
    alignSelf: "center",
  },
  formContent: {
    gap: 28,
    paddingTop: 14,
    paddingHorizontal: 20,
  },
  taskNameInput: {
    height: 75,
    borderRadius: 16,
    backgroundColor: taskCreationPalette.responseCard,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: taskCreationPalette.primary,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: taskCreationFonts.regular,
  },
  responseCard: {
    minHeight: 75,
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: taskCreationPalette.responseCard,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },

  centeredResponseText: {
    color: taskCreationPalette.primary,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: taskCreationFonts.regular,
  },
  placeholderText: {
    color: taskCreationPalette.muted,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: taskCreationFonts.regular,
  },
  dueDateGroup: {
    gap: 10,
  },
  notesSection: {
    gap: 8,
  },
  notesLabel: {
    color: taskCreationPalette.primary,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: taskCreationFonts.medium,
  },
  notesInput: {
    minHeight: 78,
    borderRadius: 16,
    backgroundColor: taskCreationPalette.responseCard,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: taskCreationPalette.primary,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: taskCreationFonts.regular,
  },
  saveError: {
    color: taskCreationPalette.error,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: taskCreationFonts.regular,
    paddingHorizontal: 14,
  },
  addTaskButton: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: taskCreationPalette.success,
  },
  addTaskButtonText: {
    color: taskCreationPalette.surface,
    fontSize: 18,
    fontFamily: taskCreationFonts.semibold,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: taskCreationPalette.overlay,
  },
  modalCard: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: taskCreationPalette.surface,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  modalAction: {
    color: taskCreationPalette.primary,
    fontSize: 16,
    fontFamily: taskCreationFonts.semibold,
  },
});
