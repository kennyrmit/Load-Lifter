import { StyleSheet } from "react-native";

const palette = {
  background: "#FAFAFA",
  primaryDark: "#1A2A42",
  teal: "#5AB9A8",
  neutralLight: "#EDEDED",
  neutralDark: "#4A4A44",
  muted: "#6B6B6B",
  errorRed: "#D32F2F",
};

const fonts = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingVertical: 32,
    paddingBottom: 48,
    gap: 32,
  },
  introSection: {
    gap: 12,
  },
  pageGreeting: {
    fontSize: 30,
    fontFamily: fonts.semibold,
    color: palette.primaryDark,
  },
  pageSubtitle: {
    fontSize: 20,
    lineHeight: 24,
    fontFamily: fonts.regular,
    color: palette.neutralDark,
    marginTop: 10,
  },
  pageTitle: {
    fontSize: 34,
    lineHeight: 40,
    marginTop: 20,
    marginBottom: 8,
    fontFamily: fonts.bold,
    textAlign: "center",
    color: palette.primaryDark,
  },
  formStack: {
    gap: 16,
  },
  questionRow: {
    flexDirection: "row",
    gap: 16,
    alignItems: "stretch",
  },
  questionLabelPill: {
    flexBasis: 150,
    maxWidth: 170,
    borderRadius: 20,
    backgroundColor: palette.primaryDark,
    paddingHorizontal: 16,
    paddingVertical: 16,
    justifyContent: "center",
  },
  questionLabelText: {
    fontSize: 15,
    lineHeight: 18,
    textAlign: "center",
    color: "#FFFFFF",
    fontFamily: fonts.medium,
  },
  responseInput: {
    flex: 1,
    backgroundColor: palette.neutralLight,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: fonts.regular,
    color: palette.primaryDark,
    justifyContent: "center",
  },
  multilineInput: {
    minHeight: 76,
    textAlignVertical: "top",
  },
  responseValueText: {
    fontSize: 16,
    fontFamily: fonts.medium,
    color: palette.primaryDark,
  },
  responsePlaceholderText: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: palette.muted,
  },
  dateDisplay: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: palette.primaryDark,
  },
  notesSection: {
    gap: 8,
  },
  notesLabel: {
    fontSize: 16,
    fontFamily: fonts.semibold,
    color: palette.primaryDark,
  },
  notesInput: {
    minHeight: 75,
    textAlignVertical: "top",
  },
  errorText: {
    color: palette.errorRed,
    fontFamily: fonts.regular,
    textAlign: "center",
  },
  bottomSheetOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(26, 42, 66, 0.35)",
    justifyContent: "flex-end",
  },
  bottomSheetBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  bottomSheetCard: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
  },
  bottomSheetHeader: {
    alignItems: "flex-end",
    marginBottom: 8,
  },
  bottomSheetAction: {
    fontSize: 16,
    fontFamily: fonts.semibold,
    color: palette.primaryDark,
  },
  iosPicker: {
    backgroundColor: "#FFFFFF",
  },
  sheetPicker: {
    width: "100%",
  },
  sheetPickerItem: {
    fontFamily: fonts.medium,
  },
  primaryButton: {
    backgroundColor: palette.teal,
    borderRadius: 28,
    paddingVertical: 18,
    alignItems: "center",
    width: "100%",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 3,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontFamily: fonts.semibold,
  },
});
