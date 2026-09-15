import { StyleSheet, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/lib/theme-context';
import { radius, spacing } from '@/lib/theme';
import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  style?: ViewStyle;
  gradient?: boolean;
  glass?: boolean;
  padding?: number;
}

/**
 * Surface card — respects the current theme and supports three variants:
 * - default: elevated card
 * - glass: blur + translucent
 * - gradient: primary gradient
 */
export function Card({ children, style, gradient = false, glass = false, padding = spacing.base }: CardProps) {
  const { colors } = useTheme();

  if (glass) {
    return (
      <BlurView
        intensity={40}
        tint={colors.bg === '#0A0B0F' ? 'dark' : 'light'}
        style={[styles.base, { backgroundColor: colors.bgGlass, borderColor: colors.border }, style]}
      >
        <View style={{ padding }}>{children}</View>
      </BlurView>
    );
  }

  if (gradient) {
    return (
      <LinearGradient
        colors={colors.gradientPrimary as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.base, { borderColor: 'transparent' }, style]}
      >
        <View style={{ padding }}>{children}</View>
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.base, { backgroundColor: colors.bgCard, borderColor: colors.border }, style]}>
      <View style={{ padding }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
