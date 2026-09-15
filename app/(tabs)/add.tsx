import { StyleSheet, View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/lib/theme-context';
import { Card } from '@/components/Card';
import { radius, spacing, typography } from '@/lib/theme';
import { Sparkles, Search, ScanBarcode, UtensilsCrossed, ArrowRight } from 'lucide-react-native';

type QuickAction = {
  key: string;
  title: string;
  desc: string;
  route: string;
  gradient: [string, string];
  icon: React.ReactNode;
};

export default function AddScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const actions: QuickAction[] = [
    {
      key: 'camera',
      title: 'AI Photo Scan',
      desc: 'Snap a meal and let AI estimate calories & macros',
      route: '/(tabs)/camera',
      gradient: colors.gradientPrimary as [string, string],
      icon: <Sparkles size={22} color="#fff" />,
    },
    {
      key: 'search',
      title: 'Search Foods',
      desc: 'Browse 100+ foods, adjust portions & log',
      route: '/(tabs)/search',
      gradient: colors.gradientAccent as [string, string],
      icon: <Search size={22} color="#fff" />,
    },
    {
      key: 'barcode',
      title: 'Scan Barcode',
      desc: 'Scan a product for instant nutrition info',
      route: '/(tabs)/barcode',
      gradient: colors.gradientWarning as [string, string],
      icon: <ScanBarcode size={22} color="#fff" />,
    },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={[styles.title, { color: colors.text }]}>Log Food</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Pick how you want to track a meal</Text>

      <View style={styles.actions}>
        {actions.map((action) => (
          <Pressable
            key={action.key}
            onPress={() => router.push(action.route as never)}
            accessibilityRole="button"
            accessibilityLabel={action.title}
          >
            {({ pressed }) => (
              <LinearGradient
                colors={action.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.actionCard, { opacity: pressed ? 0.92 : 1 }]}
              >
                <View style={[styles.actionIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>{action.icon}</View>
                <View style={styles.actionInfo}>
                  <Text style={styles.actionTitle}>{action.title}</Text>
                  <Text style={styles.actionDesc}>{action.desc}</Text>
                </View>
                <ArrowRight size={18} color="rgba(255,255,255,0.9)" />
              </LinearGradient>
            )}
          </Pressable>
        ))}
      </View>

      <Card style={styles.tipCard}>
        <View style={styles.tipHeader}>
          <UtensilsCrossed size={18} color={colors.water} />
          <Text style={[styles.tipTitle, { color: colors.text }]}>Quick tip</Text>
        </View>
        <Text style={[styles.tipBody, { color: colors.textSecondary }]}>
          Logging a meal keeps your streak alive. Aim to log every meal — even rough estimates count! You can also tap the home screen's
          water tracker to stay on top of hydration.
        </Text>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.base, paddingBottom: spacing.xxxl },
  title: { ...typography.heading, fontWeight: '700' },
  subtitle: { ...typography.body, marginTop: spacing.xs, marginBottom: spacing.lg },
  actions: { gap: spacing.md, marginTop: spacing.xs },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    padding: spacing.lg,
    borderRadius: radius.lg,
  },
  actionIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionInfo: { flex: 1 },
  actionTitle: { ...typography.subheading, fontWeight: '700', color: '#FFFFFF' },
  actionDesc: { ...typography.small, color: 'rgba(255,255,255,0.9)', marginTop: 2 },
  tipCard: { marginTop: spacing.xl },
  tipHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  tipTitle: { ...typography.bodyMedium, fontWeight: '700' },
  tipBody: { ...typography.body, lineHeight: 22 },
});
