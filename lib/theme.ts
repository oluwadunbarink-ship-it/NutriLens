export interface ThemeColors {
  bg: string;
  bgElevated: string;
  bgCard: string;
  bgGlass: string;
  bgGlassLight: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  primary: string;
  primaryDim: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  protein: string;
  carbs: string;
  fat: string;
  water: string;
  calories: string;
  success: string;
  warning: string;
  error: string;
  gradient: string[];
  gradientPrimary: string[];
  gradientAccent: string[];
  gradientWater: string[];
  gradientWarning: string[];
  gradientError: string[];
  gradientProtein: string[];
  gradientCarbs: string[];
  gradientFat: string[];
  shadow: string;
}

export const colors: Record<'dark' | 'light', ThemeColors> = {
  dark: {
    bg: '#0A0B0F',
    bgElevated: '#15171E',
    bgCard: '#1C1F28',
    bgGlass: 'rgba(28, 31, 40, 0.72)',
    bgGlassLight: 'rgba(255, 255, 255, 0.06)',
    border: 'rgba(255, 255, 255, 0.08)',
    borderStrong: 'rgba(255, 255, 255, 0.14)',
    text: '#F5F6F8',
    textSecondary: '#9CA3AF',
    textTertiary: '#6B7280',
    primary: '#34D399',
    primaryDim: '#10B981',
    primarySoft: 'rgba(52, 211, 153, 0.15)',
    accent: '#60A5FA',
    accentSoft: 'rgba(96, 165, 250, 0.15)',
    protein: '#60A5FA',
    carbs: '#FBBF24',
    fat: '#F472B6',
    water: '#22D3EE',
    calories: '#34D399',
    success: '#34D399',
    warning: '#FBBF24',
    error: '#EF4444',
    gradient: ['#0A0B0F', '#15171E'],
    gradientPrimary: ['#34D399', '#10B981'],
    gradientAccent: ['#60A5FA', '#3B82F6'],
    gradientWater: ['#22D3EE', '#0891B2'],
    gradientWarning: ['#FBBF24', '#F59E0B'],
    gradientError: ['#F87171', '#EF4444'],
    gradientProtein: ['#60A5FA', '#3B82F6'],
    gradientCarbs: ['#FBBF24', '#F59E0B'],
    gradientFat: ['#F472B6', '#EC4899'],
    shadow: 'rgba(0, 0, 0, 0.4)',
  },
  light: {
    bg: '#F7F8FA',
    bgElevated: '#FFFFFF',
    bgCard: '#FFFFFF',
    bgGlass: 'rgba(255, 255, 255, 0.72)',
    bgGlassLight: 'rgba(0, 0, 0, 0.03)',
    border: 'rgba(0, 0, 0, 0.06)',
    borderStrong: 'rgba(0, 0, 0, 0.1)',
    text: '#111827',
    textSecondary: '#6B7280',
    textTertiary: '#9CA3AF',
    primary: '#10B981',
    primaryDim: '#059669',
    primarySoft: 'rgba(16, 185, 129, 0.1)',
    accent: '#3B82F6',
    accentSoft: 'rgba(59, 130, 246, 0.1)',
    protein: '#3B82F6',
    carbs: '#F59E0B',
    fat: '#EC4899',
    water: '#0891B2',
    calories: '#10B981',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    gradient: ['#F7F8FA', '#EEF0F4'],
    gradientPrimary: ['#34D399', '#10B981'],
    gradientAccent: ['#60A5FA', '#3B82F6'],
    gradientWater: ['#22D3EE', '#0891B2'],
    gradientWarning: ['#FBBF24', '#F59E0B'],
    gradientError: ['#F87171', '#EF4444'],
    gradientProtein: ['#60A5FA', '#3B82F6'],
    gradientCarbs: ['#FBBF24', '#F59E0B'],
    gradientFat: ['#F472B6', '#EC4899'],
    shadow: 'rgba(0, 0, 0, 0.08)',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  pill: 999,
} as const;

export const typography = {
  title: { fontSize: 34, fontWeight: '700' as const, lineHeight: 41 },
  heading: { fontSize: 24, fontWeight: '700' as const, lineHeight: 29 },
  subheading: { fontSize: 18, fontWeight: '600' as const, lineHeight: 22 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodyMedium: { fontSize: 16, fontWeight: '500' as const, lineHeight: 24 },
  caption: { fontSize: 14, fontWeight: '500' as const, lineHeight: 20 },
  small: { fontSize: 12, fontWeight: '500' as const, lineHeight: 16 },
  micro: { fontSize: 10, fontWeight: '600' as const, lineHeight: 14 },
  number: { fontSize: 44, fontWeight: '700' as const, lineHeight: 48 },
  numberSmall: { fontSize: 28, fontWeight: '700' as const, lineHeight: 34 },
} as const;
