import { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, Alert, Share, Platform } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTheme } from '@/lib/theme-context';
import { useAuth } from '@/lib/auth-context';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { SegmentedControl } from '@/components/SegmentedControl';
import { Sheet } from '@/components/Sheet';
import { Input } from '@/components/Input';
import { radius, spacing, typography } from '@/lib/theme';
import { exportUserData, deleteAccount, addWeight } from '@/lib/services';
import { calculateTargets } from '@/lib/nutrition';
import type { GoalType, ActivityLevel, Gender } from '@/lib/types';
import { Moon, Sun, Globe, Download, Trash2, Target, Bell, Scale, ChevronRight } from 'lucide-react-native';

export default function SettingsScreen() {
  const { colors, mode, setMode } = useTheme();
  const { profile, updateProfile } = useAuth();
  const { sheet } = useLocalSearchParams<{ sheet?: string }>();

  const [showGoals, setShowGoals] = useState(false);
  const [showWeight, setShowWeight] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Goal state
  const [goalType, setGoalType] = useState<GoalType>(profile?.goal_type || 'lose_fat');
  const [activity, setActivity] = useState<ActivityLevel>(profile?.activity_level || 'moderate');

  // Weight state
  const [weight, setWeight] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [muscleMass, setMuscleMass] = useState('');
  const [visceralFat, setVisceralFat] = useState('');
  const [savingWeight, setSavingWeight] = useState(false);

  // Notification settings
  const [mealReminders, setMealReminders] = useState(true);
  const [waterReminders, setWaterReminders] = useState(true);
  const [weeklyWeighIn, setWeeklyWeighIn] = useState(true);
  const [dailyReminder, setDailyReminder] = useState(true);

  useEffect(() => {
    if (sheet === 'weight') setShowWeight(true);
    else if (sheet === 'goals') setShowGoals(true);
    else if (sheet === 'notifications') setShowNotifications(true);
  }, [sheet]);

  const handleSaveGoal = async () => {
    if (!profile) return;
    const targets = calculateTargets(
      goalType,
      Number(profile.current_weight_kg) || 70,
      Number(profile.height_cm) || 170,
      profile.age || 30,
      profile.gender || 'male',
      activity
    );
    await updateProfile({
      goal_type: goalType,
      activity_level: activity,
      calorie_target: targets.calorieTarget,
      protein_target: targets.proteinTarget,
      carb_target: targets.carbTarget,
      fat_target: targets.fatTarget,
      water_goal_ml: targets.waterGoalMl,
    });
    setShowGoals(false);
  };

  const handleSaveWeight = async () => {
    const w = parseFloat(weight);
    if (!w) return;
    setSavingWeight(true);
    try {
      await addWeight(
        w,
        bodyFat ? parseFloat(bodyFat) : undefined,
        muscleMass ? parseFloat(muscleMass) : undefined,
        visceralFat ? parseInt(visceralFat) : undefined
      );
      await updateProfile({ current_weight_kg: w });
      setShowWeight(false);
      setWeight('');
      setBodyFat('');
      setMuscleMass('');
      setVisceralFat('');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSavingWeight(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const data = await exportUserData();
      if (Platform.OS === 'web') {
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nutrilens-export-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        await Share.share({ message: data });
      }
    } catch (e: any) {
      Alert.alert('Export Failed', e.message);
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete all your data. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteAccount();
            } catch (e: any) {
              Alert.alert('Error', e.message);
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: colors.text }]}>Settings</Text>

      {/* Profile */}
      <Card style={styles.card}>
        <View style={styles.profileHeader}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>
              {(profile?.display_name || profile?.email || '?').charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.text }]}>
              {profile?.display_name || 'User'}
            </Text>
            <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>
              {profile?.email}
            </Text>
          </View>
        </View>
      </Card>

      {/* Appearance */}
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Appearance</Text>
      <Card style={styles.card}>
        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            {mode === 'dark' ? <Moon size={20} color={colors.textSecondary} /> : <Sun size={20} color={colors.textSecondary} />}
            <Text style={[styles.settingLabel, { color: colors.text }]}>Theme</Text>
          </View>
          <SegmentedControl
            segments={[
              { label: 'Light', value: 'light' },
              { label: 'Dark', value: 'dark' },
            ]}
            selectedValue={mode}
            onSelect={(v) => setMode(v as 'dark' | 'light')}
          />
        </View>
      </Card>

      {/* Units */}
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Units</Text>
      <Card style={styles.card}>
        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <Globe size={20} color={colors.textSecondary} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>Measurement</Text>
          </View>
          <SegmentedControl
            segments={[
              { label: 'Metric', value: 'metric' },
              { label: 'Imperial', value: 'imperial' },
            ]}
            selectedValue={profile?.units || 'metric'}
            onSelect={(v) => updateProfile({ units: v as 'metric' | 'imperial' })}
          />
        </View>
      </Card>

      {/* Goals */}
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Health</Text>
      <Card style={styles.card}>
        <Pressable style={styles.settingRow} onPress={() => setShowGoals(true)}>
          <View style={styles.settingLeft}>
            <Target size={20} color={colors.textSecondary} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>Goals & Targets</Text>
          </View>
          <View style={styles.settingRight}>
            <Text style={[styles.settingValue, { color: colors.textTertiary }]}>
              {profile?.goal_type === 'lose_fat' ? 'Lose Fat' : profile?.goal_type === 'build_muscle' ? 'Build Muscle' : 'Maintain'}
            </Text>
            <ChevronRight size={18} color={colors.textTertiary} />
          </View>
        </Pressable>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <Pressable style={styles.settingRow} onPress={() => setShowWeight(true)}>
          <View style={styles.settingLeft}>
            <Scale size={20} color={colors.textSecondary} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>Log Weight</Text>
          </View>
          <View style={styles.settingRight}>
            <Text style={[styles.settingValue, { color: colors.textTertiary }]}>
              {profile?.current_weight_kg ? `${profile.current_weight_kg} kg` : '--'}
            </Text>
            <ChevronRight size={18} color={colors.textTertiary} />
          </View>
        </Pressable>
      </Card>

      {/* Notifications */}
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Notifications</Text>
      <Card style={styles.card}>
        <Pressable style={styles.settingRow} onPress={() => setShowNotifications(true)}>
          <View style={styles.settingLeft}>
            <Bell size={20} color={colors.textSecondary} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>Reminders</Text>
          </View>
          <View style={styles.settingRight}>
            <Text style={[styles.settingValue, { color: colors.textTertiary }]}>
              {[dailyReminder, mealReminders, waterReminders, weeklyWeighIn].filter(Boolean).length} active
            </Text>
            <ChevronRight size={18} color={colors.textTertiary} />
          </View>
        </Pressable>
      </Card>

      {/* Data */}
      <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Data</Text>
      <Card style={styles.card}>
        <Pressable style={styles.settingRow} onPress={handleExport} disabled={exporting}>
          <View style={styles.settingLeft}>
            <Download size={20} color={colors.textSecondary} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>Export Data</Text>
          </View>
          <Text style={[styles.settingValue, { color: colors.textTertiary }]}>
            {exporting ? 'Exporting...' : 'JSON'}
          </Text>
        </Pressable>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <Pressable style={styles.settingRow} onPress={handleDeleteAccount} disabled={deleting}>
          <View style={styles.settingLeft}>
            <Trash2 size={20} color={colors.error} />
            <Text style={[styles.settingLabel, { color: colors.error }]}>Delete Account</Text>
          </View>
          <Text style={[styles.settingValue, { color: colors.textTertiary }]}>
            {deleting ? 'Deleting...' : 'Permanent'}
          </Text>
        </Pressable>
      </Card>

      <Text style={[styles.version, { color: colors.textTertiary }]}>NutriLens v1.0.0</Text>

      {/* Goals Sheet */}
      <Sheet visible={showGoals} onClose={() => setShowGoals(false)} title="Goals & Targets">
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={[styles.sheetLabel, { color: colors.textSecondary }]}>Your Goal</Text>
          <SegmentedControl
            segments={[
              { label: 'Lose Fat', value: 'lose_fat' },
              { label: 'Build Muscle', value: 'build_muscle' },
              { label: 'Maintain', value: 'maintain' },
            ]}
            selectedValue={goalType}
            onSelect={(v) => setGoalType(v as GoalType)}
          />

          <View style={{ height: spacing.md }} />

          <Text style={[styles.sheetLabel, { color: colors.textSecondary }]}>Activity Level</Text>
          <SegmentedControl
            segments={[
              { label: 'Sedentary', value: 'sedentary' },
              { label: 'Light', value: 'light' },
              { label: 'Moderate', value: 'moderate' },
              { label: 'Active', value: 'active' },
              { label: 'Very Active', value: 'very_active' },
            ]}
            selectedValue={activity}
            onSelect={(v) => setActivity(v as ActivityLevel)}
          />

          <View style={{ height: spacing.lg }} />

          {profile && (
            <View style={[styles.targetsBox, { backgroundColor: colors.bgGlassLight }]}>
              {(() => {
                const t = calculateTargets(goalType, Number(profile.current_weight_kg) || 70, Number(profile.height_cm) || 170, profile.age || 30, profile.gender || 'male', activity);
                return (
                  <>
                    <View style={styles.targetRow}>
                      <Text style={[styles.targetLabel, { color: colors.textSecondary }]}>Daily Calories</Text>
                      <Text style={[styles.targetValue, { color: colors.primary }]}>{t.calorieTarget} kcal</Text>
                    </View>
                    <View style={styles.targetRow}>
                      <Text style={[styles.targetLabel, { color: colors.protein }]}>Protein</Text>
                      <Text style={[styles.targetValue, { color: colors.text }]}>{t.proteinTarget}g</Text>
                    </View>
                    <View style={styles.targetRow}>
                      <Text style={[styles.targetLabel, { color: colors.carbs }]}>Carbs</Text>
                      <Text style={[styles.targetValue, { color: colors.text }]}>{t.carbTarget}g</Text>
                    </View>
                    <View style={styles.targetRow}>
                      <Text style={[styles.targetLabel, { color: colors.fat }]}>Fat</Text>
                      <Text style={[styles.targetValue, { color: colors.text }]}>{t.fatTarget}g</Text>
                    </View>
                    <View style={styles.targetRow}>
                      <Text style={[styles.targetLabel, { color: colors.water }]}>Water</Text>
                      <Text style={[styles.targetValue, { color: colors.text }]}>{t.waterGoalMl} ml</Text>
                    </View>
                  </>
                );
              })()}
            </View>
          )}

          <Button label="Save Goals" onPress={handleSaveGoal} size="lg" style={{ marginTop: spacing.lg }} />
        </ScrollView>
      </Sheet>

      {/* Weight Sheet */}
      <Sheet visible={showWeight} onClose={() => setShowWeight(false)} title="Log Weight">
        <Input label="Weight (kg)" value={weight} onChangeText={setWeight} placeholder="70.5" keyboardType="numeric" />
        <View style={{ height: spacing.md }} />
        <Input label="Body Fat % (optional)" value={bodyFat} onChangeText={setBodyFat} placeholder="18.5" keyboardType="numeric" />
        <View style={{ height: spacing.md }} />
        <Input label="Muscle Mass kg (optional)" value={muscleMass} onChangeText={setMuscleMass} placeholder="32" keyboardType="numeric" />
        <View style={{ height: spacing.md }} />
        <Input label="Visceral Fat Level (optional)" value={visceralFat} onChangeText={setVisceralFat} placeholder="8" keyboardType="numeric" />
        <View style={{ height: spacing.lg }} />
        <Button label="Save Weight" onPress={handleSaveWeight} loading={savingWeight} size="lg" />
      </Sheet>

      {/* Notifications Sheet */}
      <Sheet visible={showNotifications} onClose={() => setShowNotifications(false)} title="Reminders">
        {[
          { label: 'Daily Reminder', value: dailyReminder, set: setDailyReminder, desc: 'Daily check-in reminder' },
          { label: 'Meal Reminders', value: mealReminders, set: setMealReminders, desc: 'Breakfast, lunch, dinner' },
          { label: 'Water Reminders', value: waterReminders, set: setWaterReminders, desc: 'Stay hydrated throughout the day' },
          { label: 'Weekly Weigh-In', value: weeklyWeighIn, set: setWeeklyWeighIn, desc: 'Log your weight every week' },
        ].map((item, i) => (
          <View key={i}>
            <Pressable
              style={styles.notifRow}
              onPress={() => item.set(!item.value)}
            >
              <View>
                <Text style={[styles.notifLabel, { color: colors.text }]}>{item.label}</Text>
                <Text style={[styles.notifDesc, { color: colors.textTertiary }]}>{item.desc}</Text>
              </View>
              <View style={[styles.toggle, { backgroundColor: item.value ? colors.primary : colors.bgGlassLight }]}>
                <View style={[styles.toggleDot, { alignSelf: item.value ? 'flex-end' : 'flex-start' }]} />
              </View>
            </Pressable>
            {i < 3 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
          </View>
        ))}
      </Sheet>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.base, paddingBottom: spacing.xxxl },
  title: { ...typography.heading, fontWeight: '700', marginBottom: spacing.lg },
  card: { marginBottom: spacing.md },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 22, fontWeight: '700', color: '#fff' },
  profileInfo: { flex: 1 },
  profileName: { ...typography.bodyMedium, fontWeight: '600' },
  profileEmail: { ...typography.small, marginTop: 2 },
  sectionLabel: { ...typography.small, fontWeight: '600', marginLeft: spacing.xs, marginBottom: spacing.sm, marginTop: spacing.md },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.xs },
  settingLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  settingLabel: { ...typography.bodyMedium },
  settingRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  settingValue: { ...typography.small },
  divider: { height: 1, marginVertical: spacing.sm },
  version: { ...typography.micro, textAlign: 'center', marginTop: spacing.lg },
  sheetLabel: { ...typography.small, fontWeight: '600', marginBottom: spacing.sm },
  targetsBox: { borderRadius: radius.md, padding: spacing.base, gap: spacing.sm },
  targetRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  targetLabel: { ...typography.body },
  targetValue: { ...typography.bodyMedium, fontWeight: '700' },
  notifRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.md },
  notifLabel: { ...typography.bodyMedium, fontWeight: '600' },
  notifDesc: { ...typography.small, marginTop: 2 },
  toggle: { width: 48, height: 28, borderRadius: 14, padding: 2, justifyContent: 'center' },
  toggleDot: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' },
});
