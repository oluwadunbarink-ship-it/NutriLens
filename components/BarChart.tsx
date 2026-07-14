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
  const maxVal = max || Math.max(...data.map((d) => d.value), 1);
  const barColor = color || colors.primary;
  const { width: screenWidth } = useWindowDimensions();
  const chartWidth = screenWidth - 64;
  const barCount = data.length;
  const gap = 8;
  const barWidth = Math.max(20, Math.min(48, (chartWidth - gap * (barCount - 1)) / barCount));

  return (
    <View style={[styles.container, { height }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {data.map((d, i) => {
          const h = maxVal > 0 ? (d.value / maxVal) * (height - 40) : 0;
          return (
            <View key={i} style={[styles.barCol, { width: barWidth }]}>
              <View style={[styles.barArea, { height: height - 40 }]}>
                <View style={[styles.barTrack, { backgroundColor: colors.bgGlassLight, borderRadius: radius.sm }]}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: Math.max(2, h),
                        backgroundColor: barColor,
                        borderRadius: radius.sm,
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
    marginTop: 4,
    fontSize: 9,
  },
});
