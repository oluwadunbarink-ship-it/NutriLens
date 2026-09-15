import { supabase, isSupabaseConfigured } from './supabase';
import * as demo from './demo-store';
import type {
  Meal, FoodItem, WeightEntry, ProgressPhoto, Goal,
  WaterIntake, MealType, MealSource, AIAnalysisResult, Profile,
} from './types';

// Typed as `any` because the Supabase client is untyped until `supabase gen types` is run.
// This keeps `tsc` happy while preserving runtime behavior in both demo and real mode.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db: any = supabase;

function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

async function getUserId(): Promise<string> {
  if (!isSupabaseConfigured) return demo.DEMO_USER_ID;
  try {
    const { data } = await db.from('profiles').select('id').maybeSingle();
    return (data as { id: string } | null)?.id || demo.DEMO_USER_ID;
  } catch {
    return demo.DEMO_USER_ID;
  }
}

async function withDemoFallback<T>(
  supabaseFn: () => Promise<T>,
  demoFn: () => T | Promise<T>
): Promise<T> {
  if (!isSupabaseConfigured) return demoFn();
  try {
    return await supabaseFn();
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    console.warn('[NutriLens] Supabase call failed, using local demo data:', msg);
    return demoFn();
  }
}

// ============ MEALS ============

export async function fetchMealsForDate(date: string): Promise<Meal[]> {
  return withDemoFallback(
    async () => {
      const start = `${date}T00:00:00`;
      const end = `${date}T23:59:59`;
      const { data, error } = await db
        .from('meals')
        .select('*, foods(*)')
        .gte('logged_at', start)
        .lte('logged_at', end)
        .order('logged_at', { ascending: true });
      if (error) throw error;
      return (data || []) as Meal[];
    },
    () => demo.fetchDemoMealsForDate(date)
  );
}

export async function fetchMealsForRange(startDate: string, endDate: string): Promise<Meal[]> {
  return withDemoFallback(
    async () => {
      const { data, error } = await db
        .from('meals')
        .select('*, foods(*)')
        .gte('logged_at', `${startDate}T00:00:00`)
        .lte('logged_at', `${endDate}T23:59:59`)
        .order('logged_at', { ascending: true });
      if (error) throw error;
      return (data || []) as Meal[];
    },
    () => demo.fetchDemoMealsForRange(startDate, endDate)
  );
}

export async function createMeal(
  mealType: MealType,
  source: MealSource,
  foods: FoodItem[],
  imageUrl = '',
  aiConfidence = 0
): Promise<Meal> {
  return withDemoFallback(
    async () => {
      const totalCalories = foods.reduce((s, f) => s + f.calories, 0);
      const totalProtein = foods.reduce((s, f) => s + f.protein, 0);
      const totalCarbs = foods.reduce((s, f) => s + f.carbs, 0);
      const totalFat = foods.reduce((s, f) => s + f.fat, 0);

      const { data: meal, error } = await db
        .from('meals')
        .insert({
          meal_type: mealType,
          source,
          image_url: imageUrl,
          total_calories: totalCalories,
          total_protein: Math.round(totalProtein * 10) / 10,
          total_carbs: Math.round(totalCarbs * 10) / 10,
          total_fat: Math.round(totalFat * 10) / 10,
          ai_confidence: aiConfidence,
        })
        .select()
        .single();
      if (error) throw error;

      if (foods.length > 0) {
        const foodInserts = foods.map((f) => ({
          name: f.name,
          portion_size: f.portion_size,
          portion_unit: f.portion_unit,
          calories: f.calories,
          protein: Math.round(f.protein * 10) / 10,
          carbs: Math.round(f.carbs * 10) / 10,
          fat: Math.round(f.fat * 10) / 10,
          confidence: f.confidence,
          meal_id: (meal as Meal).id,
        }));
        const { error: foodError } = await db.from('foods').insert(foodInserts);
        if (foodError) throw foodError;
      }

      await updateStreak();
      return meal as Meal;
    },
    () => demo.addDemoMeal(mealType, foods, imageUrl, aiConfidence)
  );
}

export async function deleteMeal(id: string): Promise<void> {
  return withDemoFallback(
    async () => {
      const { error } = await db.from('meals').delete().eq('id', id);
      if (error) throw error;
    },
    () => demo.deleteDemoMeal(id)
  );
}

// ============ WATER ============

export async function fetchWaterForDate(date: string): Promise<WaterIntake[]> {
  return withDemoFallback(
    async () => {
      const start = `${date}T00:00:00`;
      const end = `${date}T23:59:59`;
      const { data, error } = await db
        .from('water_intake')
        .select('*')
        .gte('logged_at', start)
        .lte('logged_at', end)
        .order('logged_at', { ascending: true });
      if (error) throw error;
      return (data || []) as WaterIntake[];
    },
    () => demo.fetchDemoWaterForDate(date)
  );
}

