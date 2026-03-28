import { StyleSheet, Platform } from 'react-native';

export const colors = {
  background: '#F5F5F0',
  surface: '#FFFFFF',

  // Card colors
  doNow: '#F5C842',        // yellow
  planAhead: '#4CAF82',    // green
  goodToKnow: '#5BA4CF',   // blue
  forLater: '#B39DDB',     // lavender

  // Text
  textPrimary: '#1A1A2E',
  textSecondary: '#4A4A6A',
  textOnCard: '#1A1A2E',
  textMuted: '#7A7A9A',

  // UI
  addButton: '#1A1A2E',
  addButtonText: '#FFFFFF',
  tabBar: '#EFEFEB',
  tabBarBorder: '#DEDED8',
  tabActive: '#1A1A2E',
  tabInactive: '#9A9AAA',

  // Badge colors
  badge1: '#F5C842',
  badge2: '#5BA4CF',

  white: '#FFFFFF',
};

export const fonts = {
  // Use system fonts since custom fonts need extra Expo setup
  heading: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }),
  headingBold: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }),
  body: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' }),
  bodyMedium: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' }),
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  full: 9999,
};

export const shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  button: {
    shadowColor: '#1A1A2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const dashboardStyles = StyleSheet.create({
  // ── Container ──────────────────────────────────────────────
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xxl,
  },

  // ── Header ─────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: fonts.bodyMedium,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ── Hero Text ──────────────────────────────────────────────
  heroSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: fonts.heading,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 18,
    color: colors.textSecondary,
    fontFamily: fonts.body,
    marginTop: spacing.xs,
    letterSpacing: -0.2,
  },
  overviewText: {
    fontSize: 13,
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontStyle: 'italic',
    marginTop: spacing.sm,
    lineHeight: 18,
  },

  // ── Card Grid ──────────────────────────────────────────────
  cardGrid: {
    flexDirection: 'column',
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  cardRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  card: {
    flex: 1,
    minHeight: 160,
    borderRadius: radius.lg,
    padding: spacing.md,
    justifyContent: 'flex-start',
    ...shadows.card,
  },
  cardDoNow: {
    backgroundColor: colors.doNow,
  },
  cardPlanAhead: {
    backgroundColor: colors.planAhead,
  },
  cardGoodToKnow: {
    backgroundColor: colors.goodToKnow,
  },
  cardForLater: {
    backgroundColor: colors.forLater,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textOnCard,
    fontFamily: fonts.heading,
    lineHeight: 22,
    marginBottom: spacing.xs,
  },
  cardDescription: {
    fontSize: 12,
    color: colors.textOnCard,
    fontFamily: fonts.body,
    lineHeight: 17,
    opacity: 0.85,
    fontStyle: 'italic',
  },

  // ── Add Task Button ────────────────────────────────────────
  addButtonWrapper: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
  },
  addButton: {
    backgroundColor: colors.addButton,
    borderRadius: radius.full,
    paddingVertical: spacing.md + 2,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.button,
  },
  addButtonText: {
    color: colors.addButtonText,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: fonts.bodyMedium,
    letterSpacing: 0.3,
  },

  // ── Bottom Tab Bar ─────────────────────────────────────────
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.tabBar,
    borderTopWidth: 1,
    borderTopColor: colors.tabBarBorder,
    paddingBottom: spacing.sm,
    paddingTop: spacing.sm,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs,
    gap: 3,
  },
  tabLabel: {
    fontSize: 11,
    fontFamily: fonts.body,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 14,
  },
  tabLabelActive: {
    color: colors.tabActive,
  },
  tabLabelInactive: {
    color: colors.tabInactive,
  },
});