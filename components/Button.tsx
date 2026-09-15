import { Pressable, StyleSheet, Text, ActivityIndicator, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/lib/theme-context';
import { radius, spacing, typography } from '@/lib/theme';
import type { ReactNode } from 'react';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const { colors } = useTheme();

  const sizeStyles = {
    sm: { paddingVertical: spacing.sm, paddingHorizontal: spacing.base, fontSize: 14 },
    md: { paddingVertical: spacing.md + 2, paddingHorizontal: spacing.lg, fontSize: 16 },
    lg: { paddingVertical: spacing.base, paddingHorizontal: spacing.xl, fontSize: 17 },
  }[size];

  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';

  const bgColors: [string, string] =
    isPrimary ? (colors.gradientPrimary as [string, string])
    : isDanger ? (colors.gradientError as [string, string])
    : ['transparent', 'transparent'];

  const textColor = isPrimary || isDanger ? '#FFFFFF' : variant === 'secondary' ? colors.text : colors.primary;

  const borderColor = variant === 'secondary' ? colors.borderStrong : 'transparent';
  const borderWidth = variant === 'secondary' ? 1 : 0;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={({ pressed }) => [styles.pressable, { opacity: pressed ? 0.88 : disabled ? 0.5 : 1 }, style]}
    >
      <LinearGradient
        colors={bgColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.gradient,
          {
            paddingVertical: sizeStyles.paddingVertical,
            paddingHorizontal: sizeStyles.paddingHorizontal,
            borderRadius: radius.pill,
            borderColor,
            borderWidth,
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator color={textColor} size="small" />
        ) : (
          <View style={styles.content}>
            {icon}
            <Text style={[styles.label, { color: textColor, fontSize: sizeStyles.fontSize }]}>{label}</Text>
          </View>
        )}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    width: '100%',
  },
  gradient: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    ...typography.bodyMedium,
    fontWeight: '700',
  },
});
