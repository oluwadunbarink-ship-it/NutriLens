import { StyleSheet, View, Text, useWindowDimensions } from 'react-native';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import { useTheme } from '@/lib/theme-context';
import { spacing, typography } from '@/lib/theme';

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
  const chartWidth = Math.max(280, screenWidth - 48);
  const chartHeight = height - 40;
  const padding = { top: 12, right: 12, bottom: 8, left: 12 };
  const innerW = chartWidth - padding.left - padding.right;
  const innerH = chartHeight - padding.top - padding.bottom;

  if (data.length === 0) {
    return (
      <View style={[styles.container, { height, justifyContent: 'center' }]}>
        <Text style={[styles.empty, { color: colors.textTertiary }]}>No data yet</Text>
      </View>
    );
  }

  const values = data.map((d) => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;
  const stepX = data.length > 1 ? innerW / (data.length - 1) : 0;

  const points = data.map((d, i) => {
    const x = padding.left + i * stepX;
    const y = padding.top + (1 - (d.value - minVal) / range) * innerH;
    return { x, y, ...d };
  });

  // Smooth-ish bezier via straight lines (fast, no extra dep)
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaD = `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${(padding.top + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padding.top + innerH).toFixed(1)} Z`;

  return (
    <View style={[styles.container, { height }]} accessibilityRole="image" accessibilityLabel={`Line chart with ${data.length} points`}>
      <Svg width={chartWidth} height={chartHeight}>
        {showGrid &&
          [0.25, 0.5, 0.75].map((f) => {
            const y = padding.top + innerH * f;
            return <Line key={f} x1={padding.left} x2={padding.left + innerW} y1={y} y2={y} stroke={colors.border} strokeWidth={1} strokeDasharray="4 6" opacity={0.9} />;
          })}
        {/* Area fill */}
        <Path d={areaD} fill={stroke} fillOpacity={0.12} />
        {/* Line */}
        <Path d={pathD} fill="transparent" stroke={stroke} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {/* Dots */}
        {points.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={4} fill={stroke} stroke={colors.bgCard} strokeWidth={1.5} />
        ))}
      </Svg>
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
  },
});
