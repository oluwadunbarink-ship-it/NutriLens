import type { Profile } from './types';

export interface DemoStats {
  mealsTotal: number;
  activeDays: number;
  streak: number;
  weightLogs: number;
  photos: number;
  waterTotal: number;
  waterDays: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  isUnlocked: (stats: DemoStats, profile: Profile | null) => boolean;
  progress?: (stats: DemoStats, profile: Profile | null) => { current: number; target: number };
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-meal',
    title: 'First Steps',
    description: 'Log your first meal',
    emoji: '🍽️',
    isUnlocked: (s) => s.mealsTotal >= 1,
    progress: (s) => ({ current: Math.min(s.mealsTotal, 1), target: 1 }),
  },
  {
    id: 'week-warrior',
    title: 'Week Warrior',
    description: 'Log meals on 7 different days',
    emoji: '📅',
    isUnlocked: (s) => s.activeDays >= 7,
    progress: (s) => ({ current: Math.min(s.activeDays, 7), target: 7 }),
  },
  {
    id: 'streak-3',
    title: 'On Fire',
    description: 'Hit a 3-day logging streak',
    emoji: '🔥',
    isUnlocked: (s) => s.streak >= 3,
    progress: (s) => ({ current: Math.min(s.streak, 3), target: 3 }),
  },
  {
    id: 'streak-7',
    title: 'Unstoppable',
    description: 'Hit a 7-day logging streak',
    emoji: '⚡',
    isUnlocked: (s) => s.streak >= 7,
    progress: (s) => ({ current: Math.min(s.streak, 7), target: 7 }),
  },
  {
    id: 'streak-30',
    title: 'Habit Master',
    description: 'Hit a 30-day logging streak',
    emoji: '🏆',
    isUnlocked: (s) => s.streak >= 30,
    progress: (s) => ({ current: Math.min(s.streak, 30), target: 30 }),
  },
  {
    id: 'meals-10',
    title: 'Meal Machine',
    description: 'Log 10 meals',
    emoji: '📈',
    isUnlocked: (s) => s.mealsTotal >= 10,
    progress: (s) => ({ current: Math.min(s.mealsTotal, 10), target: 10 }),
  },
  {
    id: 'meals-100',
    title: 'Century',
    description: 'Log 100 meals',
    emoji: '💯',
    isUnlocked: (s) => s.mealsTotal >= 100,
    progress: (s) => ({ current: Math.min(s.mealsTotal, 100), target: 100 }),
  },
  {
    id: 'hydration',
    title: 'Hydration Hero',
    description: 'Drink 2 liters of water (all time)',
    emoji: '💧',
    isUnlocked: (s) => s.waterTotal >= 2000,
    progress: (s) => ({ current: Math.min(Math.round(s.waterTotal), 2000), target: 2000 }),
  },
  {
    id: 'water-day',
    title: 'Quench Quest',
    description: 'Log water on 5 different days',
    emoji: '🥤',
    isUnlocked: (s) => s.waterDays >= 5,
    progress: (s) => ({ current: Math.min(s.waterDays, 5), target: 5 }),
  },
  {
    id: 'weight-3',
    title: 'Tracking Pro',
    description: 'Log your weight 3 times',
    emoji: '⚖️',
    isUnlocked: (s) => s.weightLogs >= 3,
    progress: (s) => ({ current: Math.min(s.weightLogs, 3), target: 3 }),
  },
  {
    id: 'photo-1',
    title: 'Picture Perfect',
    description: 'Add your first progress photo',
    emoji: '📸',
    isUnlocked: (s) => s.photos >= 1,
    progress: (s) => ({ current: Math.min(s.photos, 1), target: 1 }),
  },
  {
    id: 'goal-set',
    title: 'All In',
    description: 'Complete your profile setup',
    emoji: '🎯',
    isUnlocked: (_s, p) => Boolean(p && p.height_cm > 0 && p.current_weight_kg > 0),
    progress: (_s, p) => ({
      current: p && p.height_cm > 0 && p.current_weight_kg > 0 ? 1 : 0,
      target: 1,
    }),
  },
];

export function unlockedCount(stats: DemoStats, profile: Profile | null): number {
  return ACHIEVEMENTS.filter((a) => a.isUnlocked(stats, profile)).length;
}