import { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/lib/theme-context';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { SegmentedControl } from '@/components/SegmentedControl';
import { radius, spacing, typography } from '@/lib/theme';
import { calculateTargets } from '@/lib/nutrition';
import type { Gender, ActivityLevel } from '@/lib/types';
import { createGoal } from '@/lib/services';

const ACTIVITY_OPTIONS: { label: string; value: ActivityLevel }[] = [
  { label: 'Sedentary', value: 'sedentary' },
  { label: 'Light', value: 'light' },
  { label: 'Moderate', value: 'moderate' },
  { label: 'Active', value: 'active' },
  { label: 'Very Active', value: 'very_active' },
];

export default function DetailsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { profile, updateProfile } = useAuth();

  const [gender, setGender] = useState<Gender>('male');
  const [age, setAge] = useState('30');
  const [height, setHeight] = useState('170');
  const [weight, setWeight] = useState('70');
  const [activity, setActivity] = useState<ActivityLevel>('moderate');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleComplete = async () => {
    setError(null);
    const ageNum = parseInt(age, 10);
    const heightNum = parseFloat(height);
    const weightNum = parseFloat(weight);

    if (!ageNum || !heightNum || !weightNum) {
      setError('Please fill in all fields with valid numbers');
      return;
    }

    setLoading(true);
    try {
      const goalType = profile?.goal_type || 'lose_fat';
      const targets = calculateTargets(goalType, weightNum, heightNum, ageNum, gender, activity);

      await updateProfile({
        gender,
        age: ageNum,
        height_cm: heightNum,
        current_weight_kg: weightNum,
        activity_level: activity,
        calorie_target: targets.calorieTarget,
        protein_target: targets.proteinTarget,
        carb_target: targets.carbTarget,
        fat_target: targets.fatTarget,
        water_goal_ml: targets.waterGoalMl,
      });

      await createGoal({
        goal_type: goalType,
        target_weight_kg: null,
        target_date: null,
        calorie_target: targets.calorieTarget,
        protein_target: targets.proteinTarget,
        carb_target: targets.carbTarget,
        fat_target: targets.fatTarget,
        water_goal_ml: targets.waterGoalMl,
      });

      router.replace('/(tabs)');
    } catch (e: any) {
      setError(e.message || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={colors.gradient as [string, string]} style={styles.gradient}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>About You</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Tell us about yourself to calculate your targets
            </Text>
          </View>

          <View style={[styles.form, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
            <View>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Gender</Text>
              <SegmentedControl
                segments={[
                  { label: 'Male', value: 'male' },
                  { label: 'Female', value: 'female' },
                  { label: 'Other', value: 'other' },
                ]}
                selectedValue={gender}
                onSelect={(v) => setGender(v as Gender)}
              />
            </View>

            <Input label="Age" value={age} onChangeText={setAge} placeholder="30" keyboardType="numeric" />
            <Input label="Height (cm)" value={height} onChangeText={setHeight} placeholder="170" keyboardType="numeric" />
            <Input label="Weight (kg)" value={weight} onChangeText={setWeight} placeholder="70" keyboardType="numeric" />

            <View>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Activity Level</Text>
              <SegmentedControl
                segments={ACTIVITY_OPTIONS.map((a) => ({ label: a.label, value: a.value }))}
                selectedValue={activity}
                onSelect={(v) => setActivity(v as ActivityLevel)}
              />
            </View>

            {error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}
          </View>

          <Button label="Get Started" onPress={handleComplete} loading={loading} size="lg" style={styles.completeBtn} />
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.xl, paddingVertical: spacing.xxxl },
  header: { alignItems: 'center', marginBottom: spacing.xxl },
  title: { ...typography.heading },
  subtitle: { ...typography.body, marginTop: spacing.xs, textAlign: 'center' },
  form: { borderRadius: radius.xl, borderWidth: 1, padding: spacing.xl, gap: spacing.base },
  label: { ...typography.small, fontWeight: '600', marginBottom: spacing.sm },
  error: { ...typography.small },
  completeBtn: { marginTop: spacing.xxl },
});
