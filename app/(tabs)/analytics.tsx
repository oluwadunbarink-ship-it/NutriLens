import { useState, useMemo } from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '@/lib/theme-context';
import { useAuth } from '@/lib/auth-context';
import { Card } from '@/components/Card';
import { StatCard } from '@/components/StatCard';
import { BarChart } from '@/components/BarChart';
import { LineChart } from '@/components/LineChart';
import { SegmentedControl } from '@/components/SegmentedControl';
import { radius, spacing, typography } from '@/lib/theme';
import { fetchMealsForRange, fetchWeights, fetchProgressPhotos } from '@/lib/services';
import { calculateBMI, getBMICategory } from '@/lib/nutrition';

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

type Range = '7d' | '14d' | '30d';

export default function AnalyticsScreen() {
  const { colors } = useTheme();
  const { profile } = useAuth();
  const [range, setRange] = useState<Range>('7d');

  const days = range === '7d' ? 7 : range === '14d' ? 14 : 30;

  const { data: meals = [] } = useQuery({
    queryKey: ['meals-range', `analytics-${days}`],
    queryFn: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - (days - 1));
      return fetchMealsForRange(formatDate(start), formatDate(end));
    },
  });

  const { data: weights = [] } = useQuery({
    queryKey: ['weights', days],
    queryFn: () => fetchWeights(days),
  });

  const { data: photos = [] } = useQuery({
    queryKey: ['progress-photos'],
    queryFn: fetchProgressPhotos,
  });

  const { data: weekMeals = [] } = useQuery({
    queryKey: ['meals-range', 'week'],
    queryFn: () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - 6);
      return fetchMealsForRange(formatDate(start), formatDate(end));
    },
  });

  const dailyData = useMemo(() => {
    const map: Record<string, { calories: number; protein: number; carbs: number; fat: number }> = {};
    for (const meal of meals) {
      const dateKey = meal.logged_at.split('T')[0];
      if (!map[dateKey]) map[dateKey] = { calories: 0, protein: 0, carbs: 0, fat: 0 };
      map[dateKey].calories += meal.total_calories;
      map[dateKey].protein += meal.total_protein;
      map[dateKey].carbs += meal.total_carbs;
      map[dateKey].fat += meal.total_fat;
    }
    return map;
  }, [meals]);

  const buildSeries = (key: 'calories' | 'protein' | 'carbs' | 'fat') =>
    (() => {
      const data: { label: string; value: number }[] = [];
      const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = formatDate(date);
        data.push({
          label: dayNames[date.getDay()],
          value: key === 'calories'
            ? dailyData[dateStr]?.calories || 0
            : Math.round(dailyData[dateStr]?.[key] || 0),
        });
      }
      return data;
    })();

  const calorieData = useMemo(() => buildSeries('calories'), [dailyData, days]);
  const proteinData = useMemo(() => buildSeries('protein'), [dailyData, days]);
  const carbsData = useMemo(() => buildSeries('carbs'), [dailyData, days]);
  const fatData = useMemo(() => buildSeries('fat'), [dailyData, days]);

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

  const weeklyCalorieData = useMemo(() => {
    const daysArr: { label: string; value: number }[] = [];
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = formatDate(date);
      const dayCalories = weekMeals
        .filter((m) => m.logged_at.startsWith(dateStr))
        .reduce((s, m) => s + m.total_calories, 0);
      daysArr.push({ label: dayNames[date.getDay()], value: dayCalories });
    }
    return daysArr;
  }, [weekMeals]);

  const avgCalories = calorieData.length > 0
    ? Math.round(calorieData.reduce((s, d) => s + d.value, 0) / calorieData.length)
    : 0;
  const avgProtein = proteinData.length > 0
    ? Math.round(proteinData.reduce((s, d) => s + d.value, 0) / proteinData.length)
    : 0;
  const avgCarbs = carbsData.length > 0
    ? Math.round(carbsData.reduce((s, d) => s + d.value, 0) / carbsData.length)
    : 0;
  const avgFat = fatData.length > 0
    ? Math.round(fatData.reduce((s, d) => s + d.value, 0) / fatData.length)
    : 0;

  const last7 = calorieData.slice(-7).reduce((s, d) => s + d.value, 0);
  const prev7 = calorieData.slice(-14, -7).reduce((s, d) => s + d.value, 0);
  const weeklyTrend = prev7 > 0 ? Math.round(((last7 - prev7) / prev7) * 100) : 0;

  const bmi = profile?.height_cm && profile?.current_weight_kg
    ? calculateBMI(Number(profile.current_weight_kg), Number(profile.height_cm))
    : 0;

  const latestWeight = weights[weights.length - 1];
  const startWeight = weights[0];
  const weightChange = latestWeight && startWeight
    ? Math.round((latestWeight.weight_kg - startWeight.weight_kg) * 10) / 10
    : 0;

  const goalProgress = profile?.current_weight_kg && latestWeight
    ? Math.round(((startWeight?.weight_kg || profile.current_weight_kg) - latestWeight.weight_kg) / (startWeight?.weight_kg || profile.current_weight_kg) * 100)
    : 0;

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Progress</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Deep dive into your nutrition trends
      </Text>

      <SegmentedControl
        segments={[
          { label: '7 Days', value: '7d' },
          { label: '14 Days', value: '14d' },
          { label: '30 Days', value: '30d' },
        ]}
        selectedValue={range}
        onSelect={(v) => setRange(v as Range)}
      />

      {/* Average Stats */}
      <View style={styles.statsRow}>
        <StatCard label="Avg Calories" value={`${avgCalories}`} sublabel="kcal/day" color={colors.primary} />
        <StatCard label="Weekly Trend" value={`${weeklyTrend > 0 ? '+' : ''}${weeklyTrend}%`} sublabel="vs last week" color={weeklyTrend <= 0 ? colors.success : colors.warning} />
      </View>

      {/* Weekly Calories */}
      <Card style={styles.card}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Weekly Calories</Text>
        <BarChart data={weeklyCalorieData} color={colors.primary} height={160} />
      </Card>

      {/* Calories Chart */}
      <Card style={styles.card}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Calories / Day</Text>
        <BarChart data={calorieData} color={colors.primary} height={160} />
      </Card>

      {/* Protein Chart */}
      <Card style={styles.card}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Protein (g)</Text>
        <BarChart data={proteinData} color={colors.protein} height={160} />
      </Card>

      {/* Carbs Chart */}
      <Card style={styles.card}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Carbs (g)</Text>
        <BarChart data={carbsData} color={colors.carbs} height={160} />
      </Card>

      {/* Fat Chart */}
      <Card style={styles.card}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Fat (g)</Text>
        <BarChart data={fatData} color={colors.fat} height={160} />
      </Card>

      {/* Weight */}
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Weight</Text>
          <Text style={[styles.cardValue, { color: colors.primary }]}>
            {latestWeight ? `${latestWeight.weight_kg} kg` : '--'}
          </Text>
        </View>
        {weightData.length > 1 ? (
          <LineChart data={weightData} unit="kg" color={colors.accent} height={180} />
        ) : (
          <Text style={[styles.emptyText, { color: colors.textTertiary }]}>Log your weight to see the trend</Text>
        )}
      </Card>

      {/* Body Fat */}
      {bodyFatData.length > 0 && (
        <Card style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Body Fat %</Text>
            <Text style={[styles.cardValue, { color: colors.fat }]}>
              {latestWeight?.body_fat_pct ? `${latestWeight.body_fat_pct}%` : '--'}
            </Text>
          </View>
          <LineChart data={bodyFatData} unit="%" color={colors.fat} height={180} />
        </Card>
      )}

      {/* Key Stats */}
      <View style={styles.statsRow}>
        <StatCard
          label="BMI"
          value={bmi ? bmi.toFixed(1) : '--'}
          sublabel={bmi ? getBMICategory(bmi) : 'Set up profile'}
          color={colors.accent}
        />
        <StatCard
          label="Weight Change"
          value={weightChange !== 0 ? `${weightChange > 0 ? '+' : ''}${weightChange} kg` : '--'}
          sublabel={weightChange < 0 ? 'Great progress!' : weightChange > 0 ? 'Keep going' : 'No change'}
          color={weightChange <= 0 ? colors.success : colors.warning}
        />
      </View>

      {/* Goal Progress */}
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

      {/* Average Intake Summary */}
      <Card style={styles.card}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Average Daily Intake</Text>
        <View style={styles.avgRow}>
          <View style={styles.avgItem}>
            <View style={[styles.avgDot, { backgroundColor: colors.protein }]} />
            <Text style={[styles.avgLabel, { color: colors.textSecondary }]}>Protein</Text>
            <Text style={[styles.avgValue, { color: colors.text }]}>{avgProtein}g</Text>
          </View>
          <View style={styles.avgItem}>
            <View style={[styles.avgDot, { backgroundColor: colors.carbs }]} />
            <Text style={[styles.avgLabel, { color: colors.textSecondary }]}>Carbs</Text>
            <Text style={[styles.avgValue, { color: colors.text }]}>{avgCarbs}g</Text>
          </View>
          <View style={styles.avgItem}>
            <View style={[styles.avgDot, { backgroundColor: colors.fat }]} />
            <Text style={[styles.avgLabel, { color: colors.textSecondary }]}>Fat</Text>
            <Text style={[styles.avgValue, { color: colors.text }]}>{avgFat}g</Text>
          </View>
        </View>
      </Card>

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
  subtitle: { ...typography.body, marginTop: spacing.xs, marginBottom: spacing.md },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md, marginBottom: spacing.md },
  card: { marginBottom: spacing.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  cardTitle: { ...typography.subheading, fontWeight: '700', marginBottom: spacing.md },
  cardValue: { ...typography.numberSmall, fontSize: 20, marginBottom: spacing.md },
  emptyText: { ...typography.body, textAlign: 'center', paddingVertical: spacing.xl },
  avgRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: spacing.sm },
  avgItem: { alignItems: 'center', gap: 4 },
  avgDot: { width: 10, height: 10, borderRadius: 5, marginBottom: 4 },
  avgLabel: { ...typography.small },
  avgValue: { ...typography.bodyMedium, fontWeight: '700' },
  photoScroll: { gap: spacing.md, paddingVertical: spacing.sm },
  photoCard: { width: 120, borderRadius: radius.md, padding: spacing.sm, alignItems: 'center' },
  photoPlaceholder: { width: 100, height: 120, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  photoDate: { ...typography.small },
  photoWeight: { ...typography.micro, marginTop: 2 },
});