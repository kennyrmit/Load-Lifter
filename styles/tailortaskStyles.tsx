import { StyleSheet } from 'react-native';
import { palette } from '@/constants/palette';
import { fonts } from '@/constants/fonts';

const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
const radius  = { sm: 8, md: 16, lg: 20, full: 9999 };

export const st = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },

  // Header
  title: {
    fontSize: 28,
    fontFamily: fonts.bold,
    color: palette.primary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: fonts.semibold,
    color: palette.primary,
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
    borderColor: palette.success,
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    backgroundColor: 'transparent',
    justifyContent: 'center',
  },
  pillSelected: {
    backgroundColor: palette.success,
  },
  pillText: {
    fontSize: 15,
    fontFamily: fonts.semibold,
    color: palette.success,
    textAlign: 'center',
  },
  pillTextSelected: {
    color: palette.surface,
  },
  icon: {
    width: 40,
    textAlign: 'center',
  },

  // Footer
  note: {
    fontSize: 13,
    fontFamily: fonts.semibold,
    color: palette.primary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  btnContinue: {
    flex: 1,
    backgroundColor: palette.primary,
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnContinueText: {
    color: palette.surface,
    fontSize: 16,
    fontFamily: fonts.bold,
  },
  btnSkip: {
    flex: 1,
    backgroundColor: '#C8C8C8',
    borderRadius: radius.lg,
    paddingVertical: 16,
    alignItems: 'center',
  },
  btnSkipText: {
    color: palette.primary,
    fontSize: 16,
    fontFamily: fonts.semibold,
  },
});
