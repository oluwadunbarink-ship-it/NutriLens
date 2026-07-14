import { StyleSheet, View, Text } from 'react-native';
import { useTheme } from '@/lib/theme-context';
import { radius, spacing, typography } from '@/lib/theme';

interface ProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  color?: string;
  trackColor?: string;
}

export function ProgressRing({
  progress,
  size = 200,
  strokeWidth = 14,
  label,
  sublabel,
  color,
  trackColor,
}: ProgressRingProps) {
  const { colors } = useTheme();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  const strokeDashoffset = circumference * (1 - clampedProgress);

  const stroke = color || colors.primary;
  const track = trackColor || colors.bgGlassLight;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View style={styles.svgWrapper}>
        <View
          style={[
            styles.track,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: strokeWidth,
              borderColor: track,
            },
          ]}
        />
        <View
          style={[
            styles.progress,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: strokeWidth,
              borderColor: stroke,
              borderTopColor: 'transparent',
              borderRightColor: 'transparent',
              borderBottomColor: 'transparent',
              transform: [{ rotate: '-90deg' }],
            },
          ]}
        />
      </View>
      <View style={styles.centerContent}>
        {label && (
          <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
        )}
        {sublabel && (
          <Text style={[styles.sublabel, { color: colors.textSecondary }]}>{sublabel}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svgWrapper: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  track: {
    position: 'absolute',
  },
  progress: {
    position: 'absolute',
  },
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typography.number,
    fontSize: 40,
  },
  sublabel: {
    ...typography.caption,
    marginTop: spacing.xs,
  },
});
