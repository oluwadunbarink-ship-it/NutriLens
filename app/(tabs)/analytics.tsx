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
import { fetchMealsForRange, fetchWeights, fetchWaterForDate } from '@/lib/services';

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

  const calorieData = useMemo(() => {
    const data: { label: string; value: number }[] = [];
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = formatDate(date);
      data.push({
        label: dayNames[date.getDay()],
        value: dailyData[dateStr]?.calories || 0,
      });
    }
    return data;
  }, [dailyData, days]);

  const proteinData = useMemo(() => {
    const data: { label: string; value: number }[] = [];
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = formatDate(date);
      data.push({
        label: dayNames[date.getDay()],
        value: Math.round(dailyData[dateStr]?.protein || 0),
      });
    }
    return data;
  }, [dailyData, days]);

  const carbsData = useMemo(() => {
    const data: { label: string; value: number }[] = [];
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = formatDate(date);
      data.push({
        label: dayNames[date.getDay()],
        value: Math.round(dailyData[dateStr]?.carbs || 0),
      });
    }
    return data;
  }, [dailyData, days]);

  const fatData = useMemo(() => {
    const data: { label: string; value: number }[] = [];
    const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = formatDate(date);
      data.push({
        label: dayNames[date.getDay()],
        value: Math.round(dailyData[dateStr]?.fat || 0),
      });
    }
    return data;
  }, [dailyData, days]);

  const weightData = useMemo(() => {
    return weights.map((w) => ({
      label: new Date(w.logged_at).toLocaleDateString('en-US', { weekday: 'short' }).charAt(0),
      value: w.weight_kg,
    }));
  }, [weights]);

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

  // Weekly trend (compare last 7 days vs previous 7 days)
  const last7 = calorieData.slice(-7).reduce((s, d) => s + d.value, 0);
  const prev7 = calorieData.slice(-14, -7).reduce((s, d) => s + d.value, 0);
  const weeklyTrend = prev7 > 0 ? Math.round(((last7 - prev7) / prev7) * 100) : 0;

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Analytics</Text>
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

      {/* Calories Chart */}
      <Card style={styles.card}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Calories</Text>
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

      {/* Weight Chart */}
      <Card style={styles.card}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Weight (kg)</Text>
        {weightData.length > 1 ? (
          <LineChart data={weightData} unit="kg" color={colors.accent} height={180} />
        ) : (
          <Text style={[styles.emptyText, { color: colors.textTertiary }]}>Need at least 2 entries</Text>
        )}
      </Card>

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
  cardTitle: { ...typography.subheading, fontWeight: '700', marginBottom: spacing.md },
  emptyText: { ...typography.body, textAlign: 'center', paddingVertical: spacing.xl },
  avgRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: spacing.sm },
  avgItem: { alignItems: 'center', gap: 4 },
  avgDot: { width: 10, height: 10, borderRadius: 5, marginBottom: 4 },
  avgLabel: { ...typography.small },
  avgValue: { ...typography.bodyMedium, fontWeight: '700' },
});
