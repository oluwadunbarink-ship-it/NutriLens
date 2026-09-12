import { useMemo } from 'react';
import { StyleSheet, View, Text, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from '@/lib/theme-context';
import { useAuth } from '@/lib/auth-context';
import { Card } from '@/components/Card';
import { ProgressRing } from '@/components/ProgressRing';
import { radius, spacing, typography } from '@/lib/theme';
import { ACHIEVEMENTS, unlockedCount } from '@/lib/achievements';
import { getDemoStats } from '@/lib/services';
import { Trophy } from 'lucide-react-native';

export default function AchievementsScreen() {
  const { colors } = useTheme();
  const { profile } = useAuth();

  const { data: stats } = useQuery({
    queryKey: ['demo-stats'],
    queryFn: getDemoStats,
    staleTime: 5_000,
  });

  const computed = useMemo(() => {
    const s = stats || { mealsTotal: 0, activeDays: 0, streak: 0, weightLogs: 0, photos: 0, waterTotal: 0, waterDays: 0 };
    const unlocked = unlockedCount(s, profile);
    return { stats: s, unlocked, total: ACHIEVEMENTS.length };
  }, [stats, profile]);

  const progress = computed.total > 0 ? computed.unlocked / computed.total : 0;

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Achievements</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Earn badges as you build healthier habits
      </Text>

      <Card style={styles.summaryCard}>
        <ProgressRing
          progress={progress}
          size={128}
          strokeWidth={12}
          label={`${computed.unlocked}`}
          sublabel={`of ${computed.total} badges`}
        />
        <View style={styles.summaryInfo}>
          <View style={[styles.trophyWrap, { backgroundColor: colors.warning + '18' }]}>
            <Trophy size={20} color={colors.warning} />
          </View>
          <Text style={[styles.summaryTitle, { color: colors.text }]}>
            {computed.unlocked === 0
              ? 'Ready to start?'
              : computed.unlocked === computed.total
              ? 'All badges unlocked!'
              : 'Keep going!'}
          </Text>
          <Text style={[styles.summaryDesc, { color: colors.textSecondary }]}>
            {computed.unlocked === 0
              ? 'Log your first meal to earn a badge.'
              : 'Log meals, stay hydrated and track your weight to unlock more.'}
          </Text>
        </View>
      </Card>

      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Badges</Text>
      <View style={styles.grid}>
        {ACHIEVEMENTS.map((a) => {
          const isUnlocked = a.isUnlocked(computed.stats, profile);
          const p = a.progress ? a.progress(computed.stats, profile) : null;
          const pct = p ? Math.min(p.current / p.target, 1) : isUnlocked ? 1 : 0;
          return (
            <View
              key={a.id}
              style={[
                styles.badge,
                { backgroundColor: colors.bgCard, borderColor: colors.border, opacity: isUnlocked ? 1 : 0.72 },
              ]}
            >
              {isUnlocked ? (
                <LinearGradient
                  colors={colors.gradientPrimary as [string, string]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.badgeIcon}
                >
                  <Text style={styles.badgeEmoji}>{a.emoji}</Text>
                </LinearGradient>
              ) : (
                <View style={[styles.badgeIcon, { backgroundColor: colors.bgGlassLight }]}>
                  <Text style={[styles.badgeEmoji, { opacity: 0.35 }]}>{a.emoji}</Text>
                </View>
              )}
              <Text style={[styles.badgeTitle, { color: isUnlocked ? colors.text : colors.textSecondary }]}>
                {a.title}
              </Text>
              <Text style={[styles.badgeDesc, { color: colors.textTertiary }]} numberOfLines={2}>
                {a.description}
              </Text>
              <View style={[styles.badgeTrack, { backgroundColor: colors.bgGlassLight }]}>
                <LinearGradient
                  colors={isUnlocked ? (colors.gradientPrimary as [string, string]) : ['rgba(128,128,128,0.6)', 'rgba(128,128,128,0.6)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.badgeFill, { width: `${pct * 100}%` }]}
                />
              </View>
              {p && (
                <Text style={[styles.badgeProgress, { color: colors.textTertiary }]}>
                  {Math.min(p.current, p.target)} / {p.target}
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.base, paddingBottom: spacing.xxxl },
  title: { ...typography.heading, fontWeight: '700' },
  subtitle: { ...typography.body, marginTop: spacing.xs, marginBottom: spacing.lg },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  summaryInfo: { flex: 1 },
  trophyWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  summaryTitle: { ...typography.subheading, fontWeight: '700' },
  summaryDesc: { ...typography.small, marginTop: 2 },
  sectionLabel: { ...typography.small, fontWeight: '600', marginLeft: spacing.xs, marginBottom: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  badge: {
    width: '48.8%',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.base,
    alignItems: 'center',
  },
  badgeIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.base,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  badgeEmoji: { fontSize: 26 },
  badgeTitle: { ...typography.small, fontWeight: '700', textAlign: 'center' },
  badgeDesc: { ...typography.micro, marginTop: 2, textAlign: 'center', minHeight: 28 },
  badgeTrack: { height: 6, borderRadius: radius.pill, overflow: 'hidden', width: '100%', marginTop: spacing.sm },
  badgeFill: { height: '100%', borderRadius: radius.pill },
  badgeProgress: { ...typography.micro, marginTop: 4 },
});