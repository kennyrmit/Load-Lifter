import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  screenViewport: {
    flex: 1,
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
    paddingHorizontal: 18,
    paddingVertical: 12,
  },

  centeredResponseText: {
    color: palette.primary,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fonts.regular,
  },
  placeholderText: {
    color: palette.muted,
    fontSize: 16,
    lineHeight: 22,
    fontFamily: fonts.regular,
  },
  dueDateGroup: {
    gap: 10,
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
  saveError: {
    color: palette.error,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.regular,
    paddingHorizontal: 14,
  },
  addTaskButton: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: palette.success,
  },
  addTaskButtonText: {
    color: palette.surface,
    fontSize: 18,
    fontFamily: fonts.semibold,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: palette.overlay,
  },
  modalCard: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: palette.surface,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  modalAction: {
    color: palette.primary,
    fontSize: 16,
    fontFamily: fonts.semibold,
  },
});
