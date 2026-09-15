import { StyleSheet, View, Text, Pressable } from 'react-native';
import { useTheme } from '@/lib/theme-context';
import { radius, spacing, typography } from '@/lib/theme';
import type { ReactNode } from 'react';

interface SegmentedControlProps {
  segments: { label: string; value: string; icon?: ReactNode }[];
  selectedValue: string;
  onSelect: (value: string) => void;
}

export function SegmentedControl({ segments, selectedValue, onSelect }: SegmentedControlProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.bgGlassLight }]} accessibilityRole="tablist">
      {segments.map((seg) => {
        const isActive = seg.value === selectedValue;
        return (
          <Pressable
            key={seg.value}
            onPress={() => onSelect(seg.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={seg.label}
            style={({ pressed }) => [
              styles.segment,
              isActive && {
                backgroundColor: colors.bgElevated,
                shadowColor: colors.shadow,
                shadowOpacity: 0.12,
                shadowRadius: 6,
                shadowOffset: { width: 0, height: 2 },
                elevation: 2,
              },
              pressed && { opacity: 0.85 },
            ]}
          >
            <View style={styles.segmentContent}>
              {seg.icon}
              <Text style={[styles.label, { color: isActive ? colors.text : colors.textSecondary }]}>{seg.label}</Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: radius.md,
    padding: 4,
    gap: 2,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    ...typography.small,
    fontWeight: '600',
  },
});
