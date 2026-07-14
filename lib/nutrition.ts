import type { GoalType, ActivityLevel, Gender } from './types';

// Mifflin-St Jeor Equation for BMR
export function calculateBMR(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  if (gender === 'male') return Math.round(base + 5);
  if (gender === 'female') return Math.round(base - 161);
  return Math.round(base - 78);
}

const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export function calculateTDEE(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender,
  activity: ActivityLevel
): number {
  const bmr = calculateBMR(weightKg, heightCm, age, gender);
  return Math.round(bmr * ACTIVITY_FACTORS[activity]);
}

export interface MacroTargets {
  calorieTarget: number;
  proteinTarget: number;
  carbTarget: number;
  fatTarget: number;
  waterGoalMl: number;
}

export function calculateTargets(
  goalType: GoalType,
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender,
  activity: ActivityLevel
): MacroTargets {
  const tdee = calculateTDEE(weightKg, heightCm, age, gender, activity);
  let calorieTarget = tdee;

  if (goalType === 'lose_fat') calorieTarget = Math.round(tdee * 0.8);
  else if (goalType === 'build_muscle') calorieTarget = Math.round(tdee * 1.1);

  const proteinPerKg = goalType === 'build_muscle' ? 2.0 : goalType === 'lose_fat' ? 1.8 : 1.6;
  const proteinTarget = Math.round(weightKg * proteinPerKg);
  const proteinCalories = proteinTarget * 4;
  const fatCalories = Math.round(calorieTarget * 0.25);
  const fatTarget = Math.round(fatCalories / 9);
  const carbCalories = calorieTarget - proteinCalories - fatCalories;
  const carbTarget = Math.round(carbCalories / 4);
  const waterGoalMl = Math.round(weightKg * 35);

  return {
    calorieTarget: Math.max(1200, calorieTarget),
    proteinTarget,
    carbTarget: Math.max(0, carbTarget),
    fatTarget,
    waterGoalMl,
  };
}

export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  if (heightM <= 0) return 0;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

export function kgToLbs(kg: number): number {
  return Math.round(kg * 2.20462 * 10) / 10;
}

export function lbsToKg(lbs: number): number {
  return Math.round((lbs / 2.20462) * 10) / 10;
}

export function cmToInches(cm: number): number {
  return Math.round((cm / 2.54) * 10) / 10;
}

export function inchesToCm(inches: number): number {
  return Math.round(inches * 2.54 * 10) / 10;
}

export function mlToFlOz(ml: number): number {
  return Math.round((ml / 29.5735) * 10) / 10;
}
