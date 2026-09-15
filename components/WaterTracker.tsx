import { StyleSheet, View, Text, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Card } from './Card';
import { useTheme } from '@/lib/theme-context';
import { radius, spacing, typography } from '@/lib/theme';
import { Droplets, Plus, Minus } from 'lucide-react-native';

interface WaterTrackerProps {
  current: number;
  goal: number;
  onAdd: (amount: number) => void;
  onRemove?: () => void;
}

export function WaterTracker({ current, goal, onAdd, onRemove }: WaterTrackerProps) {
  const { colors } = useTheme();
  const progress = goal > 0 ? Math.min(current / goal, 1) : 0;
  const glasses = Math.round(current / 250);
  const pct = Math.round(progress * 100);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={[styles.iconWrap, { backgroundColor: colors.water + '18' }]}>
            <Droplets size={18} color={colors.water} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>Water</Text>
        </View>
        <Text style={[styles.count, { color: colors.textSecondary }]}>
          {Math.round(current)} / {goal} ml
        </Text>
      </View>

      <View style={[styles.track, { backgroundColor: colors.bgGlassLight }]} accessibilityRole="progressbar" accessibilityValue={{ now: pct, min: 0, max: 100 }}>
        <LinearGradient
          colors={colors.gradientWater as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${pct}%` }]}
        />
      </View>
      <Text style={[styles.pct, { color: colors.textTertiary }]}>{pct}% of daily goal</Text>

      <View style={styles.actions}>
        <Pressable
          onPress={() => onAdd(250)}
          style={({ pressed }) => [styles.btn, { backgroundColor: colors.bgGlassLight, opacity: pressed ? 0.7 : 1 }]}
          accessibilityLabel="Add 250 milliliters of water"
          accessibilityRole="button"
        >
          <Plus size={18} color={colors.water} />
          <Text style={[styles.btnLabel, { color: colors.water }]}>250 ml</Text>
        </Pressable>
        <Pressable
          onPress={() => onAdd(500)}
          style={({ pressed }) => [styles.btn, { backgroundColor: colors.bgGlassLight, opacity: pressed ? 0.7 : 1 }]}
          accessibilityLabel="Add 500 milliliters of water"
          accessibilityRole="button"
        >
          <Plus size={18} color={colors.water} />
          <Text style={[styles.btnLabel, { color: colors.water }]}>500 ml</Text>
        </Pressable>
        {onRemove ? (
          <Pressable
            onPress={onRemove}
            style={({ pressed }) => [styles.btn, { backgroundColor: colors.bgGlassLight, opacity: pressed ? 0.7 : 1 }]}
            accessibilityLabel="Undo last water entry"
            accessibilityRole="button"
          >
            <Minus size={18} color={colors.textSecondary} />
            <Text style={[styles.btnLabel, { color: colors.textSecondary }]}>Undo</Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={[styles.glasses, { color: colors.textTertiary }]}>{glasses} glasses today · stay hydrated 💧</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...typography.bodyMedium,
    fontWeight: '600',
  },
  count: {
    ...typography.small,
  },
  track: {
    height: 10,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  pct: {
    ...typography.micro,
    marginTop: 6,
    textAlign: 'right',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  btn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
  },
  btnLabel: {
    ...typography.small,
    fontWeight: '600',
  },
  glasses: {
    ...typography.micro,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
