import { StyleSheet, View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/lib/theme-context';
import { radius, spacing, typography } from '@/lib/theme';

interface MacroBarProps {
  label: string;
  current: number;
  target: number;
  unit?: string;
  gradientColors?: [string, string];
  color?: string;
}

export function MacroBar({ label, current, target, unit = 'g', gradientColors, color }: MacroBarProps) {
  const { colors } = useTheme();
  const progress = target > 0 ? Math.min(current / target, 1) : 0;
  const pct = Math.round(progress * 100);
  const over = current > target;

  const grad: [string, string] = gradientColors || (color ? [color, color] : (colors.gradientPrimary as [string, string]));

  return (
    <View style={styles.container} accessibilityLabel={`${label}: ${Math.round(current)} of ${Math.round(target)} ${unit}`}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
        <Text style={[styles.value, { color: over ? colors.warning : colors.textSecondary }]}>
          {Math.round(current)}
          {unit} / {Math.round(target)}
          {unit}
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.bgGlassLight }]}>
        <LinearGradient
          colors={over ? (colors.gradientWarning as [string, string]) : grad}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${pct}%` }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
  },
  value: {
    ...typography.small,
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
