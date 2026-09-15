import { StyleSheet, View, Text, ScrollView, useWindowDimensions } from 'react-native';
import { useTheme } from '@/lib/theme-context';
import { radius, spacing, typography } from '@/lib/theme';

interface BarChartProps {
  data: { label: string; value: number }[];
  max?: number;
  unit?: string;
  color?: string;
  height?: number;
}

export function BarChart({ data, max, unit = '', color, height = 160 }: BarChartProps) {
  const { colors } = useTheme();
  const maxVal = max ?? Math.max(...data.map((d) => d.value), 1);
  const barColor = color || colors.primary;
  const { width: screenWidth } = useWindowDimensions();
  const chartWidth = screenWidth - 64;
  const barCount = data.length;
  const gap = 8;
  const barWidth = Math.max(16, Math.min(48, (chartWidth - gap * (barCount - 1)) / Math.max(barCount, 1)));

  if (data.length === 0) {
    return (
      <View style={[styles.container, { height, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={[styles.empty, { color: colors.textTertiary }]}>No data yet</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { height }]} accessibilityRole="image" accessibilityLabel={`Bar chart with ${data.length} bars`}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {data.map((d, i) => {
          const h = maxVal > 0 ? (d.value / maxVal) * (height - 48) : 0;
          const isZero = d.value === 0;
          return (
            <View key={`${d.label}-${i}`} style={[styles.barCol, { width: barWidth }]} accessibilityLabel={`${d.label}: ${d.value}${unit}`}>
              <Text style={[styles.barValue, { color: isZero ? colors.textTertiary : colors.text }]} numberOfLines={1}>
                {d.value === 0 ? '—' : d.value}
              </Text>
              <View style={[styles.barArea, { height: height - 48 }]}>
                <View style={[styles.barTrack, { backgroundColor: colors.bgGlassLight, borderRadius: radius.sm }]}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: Math.max(4, h),
                        backgroundColor: isZero ? colors.border : barColor,
                        borderRadius: radius.sm,
                        opacity: isZero ? 0.5 : 1,
                      },
                    ]}
                  />
                </View>
              </View>
              <Text style={[styles.barLabel, { color: colors.textTertiary }]} numberOfLines={1}>
                {d.label}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  scrollContent: {
    alignItems: 'flex-end',
    gap: 8,
    paddingBottom: 4,
  },
  barCol: {
    alignItems: 'center',
    gap: 4,
  },
  barValue: {
    ...typography.micro,
    fontSize: 9,
    fontWeight: '600',
    textAlign: 'center',
    minHeight: 12,
  },
  barArea: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  barTrack: {
    width: '100%',
    flex: 1,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
  },
  barLabel: {
    ...typography.micro,
    fontSize: 9,
    textAlign: 'center',
  },
  empty: {
    ...typography.body,
  },
});
