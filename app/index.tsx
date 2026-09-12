import { StyleSheet, View, Text, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import Head from 'expo-router/head';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/lib/theme-context';
import { spacing, radius } from '@/lib/theme';
import {
  Sparkles, Search, ScanBarcode, TrendingUp, Droplets, Trophy,
  ArrowRight, Flame, Zap,
} from 'lucide-react-native';

const FEATURES = [
  {
    icon: <Sparkles size={22} color="#34D399" />,
    title: 'AI Food Scanner',
    desc: 'Snap a photo of any meal and let AI instantly estimate calories and macros.',
  },
  {
    icon: <Search size={22} color="#60A5FA" />,
    title: 'Food Search',
    desc: 'Browse 100+ everyday foods, adjust portions, and log with one tap.',
  },
  {
    icon: <ScanBarcode size={22} color="#FBBF24" />,
    title: 'Barcode Scanning',
    desc: 'Point your camera at packaged foods for instant nutrition lookup.',
  },
  {
    icon: <TrendingUp size={22} color="#22D3EE" />,
    title: 'Progress Analytics',
    desc: 'Track weight, body fat, calories and macros across 7/14/30-day trends.',
  },
  {
    icon: <Droplets size={22} color="#34D399" />,
    title: 'Smart Hydration',
    desc: 'Water targets matched to your body, with daily tracking and reminders.',
  },
  {
    icon: <Trophy size={22} color="#FBBF24" />,
    title: 'Achievements',
    desc: 'Earn badges for streaks, meal logging, hydration and consistent tracking.',
  },
];

export default function LandingScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const compact = width < 640;
  const cardWidth = width < 640 ? '100%' : width < 900 ? '47%' : '31.8%';

  const launch = () => {
    try {
      router.replace('/(tabs)/home');
    } catch {
      router.push('/home');
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.bg }]} showsVerticalScrollIndicator={false}>
      <Head>
        <title>NutriLens — AI-powered nutrition tracking</title>
        <meta
          name="description"
          content="NutriLens — AI-powered nutrition and calorie tracking. Snap a photo, scan a barcode, or search 100+ foods to stay on top of your macros and reach your goals."
        />
        <meta property="og:title" content="NutriLens" />
        <meta
          property="og:description"
          content="AI-powered nutrition and calorie tracking. Log meals in seconds and hit your health goals."
        />
        <meta property="og:type" content="website" />
      </Head>
      <LinearGradient colors={['#0A0B0F', '#10141C', '#0A0B0F']} style={styles.gradient}>
        {/* Nav */}
        <View style={styles.nav}>
          <View style={styles.logoRow}>
            <LinearGradient colors={['#34D399', '#10B981']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.logoMark}>
              <Flame size={18} color="#fff" />
            </LinearGradient>
            <Text style={styles.logoText}>NutriLens</Text>
          </View>
          <Pressable onPress={launch} style={({ pressed }) => [styles.navCta, { opacity: pressed ? 0.85 : 1 }]}>
            <Text style={styles.navCtaText}>Open app</Text>
          </Pressable>
        </View>

        {/* Hero */}
        <View style={[styles.hero, compact && styles.heroCompact]}>
          <View style={styles.heroLeft}>
            <View style={styles.badge}>
              <Zap size={12} color="#34D399" />
              <Text style={styles.badgeText}>AI-POWERED NUTRITION</Text>
            </View>
            <Text style={[styles.heroTitle, compact && styles.heroTitleCompact]}>
              Every calorie{'\n'}
              <Text style={styles.heroTitleAccent}>counted.</Text>
            </Text>
            <Text style={[styles.heroSub, compact && styles.heroSubCompact]}>
              Snap a photo, scan a barcode, or search foods — NutriLens makes
              logging meals effortless and keeps you accountable to your goals.
            </Text>
            <View style={styles.heroActions}>
              <Pressable onPress={launch} style={({ pressed }) => [styles.ctaPrimary, { opacity: pressed ? 0.9 : 1 }]}>
                <Text style={styles.ctaPrimaryText}>Launch the app</Text>
                <ArrowRight size={18} color="#0A0B0F" />
              </Pressable>
              <Pressable
                onPress={() => router.push('/(tabs)/search')}
                style={({ pressed }) => [styles.ctaSecondary, { borderColor: 'rgba(255,255,255,0.2)', opacity: pressed ? 0.9 : 1 }]}
              >
                <Text style={styles.ctaSecondaryText}>Explore foods</Text>
              </Pressable>
            </View>
            <View style={styles.heroStats}>
              <View style={styles.heroStat}>
                <Text style={styles.heroStatValue}>100+</Text>
                <Text style={styles.heroStatLabel}>foods in the database</Text>
              </View>
              <View style={[styles.heroStatDivider, { backgroundColor: 'rgba(255,255,255,0.1)' }]} />
              <View style={styles.heroStat}>
                <Text style={styles.heroStatValue}>4</Text>
                <Text style={styles.heroStatLabel}>ways to log a meal</Text>
              </View>
              <View style={[styles.heroStatDivider, { backgroundColor: 'rgba(255,255,255,0.1)' }]} />
              <View style={styles.heroStat}>
                <Text style={styles.heroStatValue}>AI</Text>
                <Text style={styles.heroStatLabel}>photo calorie estimates</Text>
              </View>
            </View>
          </View>

          {/* Phone mock */}
          <View style={[styles.phoneWrap, compact && styles.phoneWrapCompact]}>
            <View style={styles.phone}>
              <View style={styles.phoneHeaderRow}>
                <View>
                  <Text style={styles.phoneDate}>Tuesday, September 12</Text>
                  <Text style={styles.phoneGreeting}>Welcome back</Text>
                </View>
                <View style={styles.phoneStreak}>
                  <Flame size={14} color="#34D399" />
                  <Text style={styles.phoneStreakText}>6</Text>
                </View>
              </View>
              <View style={styles.phoneCard}>
                <View style={styles.phoneCardHeader}>
                  <Text style={styles.phoneCardTitle}>Calories</Text>
                  <Text style={styles.phoneCardToday}>Today</Text>
                </View>
                <View style={styles.phoneRingRow}>
                  <View style={styles.phoneRing}>
                    <View style={styles.phoneRingInner}>
                      <Text style={styles.phoneRingValue}>1,240</Text>
                      <Text style={styles.phoneRingSub}>of 2,000 kcal</Text>
                    </View>
                  </View>
                  <View style={styles.phoneRingStats}>
                    <View style={styles.phoneStat}>
                      <Text style={styles.phoneStatLabel}>Consumed</Text>
                      <Text style={styles.phoneStatValue}>1,240</Text>
                    </View>
                    <View style={[styles.phoneDivider, { backgroundColor: 'rgba(255,255,255,0.08)' }]} />
                    <View style={styles.phoneStat}>
                      <Text style={styles.phoneStatLabel}>Remaining</Text>
                      <Text style={styles.phoneStatValueG}>760</Text>
                    </View>
                  </View>
                </View>
              </View>
              <View style={styles.phoneCard}>
                <Text style={styles.phoneCardTitle}>Macros</Text>
                <View style={styles.phoneMacroRow}>
                  <View style={styles.phoneMacroInfo}>
                    <Text style={styles.phoneMacroLabel}>Protein</Text>
                    <Text style={styles.phoneMacroCount}>96 / 150g</Text>
                  </View>
                  <View style={styles.phoneTrack}>
                    <LinearGradient colors={['#60A5FA', '#3B82F6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.phoneFill, { width: '64%' }]} />
                  </View>
                </View>
                <View style={styles.phoneActionRow}>
                  <View style={styles.phoneAction}>
                    <Sparkles size={16} color="#fff" />
                    <Text style={styles.phoneActionText}>AI Scan</Text>
                  </View>
                  <View style={styles.phoneAction}>
                    <Search size={16} color="#fff" />
                    <Text style={styles.phoneActionText}>Search</Text>
                  </View>
                  <View style={styles.phoneAction}>
                    <ScanBarcode size={16} color="#fff" />
                    <Text style={styles.phoneActionText}>Barcode</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* Features */}
      <View style={styles.features}>
        <View style={styles.featuresHeader}>
          <Text style={styles.featuresTitle}>Everything you need to reach your goals</Text>
          <Text style={styles.featuresSub}>
            Inspired by the world's most popular nutrition trackers — minus the clutter.
          </Text>
        </View>
        <View style={[styles.featuresGrid, compact && styles.featuresGridCompact]}>
          {FEATURES.map((f) => (
            <View key={f.title} style={[styles.featureCard, { width: cardWidth }]}>
              <View style={styles.featureIcon}>{f.icon}</View>
              <Text style={styles.featureTitle}>{f.title}</Text>
              <Text style={styles.featureDesc}>{f.desc}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* CTA */}
      <LinearGradient colors={['#10B981', '#059669']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.finalCta}>
        <Text style={styles.finalCtaTitle}>Start tracking today</Text>
        <Text style={styles.finalCtaSub}>No account needed. Open the app and log your first meal in seconds.</Text>
        <Pressable onPress={launch} style={({ pressed }) => [styles.ctaDark, { opacity: pressed ? 0.9 : 1 }]}>
          <Text style={styles.ctaDarkText}>Launch the app</Text>
          <ArrowRight size={18} color="#fff" />
        </Pressable>
      </LinearGradient>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>NutriLens © {new Date().getFullYear()} · Made with 💚 for better habits</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0B0F' },
  gradient: { paddingHorizontal: 24, paddingTop: 24 },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', maxWidth: 1040, width: '100%', alignSelf: 'center' },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  logoMark: { width: 34, height: 34, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 20, fontWeight: '700', color: '#fff', letterSpacing: -0.5 },
  navCta: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(52,211,153,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.35)',
  },
  navCtaText: { color: '#34D399', fontWeight: '700', fontSize: 13 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 56, maxWidth: 1040, width: '100%', alignSelf: 'center', paddingVertical: 72 },
  heroCompact: { flexDirection: 'column', gap: 40, paddingVertical: 48 },
  heroLeft: { flex: 1 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(52,211,153,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.25)',
    marginBottom: spacing.lg,
  },
  badgeText: { color: '#34D399', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  heroTitle: { fontSize: 56, fontWeight: '800', color: '#fff', letterSpacing: -2, lineHeight: 62 },
  heroTitleCompact: { fontSize: 40, lineHeight: 46 },
  heroTitleAccent: { color: '#34D399' },
  heroSub: { fontSize: 16, color: 'rgba(255,255,255,0.65)', lineHeight: 25, marginTop: spacing.lg, maxWidth: 460 },
  heroSubCompact: { fontSize: 15 },
  heroActions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xl, flexWrap: 'wrap' },
  ctaPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#34D399',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
    borderRadius: radius.pill,
  },
  ctaPrimaryText: { color: '#0A0B0F', fontWeight: '700', fontSize: 16 },
  ctaSecondary: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  ctaSecondaryText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  heroStats: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl, marginTop: spacing.xxl },
  heroStat: { gap: 2 },
  heroStatValue: { fontSize: 24, fontWeight: '800', color: '#fff' },
  heroStatLabel: { fontSize: 12, color: 'rgba(255,255,255,0.5)' },
  heroStatDivider: { width: 1, height: 32 },
  phoneWrap: { width: 300, flexShrink: 0 },
  phoneWrapCompact: { width: 280, alignSelf: 'center' },
  phone: {
    backgroundColor: '#12151D',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.5,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 16 },
  },
  phoneHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4 },
  phoneDate: { fontSize: 10, color: 'rgba(255,255,255,0.5)' },
  phoneGreeting: { fontSize: 16, fontWeight: '700', color: '#fff', marginTop: 2 },
  phoneStreak: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(52,211,153,0.15)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  phoneStreakText: { color: '#34D399', fontWeight: '700', fontSize: 13 },
  phoneCard: { backgroundColor: '#1C1F28', borderRadius: 16, padding: 14 },
  phoneCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  phoneCardTitle: { fontSize: 14, fontWeight: '700', color: '#fff' },
  phoneCardToday: { fontSize: 11, color: 'rgba(255,255,255,0.45)' },
  phoneRingRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  phoneRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 8,
    borderColor: 'rgba(52,211,153,0.9)',
    borderTopColor: 'rgba(52,211,153,0.25)',
    borderRightColor: 'rgba(52,211,153,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-45deg' }],
  },
  phoneRingInner: { transform: [{ rotate: '45deg' }], alignItems: 'center' },
  phoneRingValue: { fontSize: 18, fontWeight: '800', color: '#fff' },
  phoneRingSub: { fontSize: 9, color: 'rgba(255,255,255,0.45)' },
  phoneRingStats: { flex: 1, gap: 6 },
  phoneStat: { flexDirection: 'row', justifyContent: 'space-between' },
  phoneStatLabel: { fontSize: 11, color: 'rgba(255,255,255,0.5)' },
  phoneStatValue: { fontSize: 13, fontWeight: '700', color: '#fff' },
  phoneStatValueG: { fontSize: 13, fontWeight: '700', color: '#34D399' },
  phoneDivider: { height: 1 },
  phoneMacroRow: { gap: 6 },
  phoneMacroInfo: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  phoneMacroLabel: { fontSize: 11, color: 'rgba(255,255,255,0.6)' },
  phoneMacroCount: { fontSize: 11, color: '#fff', fontWeight: '600' },
  phoneTrack: { height: 6, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  phoneFill: { height: 6, borderRadius: 999 },
  phoneActionRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  phoneAction: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: 'rgba(52,211,153,0.16)',
    borderRadius: 10,
    paddingVertical: 9,
  },
  phoneActionText: { color: '#fff', fontSize: 10, fontWeight: '600' },
  features: { paddingHorizontal: 24, paddingVertical: 72, maxWidth: 1040, width: '100%', alignSelf: 'center' },
  featuresHeader: { alignItems: 'center', marginBottom: spacing.xxl },
  featuresTitle: { fontSize: 36, fontWeight: '800', color: '#fff', letterSpacing: -1, textAlign: 'center' },
  featuresSub: { fontSize: 15, color: 'rgba(255,255,255,0.55)', marginTop: spacing.sm, textAlign: 'center', maxWidth: 520 },
  featuresGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  featuresGridCompact: { gap: 12 },
  featureCard: {
    backgroundColor: '#12151D',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 20,
    padding: 20,
    gap: 8,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  featureTitle: { fontSize: 17, fontWeight: '700', color: '#fff' },
  featureDesc: { fontSize: 13, color: 'rgba(255,255,255,0.55)', lineHeight: 20 },
  finalCta: { marginHorizontal: 24, marginTop: 24, padding: 48, borderRadius: 28, alignItems: 'center', gap: 10 },
  finalCtaTitle: { fontSize: 32, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  finalCtaSub: { fontSize: 15, color: 'rgba(255,255,255,0.85)', textAlign: 'center', maxWidth: 420 },
  ctaDark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#0A0B0F',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
    borderRadius: radius.pill,
    marginTop: spacing.sm,
  },
  ctaDarkText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  footer: { alignItems: 'center', paddingVertical: 32, backgroundColor: '#0A0B0F' },
  footerText: { fontSize: 12, color: 'rgba(255,255,255,0.35)' },
});