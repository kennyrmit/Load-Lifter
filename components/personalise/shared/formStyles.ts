import { fonts } from "@/constants/fonts";
import { palette } from "@/constants/palette";
import { StyleSheet } from "react-native";

export const formStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
    paddingTop: 10,
    paddingHorizontal: 24,
  },
  content: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingTop: 30,
    paddingBottom: 32,
  },
  formBody: {
    gap: 26,
  },
  itemBlock: {
    gap: 26,
  },
  responseCard: {
    height: 50,
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: palette.responseCard,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  notesInput: {
    minHeight: 75,
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: palette.responseCard,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  pickerCard: {
    height: 50,
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: palette.responseCard,
    overflow: "hidden",
    paddingHorizontal: 8,
  },
  pickerItemText: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: palette.primary,
  },
  placeholderText: {
    color: palette.muted,
    lineHeight: 22,
    fontFamily: fonts.regular,
  },
});
