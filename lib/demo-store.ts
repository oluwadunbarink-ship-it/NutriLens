import { Platform } from 'react-native';
import type {
  Meal, FoodItem, WaterIntake, WeightEntry, ProgressPhoto, Goal, Profile,
  MealType, GoalType,
} from './types';

const STORAGE_KEY = 'nutrilens.demo.state.v1';
export const DEMO_USER_ID = 'demo-user';
const isWeb = Platform.OS === 'web';

export interface SavedFood {
  name: string;
  emoji?: string;
  serving_size: number;
  serving_unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface DemoState {
  profile: Profile | null;
  meals: Meal[];
  water: WaterIntake[];
  weights: WeightEntry[];
  photos: ProgressPhoto[];
  goals: Goal[];
  favorites: SavedFood[];
  recent: SavedFood[];
}

const initialState: DemoState = {
  profile: null,
  meals: [],
  water: [],
  weights: [],
  photos: [],
  goals: [],
  favorites: [],
  recent: [],
};

let memory: DemoState = { ...initialState };

function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

function loadState(): DemoState {
  if (isWeb && typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DemoState>;
        // Shallow merge but keep memory as fallback for missing keys (forward compat)
        return { ...initialState, ...parsed, ...{ profile: parsed.profile ?? memory.profile } } as DemoState;
      }
    } catch {
      // corrupt storage — fall back to memory
    }
  }
  return memory;
}

function saveState(state: DemoState): void {
  // Always keep memory in sync so native + web SSR stay consistent
  memory = state;
  if (isWeb && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage full / private mode — keep in-memory only
    }
  }
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ============ PROFILE ============

