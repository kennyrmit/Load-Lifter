import { StyleSheet, Platform } from 'react-native';

export const colors = {
  background:    '#F5F5F0',
  white:         '#FFFFFF',
  planAhead:     '#56CC9D',
  textPrimary:   '#1A2A42',
  textSecondary: '#4A4A6A',
};

export const fonts = {
  body: Platform.select({ ios: 'System', android: 'Roboto', default: 'System' }),
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius  = { sm: 8, md: 16, lg: 20, full: 9999 };

export const st = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },

  // Header
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    fontFamily: fonts.body,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: fonts.body,
    textAlign: 'left',
    marginBottom: spacing.xl,
    lineHeight: 20,
  },

  // Category list
  list: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  pill: {
    flex: 1,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.planAhead,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    backgroundColor: 'transparent',
    justifyContent: 'center',
  },
  pillSelected: {
    backgroundColor: colors.planAhead,
  },
  pillText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.planAhead,
    fontFamily: fonts.body,
    textAlign: 'center',
  },
  pillTextSelected: {
    color: colors.white,
  },
  icon: {
    width: 40,
    textAlign: 'center',
  },

  // Footer
  note: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    fontFamily: fonts.body,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  btnContinue: {
    flex: 1,
    backgroundColor: colors.textPrimary,
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnContinueText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
    fontFamily: fonts.body,
  },
  btnSkip: {
    flex: 1,
    backgroundColor: '#C8C8C8',
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnSkipText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: fonts.body,
  },
});
