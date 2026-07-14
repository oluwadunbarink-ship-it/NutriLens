import { supabase } from './supabase';
import type {
  Meal, FoodItem, WeightEntry, ProgressPhoto, Goal,
  WaterIntake, MealType, MealSource, AIAnalysisResult, Profile,
} from './types';

function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

async function getUserId(): Promise<string> {
  const { data } = await supabase.auth.getUser();
  return data.user?.id || '';
}

// ============ MEALS ============

export async function fetchMealsForDate(date: string): Promise<Meal[]> {
  const start = `${date}T00:00:00`;
  const end = `${date}T23:59:59`;
  const { data, error } = await supabase
    .from('meals')
    .select('*, foods(*)')
    .gte('logged_at', start)
    .lte('logged_at', end)
    .order('logged_at', { ascending: true });
  if (error) throw error;
  return (data || []) as Meal[];
}

export async function fetchMealsForRange(startDate: string, endDate: string): Promise<Meal[]> {
  const { data, error } = await supabase
    .from('meals')
    .select('*, foods(*)')
    .gte('logged_at', `${startDate}T00:00:00`)
    .lte('logged_at', `${endDate}T23:59:59`)
    .order('logged_at', { ascending: true });
  if (error) throw error;
  return (data || []) as Meal[];
}

export async function createMeal(
  mealType: MealType,
  source: MealSource,
  foods: FoodItem[],
  imageUrl = '',
  aiConfidence = 0
): Promise<Meal> {
  const totalCalories = foods.reduce((s, f) => s + f.calories, 0);
  const totalProtein = foods.reduce((s, f) => s + f.protein, 0);
  const totalCarbs = foods.reduce((s, f) => s + f.carbs, 0);
  const totalFat = foods.reduce((s, f) => s + f.fat, 0);

  const { data: meal, error } = await supabase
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
    const { error: foodError } = await supabase.from('foods').insert(foodInserts);
    if (foodError) throw foodError;
  }

  await updateStreak();
  return meal as Meal;
}

export async function deleteMeal(id: string): Promise<void> {
  const { error } = await supabase.from('meals').delete().eq('id', id);
  if (error) throw error;
}

// ============ WATER ============

export async function fetchWaterForDate(date: string): Promise<WaterIntake[]> {
  const start = `${date}T00:00:00`;
  const end = `${date}T23:59:59`;
  const { data, error } = await supabase
    .from('water_intake')
    .select('*')
    .gte('logged_at', start)
    .lte('logged_at', end)
    .order('logged_at', { ascending: true });
  if (error) throw error;
  return (data || []) as WaterIntake[];
}

export async function addWater(amountMl: number): Promise<WaterIntake> {
  const { data, error } = await supabase
    .from('water_intake')
    .insert({ amount_ml: amountMl })
    .select()
    .single();
  if (error) throw error;
  return data as WaterIntake;
}

export async function removeWater(id: string): Promise<void> {
  const { error } = await supabase.from('water_intake').delete().eq('id', id);
  if (error) throw error;
}

// ============ WEIGHTS ============

export async function fetchWeights(days = 90): Promise<WeightEntry[]> {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  const { data, error } = await supabase
    .from('weights')
    .select('*')
    .gte('logged_at', start.toISOString())
    .lte('logged_at', end.toISOString())
    .order('logged_at', { ascending: true });
  if (error) throw error;
  return (data || []) as WeightEntry[];
}

export async function addWeight(
  weightKg: number,
  bodyFatPct?: number,
  muscleMassKg?: number,
  visceralFatLevel?: number
): Promise<WeightEntry> {
  const { data, error } = await supabase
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
  await supabase.from('profiles').update({ current_weight_kg: weightKg }).eq('id', uid);
  return data as WeightEntry;
}

export async function deleteWeight(id: string): Promise<void> {
  const { error } = await supabase.from('weights').delete().eq('id', id);
  if (error) throw error;
}

// ============ PROGRESS PHOTOS ============

export async function fetchProgressPhotos(): Promise<ProgressPhoto[]> {
  const { data, error } = await supabase
    .from('progress_photos')
    .select('*')
    .order('taken_at', { ascending: false });
  if (error) throw error;
  return (data || []) as ProgressPhoto[];
}

