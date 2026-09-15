import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

/**
 * Supabase client — safe to import even when no credentials are configured.
 *
 * When `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` are missing
 * or look like placeholders, the app falls back to **demo mode** (local storage)
 * instead of throwing at module load. Every service in `lib/services.ts` checks
 * `isSupabaseConfigured` and uses the demo store as a fallback.
 */

const supabaseUrl = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '').trim();

// Real project URLs look like https://abcdefghijklmnopqrst.supabase.co
const isRealSupabaseUrl = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(supabaseUrl);
// Anon keys are long JWTs — placeholder values contain `your-` or are too short.
const isRealAnonKey = supabaseAnonKey.length >= 40 && !supabaseAnonKey.includes('your-');

export const isSupabaseConfigured = Boolean(isRealSupabaseUrl && isRealAnonKey);

// Never pass empty/placeholder strings to createClient — supabase-js throws
// at module load when given an empty url, which would blank the whole app.
const safeUrl = isSupabaseConfigured ? supabaseUrl : 'https://placeholder.supabase.co';
const safeKey = isSupabaseConfigured ? supabaseAnonKey : 'placeholder-anon-key';

let client: ReturnType<typeof createClient>;
try {
  client = createClient(safeUrl, safeKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
} catch {
  // Last-resort fallback — should never be reached, but keeps the app alive.
  client = createClient('https://placeholder.supabase.co', 'placeholder-anon-key');
}

export const supabase = client;
