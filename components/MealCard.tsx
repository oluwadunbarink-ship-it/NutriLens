import { StyleSheet, View, Text, Pressable } from 'react-native';
import { Card } from './Card';
import { useTheme } from '@/lib/theme-context';
import { radius, spacing, typography } from '@/lib/theme';
import type { Meal } from '@/lib/types';
import { Trash2, Camera } from 'lucide-react-native';

interface MealCardProps {
  meal: Meal;
  onDelete?: () => void;
  onPress?: () => void;
}

export function MealCard({ meal, onDelete, onPress }: MealCardProps) {
  const { colors } = useTheme();
  const time = new Date(meal.logged_at).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const foodNames = meal.foods?.map((f) => f.name).join(', ') || 'Meal';

  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityLabel={`Meal: ${foodNames}`}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={[styles.thumb, { backgroundColor: colors.bgGlassLight }]}>
            {meal.image_url ? <Text style={{ fontSize: 22 }}>🍽️</Text> : <Camera size={18} color={colors.textSecondary} />}
          </View>
          <View style={styles.info}>
            <View style={styles.topRow}>
              <Text style={[styles.foodName, { color: colors.text }]} numberOfLines={1}>
                {foodNames}
              </Text>
              {onDelete ? (
                <Pressable
                  onPress={onDelete}
                  style={styles.deleteBtn}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Delete meal"
                >
                  <Trash2 size={16} color={colors.error} />
                </Pressable>
              ) : null}
            </View>
            <Text style={[styles.meta, { color: colors.textTertiary }]}>
              {meal.meal_type.charAt(0).toUpperCase() + meal.meal_type.slice(1)} · {time}
              {meal.source === 'ai' && meal.ai_confidence ? ` · ${Math.round(meal.ai_confidence * 100)}% AI` : ''}
            </Text>
            <View style={styles.macros}>
              <Text style={[styles.macro, { color: colors.primary }]}>{meal.total_calories} kcal</Text>
              <Text style={[styles.macro, { color: colors.protein }]}>P {Math.round(meal.total_protein)}g</Text>
              <Text style={[styles.macro, { color: colors.carbs }]}>C {Math.round(meal.total_carbs)}g</Text>
              <Text style={[styles.macro, { color: colors.fat }]}>F {Math.round(meal.total_fat)}g</Text>
            </View>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  foodName: {
    ...typography.bodyMedium,
    fontWeight: '600',
    flex: 1,
  },
  deleteBtn: {
    padding: spacing.xs,
    marginLeft: spacing.sm,
  },
  meta: {
    ...typography.small,
    marginTop: 2,
  },
  macros: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  macro: {
    ...typography.small,
    fontWeight: '600',
    fontSize: 11,
  },
});