export function createDemoProfile(updates: Partial<Profile> = {}): Profile {
  const base: Profile = {
    id: DEMO_USER_ID,
    email: 'demo@nutrilens.app',
    display_name: 'Demo User',
    avatar_url: '',
    height_cm: 0,
    current_weight_kg: 0,
    age: 30,
    gender: 'male',
    activity_level: 'moderate',
    goal_type: 'lose_fat',
    calorie_target: 2000,
    protein_target: 150,
    carb_target: 200,
    fat_target: 65,
    water_goal_ml: 2500,
    dark_mode: false,
    units: 'metric',
    streak_count: 0,
    last_log_date: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  return { ...base, ...updates, updated_at: new Date().toISOString() };
}

export function getDemoProfile(): Profile | null {
  return loadState().profile;
}

export function saveDemoProfile(profile: Profile): void {
  const state = loadState();
  state.profile = profile;
  saveState(state);
}

export function touchStreak(): void {
  const state = loadState();
  const profile = state.profile;
  if (!profile) return;

  const today = todayISO();
  if (profile.last_log_date === today) return;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  const streak = profile.last_log_date === yesterdayStr ? (profile.streak_count || 0) + 1 : 1;
  state.profile = { ...profile, streak_count: streak, last_log_date: today };
  saveState(state);
}

// ============ MEALS ============

export function fetchDemoMealsForDate(date: string): Meal[] {
  return loadState().meals.filter((m) => m.logged_at.startsWith(date));
}

export function fetchDemoMealsForRange(startDate: string, endDate: string): Meal[] {
  return loadState().meals.filter((m) => {
    const day = m.logged_at.split('T')[0];
    return day >= startDate && day <= endDate;
  });
}

export function addDemoMeal(
  mealType: MealType,
  foods: FoodItem[],
  imageUrl = '',
  aiConfidence = 0
): Meal {
  const state = loadState();
  const totalCalories = foods.reduce((s, f) => s + f.calories, 0);
  const totalProtein = foods.reduce((s, f) => s + f.protein, 0);
  const totalCarbs = foods.reduce((s, f) => s + f.carbs, 0);
  const totalFat = foods.reduce((s, f) => s + f.fat, 0);

  const meal: Meal = {
    id: makeId('meal'),
    user_id: DEMO_USER_ID,
    meal_type: mealType,
    source: 'manual',
    image_url: imageUrl,
    total_calories: totalCalories,
    total_protein: Math.round(totalProtein * 10) / 10,
    total_carbs: Math.round(totalCarbs * 10) / 10,
    total_fat: Math.round(totalFat * 10) / 10,
    ai_confidence: aiConfidence,
    logged_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    foods: foods.map((f) => ({ ...f })),
  };

  state.meals.push(meal);

  // Keep a lightweight "recently eaten" list for quick re-log
  const recentFoods = foods.slice(0, 6).map((f) => ({
    name: f.name,
    serving_size: f.portion_size,
    serving_unit: f.portion_unit,
    calories: f.calories,
    protein: f.protein,
    carbs: f.carbs,
    fat: f.fat,
    emoji: inferEmoji(f.name),
  }));
  state.recent = [...recentFoods.reverse(), ...state.recent].slice(0, 12);
  saveState(state);
  touchStreak();
  return meal;
}

export function deleteDemoMeal(id: string): void {
  const state = loadState();
  state.meals = state.meals.filter((m) => m.id !== id);
  saveState(state);
}

// Lightweight emoji inference — falls back to generic plate
const EMOJI_MAP: Record<string, string> = {
  chicken: '🍗',
  salmon: '🐟',
  tuna: '🐟',
  shrimp: '🦐',
  beef: '🥩',
  steak: '🥩',
  pork: '🥓',
  egg: '🥚',
  milk: '🥛',
  cheese: '🧀',
  yogurt: '🥄',
  rice: '🍚',
  bread: '🍞',
  pasta: '🍝',
  oatmeal: '🥣',
  quinoa: '🌾',
  apple: '🍎',
  banana: '🍌',
  orange: '🍊',
  avocado: '🥑',
  broccoli: '🥦',
  spinach: '🥬',
  carrot: '🥕',
  tomato: '🍅',
  potato: '🍟',
  almond: '🌰',
  peanut: '🥜',
  chocolate: '🍫',
  coffee: '☕',
  tea: '🍵',
  water: '💧',
  burger: '🍔',
  pizza: '🍕',
  sushi: '🍣',
};

export function inferEmoji(name: string): string | undefined {
  const lower = name.toLowerCase();
  for (const [keyword, emoji] of Object.entries(EMOJI_MAP)) {
    if (lower.includes(keyword)) return emoji;
  }
  return '🍽️';
}

// Back-compat alias — some older callers import `ciEmoji`
export const ciEmoji = inferEmoji;

// ============ WATER ============

export function fetchDemoWaterForDate(date: string): WaterIntake[] {
  return loadState().water.filter((w) => w.logged_at.startsWith(date));
}

export function getDemoAllWater(): WaterIntake[] {
  return loadState().water;
}

export function addDemoWater(amountMl: number): WaterIntake {
  const state = loadState();
  const entry: WaterIntake = {
    id: makeId('water'),
    user_id: DEMO_USER_ID,
    amount_ml: amountMl,
    logged_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  };
  state.water.push(entry);
  saveState(state);
  return entry;
}

export function removeDemoWater(id: string): void {
  const state = loadState();
  state.water = state.water.filter((w) => w.id !== id);
  saveState(state);
}

// ============ WEIGHTS ============

export function fetchDemoWeights(days = 90): WeightEntry[] {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return loadState()
    .weights.filter((w) => new Date(w.logged_at) >= cutoff)
    .sort((a, b) => a.logged_at.localeCompare(b.logged_at));
}

export function addDemoWeight(
  weightKg: number,
  bodyFatPct?: number,
  muscleMassKg?: number,
  visceralFatLevel?: number
): WeightEntry {
  const state = loadState();
  const entry: WeightEntry = {
    id: makeId('weight'),
    user_id: DEMO_USER_ID,
    weight_kg: weightKg,
    body_fat_pct: bodyFatPct ?? null,
    muscle_mass_kg: muscleMassKg ?? null,
    visceral_fat_level: visceralFatLevel ?? null,
    logged_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  };
  state.weights.push(entry);
  // Keep profile weight in sync
  if (state.profile) {
    state.profile = { ...state.profile, current_weight_kg: weightKg, updated_at: new Date().toISOString() };
  }
  saveState(state);
  return entry;
}

export function deleteDemoWeight(id: string): void {
  const state = loadState();
  state.weights = state.weights.filter((w) => w.id !== id);
  saveState(state);
}

// ============ PROGRESS PHOTOS ============

export function fetchDemoPhotos(): ProgressPhoto[] {
  return [...loadState().photos].sort((a, b) => b.taken_at.localeCompare(a.taken_at));
}

export function addDemoPhoto(imageUrl: string, weightAtTime?: number): ProgressPhoto {
  const state = loadState();
  const photo: ProgressPhoto = {
    id: makeId('photo'),
    user_id: DEMO_USER_ID,
    image_url: imageUrl,
    weight_at_time_kg: weightAtTime ?? null,
    taken_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
  };
  state.photos.push(photo);
  saveState(state);
  return photo;
}

export function deleteDemoPhoto(id: string): void {
  const state = loadState();
  state.photos = state.photos.filter((p) => p.id !== id);
  saveState(state);
}

// ============ GOALS ============

export function fetchDemoActiveGoal(): Goal | null {
  return loadState().goals.find((g) => g.active) || null;
}

export function fetchDemoAllGoals(): Goal[] {
  return [...loadState().goals].sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function createDemoGoal(goal: Omit<Goal, 'id' | 'user_id' | 'created_at' | 'active'>): Goal {
  const state = loadState();
  state.goals = state.goals.map((g) => ({ ...g, active: false }));
  const created: Goal = {
    ...goal,
    id: makeId('goal'),
    user_id: DEMO_USER_ID,
    active: true,
    created_at: new Date().toISOString(),
  };
  state.goals.push(created);
  saveState(state);
  return created;
}

// ============ FAVORITES & RECENT ============

export function getDemoFavorites(): SavedFood[] {
  return loadState().favorites;
}

export function isDemoFavorite(name: string): boolean {
  return loadState().favorites.some((f) => f.name.toLowerCase() === name.toLowerCase());
}

export function toggleDemoFavorite(food: SavedFood): boolean {
  const state = loadState();
  const idx = state.favorites.findIndex((f) => f.name.toLowerCase() === food.name.toLowerCase());
  if (idx >= 0) {
    state.favorites.splice(idx, 1);
  } else {
    state.favorites.unshift(food);
  }
  saveState(state);
  return idx < 0;
}

export function getDemoRecent(): SavedFood[] {
  return loadState().recent;
}

export function recordDemoRecent(food: SavedFood): void {
  const state = loadState();
  const idx = state.recent.findIndex((f) => f.name.toLowerCase() === food.name.toLowerCase());
  if (idx >= 0) state.recent.splice(idx, 1);
  state.recent = [food, ...state.recent].slice(0, 12);
  saveState(state);
}

// ============ MISC ============

export function getDemoStats() {
  const state = loadState();
  const seenDays = new Set(state.meals.map((m) => m.logged_at.split('T')[0]));
  const waterTally = state.water.reduce((s, w) => s + w.amount_ml, 0);
  return {
    mealsTotal: state.meals.length,
    activeDays: seenDays.size,
    streak: state.profile?.streak_count || 0,
    weightLogs: state.weights.length,
    photos: state.photos.length,
    waterTotal: waterTally,
    waterDays: new Set(state.water.map((w) => w.logged_at.split('T')[0])).size,
  };
}

export function resetDemo(): void {
  memory = { ...initialState };
  if (isWeb && typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }
}

export function getGoalTypeLabel(type: GoalType): string {
  if (type === 'lose_fat') return 'Lose Fat';
  if (type === 'build_muscle') return 'Build Muscle';
  return 'Maintain';
}
