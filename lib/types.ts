export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snacks';
export type MealSource = 'ai' | 'camera' | 'manual' | 'barcode' | 'voice';
export type GoalType = 'lose_fat' | 'build_muscle' | 'maintain';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Units = 'metric' | 'imperial';
export type Gender = 'male' | 'female' | 'other';

export interface Profile {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string;
  height_cm: number;
  current_weight_kg: number;
  age: number;
  gender: Gender;
  activity_level: ActivityLevel;
  goal_type: GoalType;
  calorie_target: number;
  protein_target: number;
  carb_target: number;
  fat_target: number;
  water_goal_ml: number;
  dark_mode: boolean;
  units: Units;
  streak_count: number;
  last_log_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface FoodItem {
  id?: string;
  meal_id?: string;
  name: string;
  portion_size: number;
  portion_unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  confidence: number;
}

export interface Meal {
  id: string;
  user_id: string;
  meal_type: MealType;
  source: MealSource;
  image_url: string;
  total_calories: number;
  total_protein: number;
  total_carbs: number;
  total_fat: number;
  ai_confidence: number;
  logged_at: string;
  created_at: string;
  foods?: FoodItem[];
}

export interface WeightEntry {
  id: string;
  user_id: string;
  weight_kg: number;
  body_fat_pct: number | null;
  muscle_mass_kg: number | null;
  visceral_fat_level: number | null;
  logged_at: string;
  created_at: string;
}

export interface ProgressPhoto {
  id: string;
  user_id: string;
  image_url: string;
  weight_at_time_kg: number | null;
  taken_at: string;
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  goal_type: GoalType;
  target_weight_kg: number | null;
  target_date: string | null;
  calorie_target: number;
  protein_target: number;
  carb_target: number;
  fat_target: number;
  water_goal_ml: number;
  active: boolean;
  created_at: string;
}

export interface WaterIntake {
  id: string;
  user_id: string;
  amount_ml: number;
  logged_at: string;
  created_at: string;
}

export interface AIAnalysisResult {
  foods: FoodItem[];
  total_calories: number;
  total_protein: number;
  total_carbs: number;
  total_fat: number;
  overall_confidence: number;
  meal_description: string;
}
