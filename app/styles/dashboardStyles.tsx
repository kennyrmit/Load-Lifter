import { Platform, StyleSheet } from "react-native";

export const colors = {
  background: "#F5F5F0",
  white: "#FFFFFF",
  doNow: "#F2C94C",
  planAhead: "#56CC9D",
  goodToKnow: "#A3C4F3",
  forLater: "#C9B7F5",
  textPrimary: "#1A2A42",
  textSecondary: "#4A4A6A",
  textOnCard: "#1A2A42",
  textMuted: "#8A8AAA",
  addButton: "#1A2A42",
  addButtonText: "#FFFFFF",
  tabBar: "#EFEFEB",
  tabBarBorder: "#DEDED8",
  tabActive: "#1A2A42",
  tabInactive: "#9A9AAA",
  overdue: "#D94F4F",
};

export const fonts = {
  heading: Platform.select({
    ios: "Georgia",
    android: "serif",
    default: "Georgia",
  }),
  body: Platform.select({
    ios: "System",
    android: "Roboto",
    default: "System",
  }),
  bodyMedium: Platform.select({
    ios: "System",
    android: "Roboto",
    default: "System",
  }),
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { sm: 8, md: 16, lg: 20, full: 9999 };

export const shadows = {
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  button: {
    shadowColor: "#1A2A42",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  modal: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 12,
  },
};

export const dashboardStyles = StyleSheet.create({
  // ── Container ──
  safeArea: { flex: 1, backgroundColor: colors.background },
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xxl },

  // ── Header ──
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  headerLeft: { flex: 1, paddingRight: spacing.sm },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingTop: 2,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    justifyContent: "center",
    alignItems: "center",
  },
  iconButtonActive: { backgroundColor: "rgba(26,42,66,0.10)" },

  greeting: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.textPrimary,
    fontFamily: fonts.heading,
    letterSpacing: -0.4,
    lineHeight: 32,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    fontFamily: fonts.body,
    marginTop: 2,
  },
  heroSection: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  overviewText: {
    fontSize: 13,
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontStyle: "italic",
    lineHeight: 18,
  },

  // Search
  inlineSearchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  inlineSearchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
    fontFamily: fonts.body,
  },
  searchHint: {
    fontSize: 12,
    color: colors.textSecondary,
    fontFamily: fonts.body,
    marginTop: spacing.sm,
    fontStyle: "italic",
  },

  sortBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: colors.textPrimary,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: spacing.sm,
  },
  sortBadgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.white,
    fontFamily: fonts.bodyMedium,
  },

  // ── Card grid ──
  cardGrid: {
    flex: 1,
    flexDirection: "column",
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  cardRow: { flex: 1, flexDirection: "row", gap: spacing.md },

  // Cards fill available height — tasks scroll inside
  card: {
    flex: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadows.card,
    overflow: "hidden",
  },
  cardInnerScroll: {
    flex: 1,
    marginTop: spacing.xs,
  },
  cardDoNow: { backgroundColor: colors.doNow },
  cardPlanAhead: { backgroundColor: colors.planAhead },
  cardGoodToKnow: { backgroundColor: colors.goodToKnow },
  cardForLater: { backgroundColor: colors.forLater },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xs,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.textOnCard,
    fontFamily: fonts.heading,
    lineHeight: 19,
  },
  cardDescription: {
    fontSize: 12,
    color: colors.textOnCard,
    fontFamily: fonts.body,
    lineHeight: 16,
    opacity: 0.8,
    fontStyle: "italic",
  },

  // ── Task chips ──
  taskChipList: { gap: 6 },
  showMoreBtn: {
    alignItems: 'center',
    paddingVertical: 8,
    marginTop: 2,
  },
  showMoreText: {
    fontSize: 12,
    fontFamily: fonts.body,
    color: 'rgba(0,0,0,0.45)',
    fontWeight: '600',
  },
  taskChip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.sm,
    paddingHorizontal: 9,
    paddingVertical: 7,
    gap: 5,
  },
  taskChipHighlighted: {
    borderWidth: 2,
    borderColor: colors.textPrimary,
    backgroundColor: "rgba(255,255,255,0.55)",
  },
  taskChipMiddle: { flex: 1 },
  taskChipText: {
    fontSize: 14,
    color: colors.textOnCard,
    fontFamily: fonts.body,
    fontWeight: "500",
    lineHeight: 16,
  },
  taskChipDate: {
    fontSize: 11,
    color: colors.textOnCard,
    opacity: 0.65,
    fontFamily: fonts.body,
    marginTop: 1,
  },
  taskChipDateOverdue: {
    fontSize: 11,
    color: colors.overdue,
    fontFamily: fonts.body,
    marginTop: 1,
  },

  // ── Add button ──
  addButtonWrapper: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  addButton: {
    backgroundColor: colors.addButton,
    borderRadius: radius.full,
    paddingVertical: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    ...shadows.button,
  },
  addButtonText: {
    color: colors.addButtonText,
    fontSize: 16,
    fontWeight: "700",
    fontFamily: fonts.bodyMedium,
    letterSpacing: 0.3,
  },

  // ── Tab bar ──
  tabBar: {
    flexDirection: "row",
    backgroundColor: colors.tabBar,
    borderTopWidth: 1,
    borderTopColor: colors.tabBarBorder,
    paddingTop: spacing.sm,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xs,
    gap: 3,
  },
  tabLabel: {
    fontSize: 11,
    fontFamily: fonts.body,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 14,
  },
  tabLabelActive: { color: colors.tabActive },
  tabLabelInactive: { color: colors.tabInactive },

  // ── Help placeholder ──
  helpPlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.md,
  },
  helpText: { fontSize: 16, color: colors.textMuted, fontFamily: fonts.body },

  // ── Modal shared ──
  // Overlay fills screen, sheet anchors to bottom with no gap
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.38)",
    justifyContent: "flex-end",
  },
  modalSheetWrapper: { width: "100%" },
  modalSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    // No bottom padding — sheet sits right at screen bottom edge
    paddingBottom: 0,
    maxHeight: "90%",
    ...shadows.modal,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#D0D0D8",
    alignSelf: "center",
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.textPrimary,
    fontFamily: fonts.heading,
    marginBottom: spacing.xs,
  },
  modalSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    fontFamily: fonts.body,
    marginBottom: spacing.lg,
  },
  modalFieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
    fontFamily: fonts.bodyMedium,
    marginBottom: spacing.xs,
  },
  modalOptional: { fontSize: 12, fontWeight: "400", color: colors.textMuted },
  modalQuadrantGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  modalQuadrantBtn: {
    width: "47%",
    paddingVertical: spacing.md + 4,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  modalQuadrantBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textOnCard,
    fontFamily: fonts.heading,
  },
  modalBackBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: spacing.md,
  },
  modalBackText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: fonts.body,
  },
  modalSelectedBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    marginBottom: spacing.md,
  },
  modalSelectedBadgeText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textOnCard,
    fontFamily: fonts.bodyMedium,
  },
  modalInput: {
    borderWidth: 1.5,
    borderColor: "#DDDDE8",
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    fontSize: 15,
    color: colors.textPrimary,
    fontFamily: fonts.body,
    backgroundColor: "#FAFAF8",
    marginBottom: spacing.md,
  },
  modalAddBtn: {
    backgroundColor: colors.addButton,
    borderRadius: radius.full,
    paddingVertical: spacing.md,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.button,
  },
  modalAddBtnDisabled: { opacity: 0.4 },
  modalAddBtnText: {
    color: colors.addButtonText,
    fontSize: 16,
    fontWeight: "700",
    fontFamily: fonts.bodyMedium,
  },

  // ── Calendar ──
  calWrap: {
    backgroundColor: "#FAFAF8",
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: "#DDDDE8",
    padding: spacing.sm,
    marginBottom: spacing.sm,
    // Cap width so calendar doesn't go huge on desktop
    maxWidth: 340,
    alignSelf: "stretch",
  },
  calHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
  },
  calMonthLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textPrimary,
    fontFamily: fonts.heading,
  },
  calDowRow: { flexDirection: "row", marginBottom: 4 },
  calDowText: {
    flex: 1,
    textAlign: "center",
    fontSize: 11,
    fontWeight: "600",
    color: colors.textMuted,
    fontFamily: fonts.bodyMedium,
  },
  calGrid: { flexDirection: "row", flexWrap: "wrap" },
  calCell: {
    width: `${100 / 7}%` as any,
    height: 36, // fixed height — no aspectRatio, works on desktop
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 1,
  },
  calCellSelected: {
    backgroundColor: colors.textPrimary,
    borderRadius: radius.full,
  },
  calCellToday: {
    borderWidth: 1.5,
    borderColor: colors.planAhead,
    borderRadius: radius.full,
  },
  calDayText: {
    fontSize: 13,
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontWeight: "500",
  },
  calDayTextSelected: { color: colors.white, fontWeight: "700" },
  calDayTextPast: { color: "#CCCCCC" },
  calDayTextToday: { color: colors.planAhead, fontWeight: "700" },

  // Time toggle
  timeToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    marginBottom: 4,
  },
  timeToggleText: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: fonts.body,
  },
  clearDateBtn: {
    alignSelf: "center",
    paddingVertical: 6,
    paddingHorizontal: 16,
    marginTop: 4,
  },
  clearDateText: {
    fontSize: 13,
    color: "#E05252",
    fontFamily: fonts.body,
    textDecorationLine: "underline",
  },

  // ── Drum time picker (native) ──
  drumWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FAFAF8",
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: "#DDDDE8",
    overflow: "hidden",
    marginBottom: spacing.sm,
  },
  drumColumn: { flex: 1, alignItems: "center", position: "relative" },
  drumHighlight: {
    position: "absolute",
    left: 0,
    right: 0,
    top: "50%",
    marginTop: -22,
    height: 44,
    backgroundColor: "rgba(26,42,66,0.07)",
    borderRadius: radius.sm,
    zIndex: 1,
  },
  drumItem: {
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  drumItemText: {
    fontSize: 22,
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontWeight: "400",
  },
  drumItemTextSelected: {
    color: colors.textPrimary,
    fontWeight: "700",
    fontSize: 24,
  },
  drumColon: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.textPrimary,
    fontFamily: fonts.body,
    paddingHorizontal: 4,
  },

  // ── Web time picker (simple inputs) ──
  webTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: "#FAFAF8",
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: "#DDDDE8",
  },
  webTimeInput: {
    width: 60,
    height: 48,
    borderWidth: 1.5,
    borderColor: "#DDDDE8",
    borderRadius: radius.md,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "700",
    color: colors.textPrimary,
    fontFamily: fonts.body,
    backgroundColor: colors.white,
  },
  webTimeLabel: {
    fontSize: 12,
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontWeight: "600",
  },

  // ── Filter modal ──
  filterOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.background,
  },
  filterOptionActive: { backgroundColor: colors.textPrimary },
  filterOptionText: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontWeight: "500",
  },
  filterOptionTextActive: { color: colors.white },
});

export default function DashboardStyles() {
  return null;
}