export async function addWater(amountMl: number): Promise<WaterIntake> {
  return withDemoFallback(
    async () => {
      const { data, error } = await db
        .from('water_intake')
        .insert({ amount_ml: amountMl })
        .select()
        .single();
      if (error) throw error;
      return data as WaterIntake;
    },
    () => demo.addDemoWater(amountMl)
  );
}

export async function removeWater(id: string): Promise<void> {
  return withDemoFallback(
    async () => {
      const { error } = await db.from('water_intake').delete().eq('id', id);
      if (error) throw error;
    },
    () => demo.removeDemoWater(id)
  );
}

// ============ WEIGHTS ============

export async function fetchWeights(days = 90): Promise<WeightEntry[]> {
  return withDemoFallback(
    async () => {
      const end = new Date();
      const start = new Date();
      start.setDate(start.getDate() - days);
      const { data, error } = await db
        .from('weights')
        .select('*')
        .gte('logged_at', start.toISOString())
        .lte('logged_at', end.toISOString())
        .order('logged_at', { ascending: true });
      if (error) throw error;
      return (data || []) as WeightEntry[];
    },
    () => demo.fetchDemoWeights(days)
  );
}

export async function addWeight(
  weightKg: number,
  bodyFatPct?: number,
  muscleMassKg?: number,
  visceralFatLevel?: number
): Promise<WeightEntry> {
  return withDemoFallback(
    async () => {
      const { data, error } = await db
        .from('weights')
        .insert({
          weight_kg: weightKg,
          body_fat_pct: bodyFatPct ?? null,
          muscle_mass_kg: muscleMassKg ?? null,
          visceral_fat_level: visceralFatLevel ?? null,
        })
        .select()
        .single();
      if (error) throw error;

      const uid = await getUserId();
      await db.from('profiles').update({ current_weight_kg: weightKg }).eq('id', uid);
      return data as WeightEntry;
    },
    () => demo.addDemoWeight(weightKg, bodyFatPct, muscleMassKg, visceralFatLevel)
  );
}

export async function deleteWeight(id: string): Promise<void> {
  return withDemoFallback(
    async () => {
      const { error } = await db.from('weights').delete().eq('id', id);
      if (error) throw error;
    },
    () => demo.deleteDemoWeight(id)
  );
}

// ============ PROGRESS PHOTOS ============

export async function fetchProgressPhotos(): Promise<ProgressPhoto[]> {
  return withDemoFallback(
    async () => {
      const { data, error } = await db
        .from('progress_photos')
        .select('*')
        .order('taken_at', { ascending: false });
      if (error) throw error;
      return (data || []) as ProgressPhoto[];
    },
    () => demo.fetchDemoPhotos()
  );
}

export async function addProgressPhoto(imageUrl: string, weightAtTime?: number): Promise<ProgressPhoto> {
  return withDemoFallback(
    async () => {
      const { data, error } = await db
        .from('progress_photos')
        .insert({ image_url: imageUrl, weight_at_time_kg: weightAtTime ?? null })
        .select()
        .single();
      if (error) throw error;
      return data as ProgressPhoto;
    },
    () => demo.addDemoPhoto(imageUrl, weightAtTime)
  );
}

export async function deleteProgressPhoto(id: string): Promise<void> {
  return withDemoFallback(
    async () => {
      const { error } = await db.from('progress_photos').delete().eq('id', id);
      if (error) throw error;
    },
    () => demo.deleteDemoPhoto(id)
  );
}

// ============ GOALS ============

export async function fetchActiveGoal(): Promise<Goal | null> {
  return withDemoFallback(
    async () => {
      const { data, error } = await db
        .from('goals')
        .select('*')
        .eq('active', true)
        .order('created_at', { ascending: false })
        .maybeSingle();
      if (error) throw error;
      return data as Goal | null;
    },
    () => demo.fetchDemoActiveGoal()
  );
}

export async function fetchAllGoals(): Promise<Goal[]> {
  return withDemoFallback(
    async () => {
      const { data, error } = await db.from('goals').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []) as Goal[];
    },
    () => demo.fetchDemoAllGoals()
  );
}

export async function createGoal(
  goal: Pick<Goal, 'goal_type' | 'target_weight_kg' | 'target_date' | 'calorie_target' | 'protein_target' | 'carb_target' | 'fat_target' | 'water_goal_ml'>
): Promise<Goal> {
  return withDemoFallback(
    async () => {
      await db.from('goals').update({ active: false }).eq('active', true);

      const { data, error } = await db
        .from('goals')
        .insert({ ...goal, active: true })
        .select()
        .single();
      if (error) throw error;

      const uid = await getUserId();
      await db
        .from('profiles')
        .update({
          goal_type: goal.goal_type,
          calorie_target: goal.calorie_target,
          protein_target: goal.protein_target,
          carb_target: goal.carb_target,
          fat_target: goal.fat_target,
          water_goal_ml: goal.water_goal_ml,
        })
        .eq('id', uid);

      return data as Goal;
    },
    () => demo.createDemoGoal(goal)
  );
}

