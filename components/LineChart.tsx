import { StyleSheet, View, Text, useWindowDimensions } from 'react-native';
import { useTheme } from '@/lib/theme-context';
import { radius, spacing, typography } from '@/lib/theme';

interface LineChartProps {
  data: { label: string; value: number }[];
  unit?: string;
  color?: string;
  height?: number;
  showGrid?: boolean;
}

export function LineChart({ data, unit = '', color, height = 180, showGrid = true }: LineChartProps) {
  const { colors } = useTheme();
  const stroke = color || colors.primary;
  const { width: screenWidth } = useWindowDimensions();
  const chartWidth = screenWidth - 48;
  const chartHeight = height - 40;
  const padding = 8;

  if (data.length === 0) {
    return (
      <View style={[styles.container, { height }]}>
        <Text style={[styles.empty, { color: colors.textTertiary }]}>No data yet</Text>
      </View>
    );
  }

  const values = data.map((d) => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;
  const stepX = data.length > 1 ? (chartWidth - padding * 2) / (data.length - 1) : 0;

  const points = data.map((d, i) => {
    const x = padding + i * stepX;
    const y = padding + (1 - (d.value - minVal) / range) * (chartHeight - padding * 2);
    return { x, y, ...d };
  });

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD = `${pathD} L ${points[points.length - 1].x} ${chartHeight} L ${points[0].x} ${chartHeight} Z`;

  return (
    <View style={[styles.container, { height }]}>
      <View style={[styles.chartArea, { width: chartWidth, height: chartHeight }]}>
        {showGrid && (
          <>
            {[0.25, 0.5, 0.75].map((f) => (
              <View
                key={f}
                style={[
                  styles.gridLine,
                  { top: chartHeight * f, width: chartWidth, backgroundColor: colors.border },
                ]}
              />
            ))}
          </>
        )}
        {/* Dots and labels */}
        {points.map((p, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              { left: p.x - 4, top: p.y - 4, backgroundColor: stroke },
            ]}
          />
        ))}
      </View>
      <View style={styles.labels}>
        {data.map((d, i) => (
          <Text key={i} style={[styles.label, { color: colors.textTertiary }]} numberOfLines={1}>
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  chartArea: {
    position: 'relative',
  },
  gridLine: {
    position: 'absolute',
    height: 1,
  },
  dot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  label: {
    ...typography.micro,
    fontSize: 9,
    flex: 1,
    textAlign: 'center',
  },
  empty: {
    ...typography.body,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
});
