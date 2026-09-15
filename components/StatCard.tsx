import { StyleSheet, View, Text, type ViewStyle } from 'react-native';
import { useTheme } from '@/lib/theme-context';
import { radius, spacing, typography } from '@/lib/theme';
import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: string;
  sublabel?: string;
  icon?: ReactNode;
  gradientColors?: [string, string];
  color?: string;
  style?: ViewStyle;
}

export function StatCard({ label, value, sublabel, icon, color, style }: StatCardProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.bgCard, borderColor: colors.border }, style]}>
      {icon ? <View style={[styles.iconWrap, { backgroundColor: colors.bgGlassLight }]}>{icon}</View> : null}
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
      {sublabel ? <Text style={[styles.sublabel, { color: colors.textTertiary }]}>{sublabel}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.base,
    borderRadius: radius.lg,
    borderWidth: 1,
    flex: 1,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  label: {
    ...typography.small,
    marginBottom: spacing.xs,
  },
  value: {
    ...typography.numberSmall,
  },
  sublabel: {
    ...typography.micro,
    marginTop: spacing.xs,
  },
});