// ============ PROFILE ============

export async function fetchProfile(): Promise<Profile | null> {
  return withDemoFallback(
    async () => {
      const { data, error } = await db.from('profiles').select('*').maybeSingle();
      if (error) throw error;
      return data as Profile | null;
    },
    () => demo.getDemoProfile()
  );
}

export async function updateProfile(updates: Partial<Profile>): Promise<void> {
  const uid = await getUserId();
  return withDemoFallback(
    async () => {
      const { error } = await db.from('profiles').update(updates).eq('id', uid);
      if (error) throw error;
    },
    () => {
      const current = demo.getDemoProfile() || demo.createDemoProfile();
      demo.saveDemoProfile(demo.createDemoProfile({ ...current, ...updates }));
    }
  );
}

// ============ STREAK ============

async function updateStreak(): Promise<void> {
  if (!isSupabaseConfigured) {
    demo.touchStreak();
    return;
  }
  try {
    const today = todayISO();
    const { data: profile } = await db.from('profiles').select('*').maybeSingle();
    if (!profile) return;

    const lastLog = (profile as Profile).last_log_date;
    if (lastLog === today) return;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const newStreak = lastLog === yesterdayStr ? ((profile as Profile).streak_count || 0) + 1 : 1;

    await db
      .from('profiles')
      .update({ streak_count: newStreak, last_log_date: today })
      .eq('id', (profile as Profile).id);
  } catch {
    demo.touchStreak();
  }
}

// ============ AI ANALYSIS ============

export async function analyzeFoodImage(base64Image: string): Promise<AIAnalysisResult> {
  if (!isSupabaseConfigured) {
    throw new Error('AI food analysis is unavailable in offline demo mode. Log foods manually from the search tab.');
  }
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
  const url = `${supabaseUrl}/functions/v1/analyze-food`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${anonKey}`,
      apikey: anonKey,
    },
    body: JSON.stringify({ image: base64Image }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Analysis failed (${response.status}): ${errText}`);
  }

  const result = await response.json();
  if (result.error) throw new Error(result.error);
  return result as AIAnalysisResult;
}

// ============ IMAGE UPLOAD ============

export async function uploadImage(uri: string, bucket: string, folder: string): Promise<string> {
  if (!isSupabaseConfigured) {
    throw new Error('Image uploads require Supabase storage.');
  }
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (db as any).storage.from(bucket).upload(fileName, {
    uri,
    type: 'image/jpeg',
  } as unknown as File);

  if (error) throw error;

  const { data: urlData } = db.storage.from(bucket).getPublicUrl(data.path);
  return urlData.publicUrl;
}

// ============ EXPORT ============

export async function exportUserData(): Promise<string> {
  const userId = await getUserId();
  if (!userId) throw new Error('No profile found');

  const [meals, weights, photos, goals, water] = await Promise.all([
    fetchMealsForRange('1970-01-01', '2999-12-31'),
    fetchWeights(3650),
    fetchProgressPhotos(),
    fetchAllGoals(),
    isSupabaseConfigured
      ? db.from('water_intake').select('*').order('logged_at', { ascending: true })
      : Promise.resolve({ data: demo.getDemoAllWater(), error: null }),
  ]);

  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      userId,
      meals,
      weights,
      photos,
      goals,
      waterIntake: (water as { data: unknown }).data,
    },
    null,
    2
  );
}

// ============ DELETE ACCOUNT ============

export async function deleteAccount(): Promise<void> {
  const userId = await getUserId();

  if (!isSupabaseConfigured || !userId) {
    demo.resetDemo();
    return;
  }

  await Promise.all([
    db.from('meals').delete().eq('user_id', userId),
    db.from('weights').delete().eq('user_id', userId),
    db.from('progress_photos').delete().eq('user_id', userId),
    db.from('goals').delete().eq('user_id', userId),
    db.from('water_intake').delete().eq('user_id', userId),
    db.from('profiles').delete().eq('id', userId),
  ]);
}

// ============ FAVORITES & RECENT (demo store helpers) ============

export const getFavorites = demo.getDemoFavorites;
export const isFavorite = demo.isDemoFavorite;
export const toggleFavorite = demo.toggleDemoFavorite;
export const getRecentFoods = demo.getDemoRecent;
export const recordRecentFood = demo.recordDemoRecent;
export const getDemoStats = demo.getDemoStats;
