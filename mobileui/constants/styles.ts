import { StyleSheet } from 'react-native';
import { colors, spacing, typography, borderRadius } from './theme';

export const commonStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.light,
  },
  
  containerDark: {
    flex: 1,
    backgroundColor: colors.background.dark,
  },
  
  screenPadding: {
    padding: spacing.base,
  },
  
  card: {
    backgroundColor: colors.background.light,
    borderRadius: borderRadius.md,
    padding: spacing.base,
    marginBottom: spacing.base,
  },
  
  cardDark: {
    backgroundColor: colors.background.darkSecondary,
  },
  
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  textPrimary: {
    fontSize: typography.sizes.base,
    color: colors.text.light.primary,
  },
  
  textSecondary: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },
  
  heading1: {
    fontSize: typography.sizes['3xl'],
    fontWeight: 'bold',
    color: colors.text.light.primary,
    marginBottom: spacing.md,
  },
  
  heading2: {
    fontSize: typography.sizes['2xl'],
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.sm,
  },
  
  heading3: {
    fontSize: typography.sizes.xl,
    fontWeight: '600',
    color: colors.text.light.primary,
  },
});
