import { useState, useMemo } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/lib/theme-context';
import { useAuth } from '@/lib/auth-context';
import { Card } from '@/components/Card';
import { StatCard } from '@/components/StatCard';
import { LineChart } from '@/components/LineChart';
import { BarChart } from '@/components/BarChart';
import { radius, spacing, typography } from '@/lib/theme';
import { fetchWeights, fetchProgressPhotos, fetchMealsForRange } from '@/lib/services';
import { calculateBMI, getBMICategory, kgToLbs } from '@/lib/nutrition';

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export default function DashboardScreen() {
  const { colors } = useTheme();
  const { profile } = useAuth();
  const { width: screenWidth } = useWindowDimensions();

  const { data: weights = [] } = useQuery({
    queryKey: ['weights', 90],
    queryFn: () => fetchWeights(90),
  });

  const { data: photos = [] } = useQuery({
    queryKey: ['progress-photos'],
    queryFn: fetchProgressPhotos,
  });

  // Weekly calorie data
  const { data: weekMeals = [] } = useQuery({
    queryKey: ['meals-range', 'week'],
    queryFn: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 6);
      return fetchMealsForRange(formatDate(start), formatDate(end));
    },
  });

  const weightData = useMemo(() => {
    return weights.slice(-14).map((w) => ({
      label: new Date(w.logged_at).toLocaleDateString('en-US', { weekday: 'short' }).charAt(0),
      value: w.weight_kg,
    }));
  }, [weights]);

  const bodyFatData = useMemo(() => {
    return weights.filter((w) => w.body_fat_pct != null).slice(-14).map((w) => ({
      label: new Date(w.logged_at).toLocaleDateString('en-US', { weekday: 'short' }).charAt(0),
      value: w.body_fat_pct!,
    }));
  }, [weights]);

  const muscleData = useMemo(() => {
    return weights.filter((w) => w.muscle_mass_kg != null).slice(-14).map((w) => ({
      label: new Date(w.logged_at).toLocaleDateString('en-US', { weekday: 'short' }).charAt(0),
      value: w.muscle_mass_kg!,
    }));
  }, [weights]);

  const weeklyCalorieData = useMemo(() => {
    const days: { label: string; value: number }[] = [];
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = formatDate(date);
      const dayCalories = weekMeals
        .filter((m) => m.logged_at.startsWith(dateStr))
        .reduce((s, m) => s + m.total_calories, 0);
      days.push({ label: dayNames[date.getDay()], value: dayCalories });
    }
    return days;
  }, [weekMeals]);

  const bmi = profile?.height_cm && profile?.current_weight_kg
    ? calculateBMI(Number(profile.current_weight_kg), Number(profile.height_cm))
    : 0;

  const latestWeight = weights[weights.length - 1];
  const startWeight = weights[0];
  const weightChange = latestWeight && startWeight
    ? Math.round((latestWeight.weight_kg - startWeight.weight_kg) * 10) / 10
    : 0;

  const goalProgress = profile?.current_weight_kg && latestWeight
    ? Math.round(((startWeight?.weight_kg || profile.current_weight_kg) - latestWeight.weight_kg) / ((startWeight?.weight_kg || profile.current_weight_kg)) * 100)
    : 0;

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Dashboard</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Your progress at a glance
      </Text>

      {/* Key Stats */}
      <View style={styles.statsRow}>
        <StatCard
          label="BMI"
          value={bmi ? bmi.toFixed(1) : '--'}
          sublabel={bmi ? getBMICategory(bmi) : 'Set up profile'}
          icon={<Text style={{ fontSize: 16, fontWeight: '700', color: colors.accent }}>BMI</Text>}
          color={colors.accent}
        />
        <StatCard
          label="Weight Change"
          value={weightChange !== 0 ? `${weightChange > 0 ? '+' : ''}${weightChange} kg` : '--'}
          sublabel={weightChange < 0 ? 'Great progress!' : weightChange > 0 ? 'Keep going' : 'No change'}
          icon={<Text style={{ fontSize: 16, fontWeight: '700', color: weightChange <= 0 ? colors.success : colors.warning }}>±</Text>}
          color={weightChange <= 0 ? colors.success : colors.warning}
        />
      </View>

      {/* Weekly Calories */}
      <Card style={styles.card}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Weekly Calories</Text>
        <BarChart data={weeklyCalorieData} color={colors.primary} height={160} />
        <Text style={[styles.avgText, { color: colors.textSecondary }]}>
          Avg: {Math.round(weeklyCalorieData.reduce((s, d) => s + d.value, 0) / 7)} kcal/day
        </Text>
      </Card>

      {/* Weight Graph */}
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Weight</Text>
          <Text style={[styles.cardValue, { color: colors.primary }]}>
            {latestWeight ? `${latestWeight.weight_kg} kg` : '--'}
          </Text>
        </View>
        {weightData.length > 0 ? (
          <LineChart data={weightData} unit="kg" color={colors.primary} height={180} />
        ) : (
          <Text style={[styles.emptyText, { color: colors.textTertiary }]}>Log your weight to see the trend</Text>
        )}
      </Card>

      {/* Body Fat Graph */}
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Body Fat %</Text>
          <Text style={[styles.cardValue, { color: colors.fat }]}>
            {latestWeight?.body_fat_pct ? `${latestWeight.body_fat_pct}%` : '--'}
          </Text>
        </View>
        {bodyFatData.length > 0 ? (
          <LineChart data={bodyFatData} unit="%" color={colors.fat} height={180} />
        ) : (
          <Text style={[styles.emptyText, { color: colors.textTertiary }]}>No body fat data yet</Text>
        )}
      </Card>

      {/* Muscle Mass */}
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Muscle Mass</Text>
          <Text style={[styles.cardValue, { color: colors.protein }]}>
            {latestWeight?.muscle_mass_kg ? `${latestWeight.muscle_mass_kg} kg` : '--'}
          </Text>
        </View>
        {muscleData.length > 0 ? (
          <LineChart data={muscleData} unit="kg" color={colors.protein} height={180} />
        ) : (
          <Text style={[styles.emptyText, { color: colors.textTertiary }]}>No muscle mass data yet</Text>
        )}
      </Card>

      {/* Visceral Fat & Goal Progress */}
      <View style={styles.statsRow}>
        <StatCard
          label="Visceral Fat"
          value={latestWeight?.visceral_fat_level ? `Level ${latestWeight.visceral_fat_level}` : '--'}
          sublabel="Lower is better"
          color={colors.warning}
        />
        <StatCard
          label="Goal Progress"
          value={goalProgress !== 0 ? `${goalProgress > 0 ? '+' : ''}${goalProgress}%` : '0%'}
          sublabel={profile?.goal_type === 'lose_fat' ? 'Fat loss' : profile?.goal_type === 'build_muscle' ? 'Muscle gain' : 'Maintaining'}
          color={colors.primary}
        />
      </View>

      {/* Progress Photos */}
      <Card style={styles.card}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Progress Photos</Text>
        {photos.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photoScroll}>
            {photos.map((photo) => (
              <View key={photo.id} style={[styles.photoCard, { backgroundColor: colors.bgGlassLight }]}>
                <View style={[styles.photoPlaceholder, { backgroundColor: colors.bgGlass }]}>
                  <Text style={{ fontSize: 32 }}>📷</Text>
                </View>
                <Text style={[styles.photoDate, { color: colors.textSecondary }]}>
                  {new Date(photo.taken_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </Text>
                {photo.weight_at_time_kg && (
                  <Text style={[styles.photoWeight, { color: colors.textTertiary }]}>
                    {photo.weight_at_time_kg} kg
                  </Text>
                )}
              </View>
            ))}
          </ScrollView>
        ) : (
          <Text style={[styles.emptyText, { color: colors.textTertiary }]}>No progress photos yet</Text>
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.base, paddingBottom: spacing.xxxl },
  title: { ...typography.heading, fontWeight: '700' },
  subtitle: { ...typography.body, marginTop: spacing.xs, marginBottom: spacing.lg },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  card: { marginBottom: spacing.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  cardTitle: { ...typography.subheading, fontWeight: '700' },
  cardValue: { ...typography.numberSmall, fontSize: 20 },
  avgText: { ...typography.small, marginTop: spacing.sm, textAlign: 'center' },
  emptyText: { ...typography.body, textAlign: 'center', paddingVertical: spacing.xl },
  photoScroll: { gap: spacing.md, paddingVertical: spacing.sm },
  photoCard: { width: 120, borderRadius: radius.md, padding: spacing.sm, alignItems: 'center' },
  photoPlaceholder: { width: 100, height: 120, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  photoDate: { ...typography.small },
  photoWeight: { ...typography.micro, marginTop: 2 },
});
