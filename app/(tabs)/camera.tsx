import { useState } from 'react';
import { StyleSheet, View, Text, Pressable, ScrollView, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Image } from 'expo-image';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@/lib/theme-context';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { SegmentedControl } from '@/components/SegmentedControl';
import { radius, spacing, typography } from '@/lib/theme';
import { analyzeFoodImage, createMeal } from '@/lib/services';
import type { FoodItem, MealType, AIAnalysisResult } from '@/lib/types';
import { Camera, Image as ImageIcon, Loader, Sparkles, Check, X, Plus, Minus } from 'lucide-react-native';

type Phase = 'idle' | 'analyzing' | 'review' | 'saving';

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

function getMealTypeByTime(): MealType {
  const hour = new Date().getHours();
  if (hour < 11) return 'breakfast';
  if (hour < 15) return 'lunch';
  if (hour < 21) return 'dinner';
  return 'snacks';
}

export default function CameraScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [phase, setPhase] = useState<Phase>('idle');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [mealType, setMealType] = useState<MealType>(getMealTypeByTime());
  const [error, setError] = useState<string | null>(null);

  const pickImage = async (fromCamera: boolean) => {
    setError(null);
    try {
      let result;
      if (fromCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          setError('Camera permission denied. Enable it in Settings or choose from gallery.');
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          quality: 0.8,
          base64: true,
        });
      } else {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.8,
          base64: true,
        });
      }

      if (result.canceled || !result.assets?.[0]) return;

      const asset = result.assets[0];
      setImageUri(asset.uri);
      setPhase('analyzing');

      let base64 = asset.base64 ?? null;
      if (!base64 && asset.uri) {
        try {
          base64 = await FileSystem.readAsStringAsync(asset.uri, { encoding: 'base64' });
        } catch {
          setError('Failed to read image data');
          setPhase('idle');
          return;
        }
      }

      if (!base64) {
        setError('Failed to read image data');
        setPhase('idle');
        return;
      }

      const dataUri = `data:image/jpeg;base64,${base64}`;
      const aiResult = await analyzeFoodImage(dataUri);
      setAnalysis(aiResult);
      setFoods(aiResult.foods);
      setPhase('review');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to analyze image';
      setError(msg);
      setPhase('idle');
    }
  };

  const updateFood = (index: number, field: keyof FoodItem, value: string | number) => {
    setFoods((prev) => {
      const next = [...prev];
      const numFields: (keyof FoodItem)[] = ['portion_size', 'calories', 'protein', 'carbs', 'fat', 'confidence'];
      next[index] = {
        ...next[index],
        [field]: numFields.includes(field) ? parseFloat(String(value)) || 0 : value,
      };
      return next;
    });
  };

  const addFood = () => {
    setFoods((prev) => [...prev, { name: '', portion_size: 100, portion_unit: 'g', calories: 0, protein: 0, carbs: 0, fat: 0, confidence: 1 }]);
  };

  const removeFood = (index: number) => {
    setFoods((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (foods.length === 0) {
      setError('Add at least one food before saving.');
      return;
    }
    if (foods.some((f) => !f.name.trim())) {
      setError('Please give every food a name.');
      return;
    }
    setPhase('saving');
    setError(null);
    try {
      await createMeal(mealType, 'ai', foods, imageUri || '', analysis?.overall_confidence || 0);
      queryClient.invalidateQueries({ queryKey: ['meals', todayISO()] });
      queryClient.invalidateQueries({ queryKey: ['demo-stats'] });
      reset();
      router.push('/(tabs)/home');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to save meal';
      setError(msg);
      setPhase('review');
    }
  };

  const reset = () => {
    setPhase('idle');
    setImageUri(null);
    setAnalysis(null);
    setFoods([]);
    setError(null);
    setMealType(getMealTypeByTime());
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.title, { color: colors.text }]}>AI Food Scanner</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Snap a photo and let AI estimate calories & macros</Text>

      {error ? (
        <View style={[styles.errorBox, { backgroundColor: colors.error + '15', borderColor: colors.error + '30' }]}>
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        </View>
      ) : null}

      {phase === 'idle' && (
        <View style={styles.idleContent}>
          <View style={[styles.scanArea, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
            <View style={[styles.scanIcon, { backgroundColor: colors.primarySoft }]}>
              <Sparkles size={32} color={colors.primary} />
            </View>
            <Text style={[styles.scanTitle, { color: colors.text }]}>Ready to scan</Text>
            <Text style={[styles.scanDesc, { color: colors.textSecondary }]}>Take a photo or upload from gallery</Text>
          </View>

          <Button label="Take Photo" onPress={() => pickImage(true)} size="lg" icon={<Camera size={20} color="#fff" />} />
          <Button label="Upload Image" onPress={() => pickImage(false)} variant="secondary" size="lg" icon={<ImageIcon size={20} color={colors.text} />} />
          <Text style={[styles.hint, { color: colors.textTertiary }]}>Tip: Include the whole plate for best accuracy. Analysis runs in the cloud — demo mode can log manually from Search.</Text>
        </View>
      )}

      {phase === 'analyzing' && (
        <View style={styles.analyzingContent}>
          <View style={[styles.imagePreview, { borderColor: colors.border, backgroundColor: colors.bgCard }]}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.previewImage} contentFit="cover" transition={200} />
            ) : (
              <View style={styles.imageWrap}>
                <ImageIcon size={48} color={colors.textSecondary} />
              </View>
            )}
          </View>
          <View style={styles.analyzingInfo}>
            <Loader size={28} color={colors.primary} />
            <Text style={[styles.analyzingText, { color: colors.text }]}>Analyzing…</Text>
            <Text style={[styles.analyzingSubtext, { color: colors.textSecondary }]}>AI is identifying foods and estimating calories</Text>
          </View>
        </View>
      )}

      {(phase === 'review' || phase === 'saving') && (
        <View style={styles.reviewContent}>
          <View style={styles.reviewHeader}>
            <View>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>AI Results</Text>
              {analysis && (
                <View style={styles.confidenceRow}>
                  <View
                    style={[
                      styles.confidenceBadge,
                      { backgroundColor: (analysis.overall_confidence > 0.7 ? colors.success : analysis.overall_confidence > 0.4 ? colors.warning : colors.error) + '18' },
                    ]}
                  >
                    <Text
                      style={[
                        styles.confidenceText,
                        { color: analysis.overall_confidence > 0.7 ? colors.success : analysis.overall_confidence > 0.4 ? colors.warning : colors.error },
                      ]}
                    >
                      {Math.round(analysis.overall_confidence * 100)}% confidence
                    </Text>
                  </View>
                </View>
              )}
            </View>
            <Pressable onPress={reset} style={styles.closeBtn} hitSlop={8} accessibilityLabel="Close">
              <X size={20} color={colors.textSecondary} />
            </Pressable>
          </View>

          {imageUri ? (
            <View style={[styles.thumbPreview, { borderColor: colors.border }]}>
              <Image source={{ uri: imageUri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
            </View>
          ) : null}

          {analysis?.meal_description ? <Text style={[styles.description, { color: colors.textSecondary }]}>{analysis.meal_description}</Text> : null}

          <View style={styles.mealTypeRow}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Meal Type</Text>
            <SegmentedControl
              segments={[
                { label: 'Breakfast', value: 'breakfast' },
                { label: 'Lunch', value: 'lunch' },
                { label: 'Dinner', value: 'dinner' },
                { label: 'Snack', value: 'snacks' },
              ]}
              selectedValue={mealType}
              onSelect={(v) => setMealType(v as MealType)}
            />
          </View>

          <Text style={[styles.label, { color: colors.textSecondary, marginTop: spacing.base }]}>Detected Foods ({foods.length})</Text>

          {foods.map((food, i) => (
            <Card key={i} style={styles.foodCard}>
              <View style={styles.foodHeader}>
                <TextInput
                  style={[styles.foodName, { color: colors.text }]}
                  value={food.name}
                  onChangeText={(v) => updateFood(i, 'name', v)}
                  placeholder="Food name"
                  placeholderTextColor={colors.textTertiary}
                  accessibilityLabel={`Food ${i + 1} name`}
                />
                <Pressable onPress={() => removeFood(i)} style={styles.removeBtn} hitSlop={8} accessibilityLabel="Remove food">
                  <Minus size={16} color={colors.error} />
                </Pressable>
              </View>

              <View style={styles.foodGrid}>
                <View style={styles.foodField}>
                  <Text style={[styles.fieldLabel, { color: colors.textTertiary }]}>Portion</Text>
                  <View style={styles.fieldRow}>
                    <TextInput
                      style={[styles.fieldInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgGlassLight }]}
                      value={String(food.portion_size)}
                      onChangeText={(v) => updateFood(i, 'portion_size', v)}
                      keyboardType="numeric"
                      accessibilityLabel="Portion size"
                    />
                    <Text style={[styles.fieldUnit, { color: colors.textSecondary }]}>{food.portion_unit}</Text>
                  </View>
                </View>
                <View style={styles.foodField}>
                  <Text style={[styles.fieldLabel, { color: colors.textTertiary }]}>Calories</Text>
                  <TextInput
                    style={[styles.fieldInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgGlassLight }]}
                    value={String(food.calories)}
                    onChangeText={(v) => updateFood(i, 'calories', v)}
                    keyboardType="numeric"
                  />
                </View>
              </View>
              <View style={styles.foodGrid}>
                <View style={styles.foodField}>
                  <Text style={[styles.fieldLabel, { color: colors.protein }]}>Protein (g)</Text>
                  <TextInput
                    style={[styles.fieldInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgGlassLight }]}
                    value={String(food.protein)}
                    onChangeText={(v) => updateFood(i, 'protein', v)}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.foodField}>
                  <Text style={[styles.fieldLabel, { color: colors.carbs }]}>Carbs (g)</Text>
                  <TextInput
                    style={[styles.fieldInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgGlassLight }]}
                    value={String(food.carbs)}
                    onChangeText={(v) => updateFood(i, 'carbs', v)}
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.foodField}>
                  <Text style={[styles.fieldLabel, { color: colors.fat }]}>Fat (g)</Text>
                  <TextInput
                    style={[styles.fieldInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgGlassLight }]}
                    value={String(food.fat)}
                    onChangeText={(v) => updateFood(i, 'fat', v)}
                    keyboardType="numeric"
                  />
                </View>
              </View>
            </Card>
          ))}

          <Pressable
            onPress={addFood}
            style={[styles.addFoodBtn, { borderColor: colors.border, backgroundColor: colors.bgGlassLight }]}
            accessibilityRole="button"
          >
            <Plus size={18} color={colors.primary} />
            <Text style={[styles.addFoodText, { color: colors.primary }]}>Add food manually</Text>
          </Pressable>

          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>Total</Text>
            <Text style={[styles.totalValue, { color: colors.text }]}>{foods.reduce((s, f) => s + f.calories, 0)} kcal</Text>
          </View>

          <Button label="Log Meal" onPress={handleSave} loading={phase === 'saving'} size="lg" icon={<Check size={20} color="#fff" />} style={styles.saveBtn} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.base, paddingBottom: spacing.xxxl },
  title: { ...typography.heading, fontWeight: '700' },
  subtitle: { ...typography.body, marginTop: spacing.xs, marginBottom: spacing.xl },
  errorBox: { padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.md, borderWidth: 1 },
  errorText: { ...typography.small },
  hint: { ...typography.small, textAlign: 'center', marginTop: spacing.sm },
  idleContent: { gap: spacing.md },
  scanArea: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl + spacing.xl,
    borderRadius: radius.xl,
    borderWidth: 2,
    borderStyle: 'dashed',
    marginBottom: spacing.xl,
  },
  scanIcon: { width: 72, height: 72, borderRadius: radius.xl, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  scanTitle: { ...typography.subheading, fontWeight: '700' },
  scanDesc: { ...typography.small, marginTop: spacing.xs, textAlign: 'center' },
  analyzingContent: { alignItems: 'center', paddingVertical: spacing.xl },
  imagePreview: { width: 220, height: 220, borderRadius: radius.xl, borderWidth: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginBottom: spacing.xl },
  previewImage: { width: '100%', height: '100%' },
  imageWrap: { alignItems: 'center' },
  analyzingInfo: { alignItems: 'center', gap: spacing.md },
  analyzingText: { ...typography.subheading, fontWeight: '600' },
  analyzingSubtext: { ...typography.small, textAlign: 'center' },
  reviewContent: { gap: spacing.sm },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  sectionTitle: { ...typography.subheading, fontWeight: '700' },
  confidenceRow: { flexDirection: 'row', marginTop: spacing.xs },
  confidenceBadge: { paddingHorizontal: spacing.md, paddingVertical: 4, borderRadius: radius.pill },
  confidenceText: { ...typography.micro, fontWeight: '700' },
  closeBtn: { padding: spacing.xs },
  thumbPreview: { height: 180, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1 },
  description: { ...typography.body, marginBottom: spacing.md },
  mealTypeRow: { gap: spacing.sm },
  label: { ...typography.small, fontWeight: '600' },
  foodCard: { marginBottom: spacing.sm },
  foodHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  foodName: { ...typography.bodyMedium, fontWeight: '600', flex: 1, fontSize: 15 },
  removeBtn: { padding: spacing.xs },
  foodGrid: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  foodField: { flex: 1 },
  fieldLabel: { ...typography.micro, marginBottom: 4 },
  fieldRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  fieldInput: {
    ...typography.small,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    flex: 1,
    fontSize: 13,
  },
  fieldUnit: { ...typography.small },
  addFoodBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginTop: spacing.sm,
  },
  addFoodText: { ...typography.small, fontWeight: '600' },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  totalLabel: { ...typography.bodyMedium, fontWeight: '600' },
  totalValue: { ...typography.numberSmall, fontSize: 22 },
  saveBtn: { marginTop: spacing.sm },
});
