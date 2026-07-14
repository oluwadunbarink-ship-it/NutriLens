import { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, KeyboardAvoidingView, Platform, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/lib/theme-context';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { radius, spacing, typography } from '@/lib/theme';
import { Apple, Mail, Lock } from 'lucide-react-native';

export default function LoginScreen() {
  const { colors } = useTheme();
  const { signInWithEmail, signInWithGoogle, signInWithApple } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      await signInWithEmail(email, password);
    } catch (e: any) {
      setError(e.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    try {
      await signInWithGoogle();
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleApple = async () => {
    setError(null);
    try {
      await signInWithApple();
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <LinearGradient colors={colors.gradient as [string, string]} style={styles.gradient}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View style={[styles.logo, { backgroundColor: colors.primary }]}>
              <Text style={styles.logoText}>N</Text>
            </View>
            <Text style={[styles.title, { color: colors.text }]}>NutriLens</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Track calories with AI food recognition
            </Text>
          </View>

          <View style={[styles.form, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
            />
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Your password"
              secureTextEntry
            />

            {error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}

            <Button label="Sign In" onPress={handleSignIn} loading={loading} size="lg" />

            <View style={[styles.divider, { borderColor: colors.border }]}>
              <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
              <Text style={[styles.dividerText, { color: colors.textTertiary }]}>or continue with</Text>
              <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            </View>

            <View style={styles.oauthRow}>
              <Button
                label="Google"
                onPress={handleGoogle}
                variant="secondary"
                icon={<Text style={{ fontSize: 18 }}>G</Text>}
              />
              <Button
                label="Apple"
                onPress={handleApple}
                variant="secondary"
                icon={<Apple size={18} color={colors.text} />}
              />
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.textSecondary }]}>
              Don't have an account?{' '}
            </Text>
            <Text
              style={[styles.footerLink, { color: colors.primary }]}
              onPress={() => router.push('/(auth)/signup')}
            >
              Sign up
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxxl,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxxl,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.base,
  },
  logoText: {
    ...typography.title,
    color: '#fff',
    fontSize: 36,
  },
  title: {
    ...typography.title,
  },
  subtitle: {
    ...typography.body,
    marginTop: spacing.xs,
  },
  form: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xl,
    gap: spacing.base,
  },
  error: {
    ...typography.small,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    ...typography.small,
    marginHorizontal: spacing.md,
  },
  oauthRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    ...typography.body,
  },
  footerLink: {
    ...typography.body,
    fontWeight: '600',
  },
});
