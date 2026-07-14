import { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/lib/theme-context';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/Button';
import { radius, spacing, typography } from '@/lib/theme';
import type { GoalType } from '@/lib/types';
import { Flame, Dumbbell, Scale } from 'lucide-react-native';

const GOALS: { type: GoalType; title: string; desc: string; icon: any; gradient: [string, string] }[] = [
  { type: 'lose_fat', title: 'Lose Fat', desc: 'Calorie deficit with high protein', icon: Flame, gradient: ['#F87171', '#EF4444'] },
  { type: 'build_muscle', title: 'Build Muscle', desc: 'Calorie surplus with high protein', icon: Dumbbell, gradient: ['#60A5FA', '#3B82F6'] },
  { type: 'maintain', title: 'Maintain Weight', desc: 'Balanced calories and macros', icon: Scale, gradient: ['#34D399', '#10B981'] },
];

export default function GoalScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { updateProfile } = useAuth();
  const [selected, setSelected] = useState<GoalType>('lose_fat');
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    setLoading(true);
    try {
      await updateProfile({ goal_type: selected });
      router.push('/(onboarding)/details');
    } catch (e: any) {
      console.warn('Failed to save goal:', e.message);
      router.push('/(onboarding)/details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={colors.gradient as [string, string]} style={styles.gradient}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>What's your goal?</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            We'll calculate your personalized targets
          </Text>
        </View>

        <View style={styles.goals}>
          {GOALS.map((goal) => {
            const isSelected = selected === goal.type;
            const Icon = goal.icon;
            return (
              <Pressable key={goal.type} onPress={() => setSelected(goal.type)}>
                <LinearGradient
                  colors={isSelected ? goal.gradient : ['transparent', 'transparent']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[
                    styles.goalCard,
                    {
                      borderColor: isSelected ? 'transparent' : colors.border,
                      backgroundColor: isSelected ? 'transparent' : colors.bgCard,
                    },
                  ]}
                >
                  <View style={[styles.iconWrap, { backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : colors.bgGlassLight }]}>
                    <Icon size={24} color={isSelected ? '#fff' : colors.textSecondary} />
                  </View>
                  <View style={styles.goalInfo}>
                    <Text style={[styles.goalTitle, { color: isSelected ? '#fff' : colors.text }]}>{goal.title}</Text>
                    <Text style={[styles.goalDesc, { color: isSelected ? 'rgba(255,255,255,0.85)' : colors.textSecondary }]}>
                      {goal.desc}
                    </Text>
                  </View>
                </LinearGradient>
              </Pressable>
            );
          })}
        </View>

        <Button label="Continue" onPress={handleContinue} loading={loading} size="lg" style={styles.continueBtn} />
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.xl, paddingVertical: spacing.xxxl },
  header: { alignItems: 'center', marginBottom: spacing.xxxl },
  title: { ...typography.heading },
  subtitle: { ...typography.body, marginTop: spacing.xs, textAlign: 'center' },
  goals: { gap: spacing.md },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    borderRadius: radius.lg,
    borderWidth: 2,
    gap: spacing.md,
  },
  iconWrap: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  goalInfo: { flex: 1 },
  goalTitle: { ...typography.subheading, fontWeight: '700' },
  goalDesc: { ...typography.small, marginTop: 2 },
  continueBtn: { marginTop: spacing.xxl },
});
