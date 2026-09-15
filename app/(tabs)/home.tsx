import { useState, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, RefreshControl, Pressable } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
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
import { fetchMealsForDate, fetchWaterForDate, addWater, removeWater, deleteMeal, getRecentFoods } from '@/lib/services';
import type { MealType, Meal } from '@/lib/types';
import { Flame, Droplets, TrendingUp, Award, Sparkles, Search, Zap, Scale } from 'lucide-react-native';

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
  const router = useRouter();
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

  // Recompute recent foods on focus so newly logged items appear immediately
  const [recentTick, setRecentTick] = useState(0);
  const recentFoods = useMemo(() => getRecentFoods(), [recentTick]);

  useFocusEffect(
    useCallback(() => {
      // Soft refetch on focus — no aggressive invalidation loop
      refetchMeals();
      refetchWater();
      setRecentTick((t) => t + 1);
    }, [refetchMeals, refetchWater])
  );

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
  const progress = calorieTarget > 0 ? Math.min(totals.calories / calorieTarget, 1) : 0;
  const overTarget = totals.calories > calorieTarget;

  const addWaterMutation = useMutation({
    mutationFn: (amount: number) => addWater(amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['water', today] });
      queryClient.invalidateQueries({ queryKey: ['demo-stats'] });
    },
  });

  const removeWaterMutation = useMutation({
    mutationFn: async () => {
      // Remove the most recent entry (last in chronological order)
      const last = [...waterEntries].sort((a, b) => b.logged_at.localeCompare(a.logged_at))[0];
      if (last) await removeWater(last.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['water', today] });
    },
  });

  const deleteMealMutation = useMutation({
    mutationFn: (id: string) => deleteMeal(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meals', today] });
      queryClient.invalidateQueries({ queryKey: ['demo-stats'] });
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

  const quickActions = [
    {
      key: 'scan',
      label: 'AI Scan',
      icon: <Sparkles size={20} color="#fff" />,
      gradient: colors.gradientPrimary as [string, string],
      route: '/(tabs)/camera' as const,
    },
    {
      key: 'search',
      label: 'Food Search',
      icon: <Search size={20} color="#fff" />,
      gradient: colors.gradientAccent as [string, string],
      route: '/(tabs)/search' as const,
    },
    {
      key: 'barcode',
      label: 'Barcode',
      icon: <Zap size={20} color="#fff" />,
      gradient: colors.gradientWarning as [string, string],
      route: '/(tabs)/barcode' as const,
    },
    {
      key: 'weight',
      label: 'Log Weight',
      icon: <Scale size={20} color="#fff" />,
      gradient: colors.gradientWater as [string, string],
      route: '/(tabs)/settings?sheet=weight' as const,
    },
  ] as const;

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
          <Text style={[styles.name, { color: colors.text }]}>{profile?.display_name || 'Welcome back'}</Text>
        </View>
        {(profile?.streak_count ?? 0) > 0 && (
          <Pressable
            onPress={() => router.push('/(tabs)/achievements')}
            style={[styles.streak, { backgroundColor: colors.primarySoft }]}
            accessibilityRole="button"
            accessibilityLabel={`Streak ${profile?.streak_count} days`}
          >
            <Flame size={16} color={colors.primary} />
            <Text style={[styles.streakText, { color: colors.primary }]}>{profile?.streak_count}</Text>
          </Pressable>
        )}
      </View>

      {/* Calorie Ring */}
      <Card style={styles.calorieCard} padding={spacing.base}>
        <View style={styles.calorieHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Calories</Text>
          <Text style={[styles.dateLabel, { color: colors.textTertiary }]}>Today</Text>
        </View>
        <View style={styles.calorieContent}>
          <ProgressRing
            progress={progress}
            size={164}
            label={`${totals.calories}`}
            sublabel={`of ${calorieTarget} kcal`}
            color={overTarget ? colors.warning : colors.primary}
          />
          <View style={styles.calorieStats}>
            <View style={styles.calorieStat}>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{overTarget ? 'Over by' : 'Consumed'}</Text>
              <Text style={[styles.statValue, { color: colors.text }]}>{overTarget ? totals.calories - calorieTarget : totals.calories}</Text>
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

      {/* Quick Add — empty state */}
      {meals.length === 0 && recentFoods.length === 0 ? (
        <Pressable onPress={() => router.push('/(tabs)/add')} accessibilityRole="button">
          <LinearGradient
            colors={colors.gradientPrimary as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.emptyAddCard}
          >
            <View style={styles.emptyAddIcon}>
              <Zap size={22} color="#fff" />
            </View>
            <View style={styles.emptyAddInfo}>
              <Text style={styles.emptyAddTitle}>Nothing logged yet</Text>
              <Text style={styles.emptyAddDesc}>Tap to log your first meal — it only takes seconds</Text>
            </View>
          </LinearGradient>
        </Pressable>
      ) : null}

      {/* Quick Actions */}
      <View style={styles.quickRow}>
        {quickActions.map((a) => (
          <Pressable
            key={a.key}
            style={styles.quickItem}
            onPress={() => router.push(a.route as never)}
            accessibilityRole="button"
            accessibilityLabel={a.label}
          >
            <LinearGradient colors={a.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.quickIcon}>
              {a.icon}
            </LinearGradient>
            <Text style={[styles.quickLabel, { color: colors.text }]}>{a.label}</Text>
          </Pressable>
        ))}
      </View>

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
      <WaterTracker current={totals.water} goal={waterGoal} onAdd={(amt) => addWaterMutation.mutate(amt)} onRemove={() => removeWaterMutation.mutate()} />

      {/* Recent foods */}
      {recentFoods.length > 0 && (
        <View style={styles.recentBlock}>
          <Text style={[styles.sectionTitle, { color: colors.text, marginTop: spacing.xl, marginBottom: spacing.sm }]}>
            Recently eaten
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.recentScroll}>
            {recentFoods.map((f) => (
              <Pressable
                key={`${f.name}-${f.calories}`}
                onPress={() => router.push('/(tabs)/search')}
                style={[styles.recentChip, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
              >
                <Text style={{ fontSize: 20 }}>{f.emoji || '🍽️'}</Text>
                <Text style={[styles.recentName, { color: colors.text }]} numberOfLines={1}>
                  {f.name}
                </Text>
                <Text style={[styles.recentCal, { color: colors.textTertiary }]}>{f.calories} kcal</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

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
              <View style={styles.mealSectionRight}>
                {sectionCalories > 0 && <Text style={[styles.mealSectionCalories, { color: colors.textSecondary }]}>{sectionCalories} kcal</Text>}
                <Pressable
                  onPress={() => router.push('/(tabs)/search')}
                  hitSlop={8}
                  style={[styles.addMealBtn, { backgroundColor: colors.bgGlassLight }]}
                  accessibilityLabel={`Add to ${section.label}`}
                >
                  <Text style={[styles.addMealText, { color: colors.primary }]}>+ Add</Text>
                </Pressable>
              </View>
            </View>
            {sectionMeals.length > 0 ? (
              sectionMeals.map((meal) => <MealCard key={meal.id} meal={meal} onDelete={() => deleteMealMutation.mutate(meal.id)} />)
            ) : (
              <Pressable
                onPress={() => router.push('/(tabs)/search')}
                style={styles.emptyMealRow}
                accessibilityRole="button"
              >
                <Text style={[styles.emptyMeal, { color: colors.textTertiary }]}>No {section.label.toLowerCase()} logged — tap to add</Text>
              </Pressable>
            )}
          </View>
        );
      })}

      {/* Hydration hint */}
      <View style={[styles.waterTip, { backgroundColor: colors.water + '12', borderColor: colors.water + '30' }]}>
        <Droplets size={16} color={colors.water} />
        <Text style={[styles.waterTipText, { color: colors.textSecondary }]}>
          You're {Math.max(0, Math.round((waterGoal - totals.water) / 250))} glasses away from your daily hydration goal
        </Text>
      </View>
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
  emptyAddCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    padding: spacing.lg,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
  },
  emptyAddIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyAddInfo: { flex: 1 },
  emptyAddTitle: { ...typography.bodyMedium, fontWeight: '700', color: '#fff' },
  emptyAddDesc: { ...typography.small, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm, marginBottom: spacing.md },
  quickItem: { flex: 1, alignItems: 'center', gap: spacing.xs },
  quickIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.base,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: { ...typography.micro, fontWeight: '600', textAlign: 'center' },
  macroCard: { marginBottom: spacing.md },
  macros: { marginTop: spacing.md, gap: spacing.md },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.sm },
  recentBlock: { marginBottom: spacing.xs },
  recentScroll: { gap: spacing.md, paddingVertical: spacing.xs },
  recentChip: { width: 110, borderRadius: radius.lg, borderWidth: 1, padding: spacing.md, alignItems: 'center' },
  recentName: { ...typography.small, fontWeight: '600', marginTop: spacing.sm, textAlign: 'center' },
  recentCal: { ...typography.micro, marginTop: 2 },
  mealSection: { marginBottom: spacing.md },
  mealSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  mealSectionLabel: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mealSectionTitle: { ...typography.bodyMedium, fontWeight: '600' },
  mealSectionRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mealSectionCalories: { ...typography.small },
  addMealBtn: { paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.pill },
  addMealText: { ...typography.micro, fontWeight: '700' },
  emptyMealRow: { paddingLeft: spacing.base, paddingVertical: spacing.sm },
  emptyMeal: { ...typography.small },
  waterTip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.base,
    borderRadius: radius.md,
    borderWidth: 1,
    marginTop: spacing.sm,
  },
  waterTipText: { ...typography.small, flex: 1 },
});
