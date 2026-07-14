import { useState, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, RefreshControl, Pressable } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/lib/theme-context';
import { useAuth } from '@/lib/auth-context';
import { Card } from '@/components/Card';
import { ProgressRing } from '@/components/ProgressRing';
import { MacroBar } from '@/components/MacroBar';
import { StatCard } from '@/components/StatCard';
import { WaterTracker } from '@/components/WaterTracker';
import { MealCard } from '@/components/MealCard';
import { radius, spacing, typography } from '@/lib/theme';
import { fetchMealsForDate, fetchWaterForDate, addWater, removeWater, deleteMeal } from '@/lib/services';
import type { MealType, Meal } from '@/lib/types';
import { Flame, Droplets, TrendingUp, Award } from 'lucide-react-native';

const MEAL_SECTIONS: { type: MealType; label: string; icon: string }[] = [
  { type: 'breakfast', label: 'Breakfast', icon: '🍳' },
  { type: 'lunch', label: 'Lunch', icon: '🥗' },
  { type: 'dinner', label: 'Dinner', icon: '🍽️' },
  { type: 'snacks', label: 'Snacks', icon: '🍎' },
];

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

export default function HomeScreen() {
  const { colors } = useTheme();
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const today = todayISO();

  const { data: meals = [], refetch: refetchMeals } = useQuery({
    queryKey: ['meals', today],
    queryFn: () => fetchMealsForDate(today),
  });

  const { data: waterEntries = [], refetch: refetchWater } = useQuery({
    queryKey: ['water', today],
    queryFn: () => fetchWaterForDate(today),
  });

  const totals = useMemo(() => {
    const calories = meals.reduce((s, m) => s + m.total_calories, 0);
    const protein = meals.reduce((s, m) => s + m.total_protein, 0);
    const carbs = meals.reduce((s, m) => s + m.total_carbs, 0);
    const fat = meals.reduce((s, m) => s + m.total_fat, 0);
    const water = waterEntries.reduce((s, w) => s + w.amount_ml, 0);
    return { calories, protein, carbs, fat, water };
  }, [meals, waterEntries]);

  const calorieTarget = profile?.calorie_target || 2000;
  const proteinTarget = profile?.protein_target || 150;
  const carbTarget = profile?.carb_target || 200;
  const fatTarget = profile?.fat_target || 65;
  const waterGoal = profile?.water_goal_ml || 2500;

  const remaining = Math.max(0, calorieTarget - totals.calories);
  const progress = calorieTarget > 0 ? totals.calories / calorieTarget : 0;

  const addWaterMutation = useMutation({
    mutationFn: (amount: number) => addWater(amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['water', today] });
    },
  });

  const removeWaterMutation = useMutation({
    mutationFn: () => {
      const last = waterEntries[waterEntries.length - 1];
      if (last) return removeWater(last.id);
      return Promise.resolve();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['water', today] });
    },
  });

  const deleteMealMutation = useMutation({
    mutationFn: (id: string) => deleteMeal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals', today] });
    },
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchMeals(), refetchWater()]);
    setRefreshing(false);
  }, [refetchMeals, refetchWater]);

  const mealsByType = useMemo(() => {
    const map: Record<string, Meal[]> = {};
    for (const meal of meals) {
      if (!map[meal.meal_type]) map[meal.meal_type] = [];
      map[meal.meal_type].push(meal);
    }
    return map;
  }, [meals]);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg }]}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </Text>
          <Text style={[styles.name, { color: colors.text }]}>
            {profile?.display_name || 'Welcome back'}
          </Text>
        </View>
        {(profile?.streak_count ?? 0) > 0 && (
          <View style={[styles.streak, { backgroundColor: colors.primarySoft }]}>
            <Flame size={16} color={colors.primary} />
            <Text style={[styles.streakText, { color: colors.primary }]}>{profile?.streak_count}</Text>
          </View>
        )}
      </View>

      {/* Calorie Ring */}
      <Card style={styles.calorieCard}>
        <View style={styles.calorieHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Calories</Text>
          <Text style={[styles.dateLabel, { color: colors.textTertiary }]}>Today</Text>
        </View>
        <View style={styles.calorieContent}>
          <ProgressRing
            progress={progress}
            size={180}
            label={`${totals.calories}`}
            sublabel={`of ${calorieTarget} kcal`}
          />
          <View style={styles.calorieStats}>
            <View style={styles.calorieStat}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Consumed</Text>
              <Text style={[styles.statValue, { color: colors.text }]}>{totals.calories}</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.calorieStat}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Remaining</Text>
              <Text style={[styles.statValue, { color: colors.primary }]}>{remaining}</Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.calorieStat}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Burned</Text>
              <Text style={[styles.statValue, { color: colors.textTertiary }]}>0</Text>
            </View>
          </View>
        </View>
      </Card>

      {/* Macros */}
      <Card style={styles.macroCard}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Macros</Text>
        <View style={styles.macros}>
          <MacroBar label="Protein" current={totals.protein} target={proteinTarget} gradientColors={colors.gradientProtein as [string, string]} />
          <MacroBar label="Carbs" current={totals.carbs} target={carbTarget} gradientColors={colors.gradientCarbs as [string, string]} />
          <MacroBar label="Fat" current={totals.fat} target={fatTarget} gradientColors={colors.gradientFat as [string, string]} />
        </View>
      </Card>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <StatCard
          label="Streak"
          value={`${profile?.streak_count || 0} days`}
          icon={<Award size={18} color={colors.primary} />}
          color={colors.primary}
        />
        <StatCard
          label="Weight"
          value={profile?.current_weight_kg ? `${profile.current_weight_kg} kg` : '--'}
          icon={<TrendingUp size={18} color={colors.accent} />}
          color={colors.accent}
        />
      </View>

      {/* Water */}
      <WaterTracker
        current={totals.water}
        goal={waterGoal}
        onAdd={(amt) => addWaterMutation.mutate(amt)}
        onRemove={() => removeWaterMutation.mutate()}
      />

      {/* Meal Sections */}
      <Text style={[styles.sectionTitle, { color: colors.text, marginTop: spacing.xl }]}>Meals</Text>
      {MEAL_SECTIONS.map((section) => {
        const sectionMeals = mealsByType[section.type] || [];
        const sectionCalories = sectionMeals.reduce((s, m) => s + m.total_calories, 0);
        return (
          <View key={section.type} style={styles.mealSection}>
            <View style={styles.mealSectionHeader}>
              <View style={styles.mealSectionLabel}>
                <Text style={{ fontSize: 20 }}>{section.icon}</Text>
                <Text style={[styles.mealSectionTitle, { color: colors.text }]}>{section.label}</Text>
              </View>
              <Text style={[styles.mealSectionCalories, { color: colors.textSecondary }]}>
                {sectionCalories} kcal
              </Text>
            </View>
            {sectionMeals.length > 0 ? (
              sectionMeals.map((meal) => (
                <MealCard
                  key={meal.id}
                  meal={meal}
                  onDelete={() => deleteMealMutation.mutate(meal.id)}
                />
              ))
            ) : (
              <Text style={[styles.emptyMeal, { color: colors.textTertiary }]}>
                No {section.label.toLowerCase()} logged
              </Text>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.base, paddingBottom: spacing.xxxl },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  greeting: { ...typography.small },
  name: { ...typography.heading, marginTop: 2 },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  streakText: { ...typography.bodyMedium, fontWeight: '700' },
  calorieCard: { marginBottom: spacing.md },
  calorieHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: { ...typography.subheading, fontWeight: '700' },
  dateLabel: { ...typography.small },
  calorieContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  calorieStats: { flex: 1, marginLeft: spacing.xl },
  calorieStat: { marginBottom: spacing.md },
  statLabel: { ...typography.small },
  statValue: { ...typography.numberSmall },
  divider: { height: 1, marginVertical: spacing.sm },
  macroCard: { marginBottom: spacing.md },
  macros: { marginTop: spacing.md, gap: spacing.md },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  mealSection: { marginBottom: spacing.md },
  mealSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  mealSectionLabel: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mealSectionTitle: { ...typography.bodyMedium, fontWeight: '600' },
  mealSectionCalories: { ...typography.small },
  emptyMeal: { ...typography.small, paddingLeft: spacing.base, paddingVertical: spacing.sm },
});