export async function addProgressPhoto(imageUrl: string, weightAtTime?: number): Promise<ProgressPhoto> {
  const { data, error } = await supabase
    .from('progress_photos')
    .insert({ image_url: imageUrl, weight_at_time_kg: weightAtTime ?? null })
    .select()
    .single();
  if (error) throw error;
  return data as ProgressPhoto;
}

export async function deleteProgressPhoto(id: string): Promise<void> {
  const { error } = await supabase.from('progress_photos').delete().eq('id', id);
  if (error) throw error;
}

// ============ GOALS ============

export async function fetchActiveGoal(): Promise<Goal | null> {
  const { data, error } = await supabase
    .from('goals')
    .select('*')
    .eq('active', true)
    .order('created_at', { ascending: false })
    .maybeSingle();
  if (error) throw error;
  return data as Goal | null;
}

export async function fetchAllGoals(): Promise<Goal[]> {
  const { data, error } = await supabase
    .from('goals')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []) as Goal[];
}

export async function createGoal(
  goal: Pick<Goal, 'goal_type' | 'target_weight_kg' | 'target_date' | 'calorie_target' | 'protein_target' | 'carb_target' | 'fat_target' | 'water_goal_ml'>
): Promise<Goal> {
  await supabase.from('goals').update({ active: false }).eq('active', true);

  const { data, error } = await supabase
    .from('goals')
    .insert({ ...goal, active: true })
    .select()
    .single();
  if (error) throw error;

  const uid = await getUserId();
  await supabase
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
}

// ============ PROFILE ============

export async function fetchProfile(): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

export async function updateProfile(updates: Partial<Profile>): Promise<void> {
  const uid = await getUserId();
  const { error } = await supabase.from('profiles').update(updates).eq('id', uid);
  if (error) throw error;
}

// ============ STREAK ============

async function updateStreak(): Promise<void> {
  const today = todayISO();
  const { data: profile } = await supabase.from('profiles').select('*').maybeSingle();
  if (!profile) return;

  const lastLog = profile.last_log_date;
  if (lastLog === today) return;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  const newStreak = lastLog === yesterdayStr ? (profile.streak_count || 0) + 1 : 1;

  await supabase
    .from('profiles')
    .update({ streak_count: newStreak, last_log_date: today })
    .eq('id', profile.id);
}

// ============ AI ANALYSIS ============

export async function analyzeFoodImage(base64Image: string): Promise<AIAnalysisResult> {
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
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
  const { data, error } = await supabase.storage.from(bucket).upload(fileName, {
    uri,
    type: 'image/jpeg',
  } as any);

  if (error) throw error;

  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);
  return urlData.publicUrl;
}

// ============ EXPORT ============

export async function exportUserData(): Promise<string> {
  const userId = await getUserId();
  if (!userId) throw new Error('Not authenticated');

  const [meals, weights, photos, goals, water] = await Promise.all([
    supabase.from('meals').select('*, foods(*)').order('logged_at', { ascending: true }),
    supabase.from('weights').select('*').order('logged_at', { ascending: true }),
    supabase.from('progress_photos').select('*').order('taken_at', { ascending: true }),
    supabase.from('goals').select('*').order('created_at', { ascending: true }),
    supabase.from('water_intake').select('*').order('logged_at', { ascending: true }),
  ]);

  return JSON.stringify({
    exportedAt: new Date().toISOString(),
    userId,
    meals: meals.data,
    weights: weights.data,
    photos: photos.data,
    goals: goals.data,
    waterIntake: water.data,
  }, null, 2);
}

// ============ DELETE ACCOUNT ============

export async function deleteAccount(): Promise<void> {
  const userId = await getUserId();
  if (!userId) return;

  await Promise.all([
    supabase.from('meals').delete().eq('user_id', userId),
    supabase.from('weights').delete().eq('user_id', userId),
    supabase.from('progress_photos').delete().eq('user_id', userId),
    supabase.from('goals').delete().eq('user_id', userId),
    supabase.from('water_intake').delete().eq('user_id', userId),
    supabase.from('profiles').delete().eq('id', userId),
  ]);

  await supabase.auth.signOut();
}
