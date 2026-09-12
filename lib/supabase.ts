import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (process.env.EXPO_PUBLIC_SUPABASE_URL || '').trim();
const supabaseAnonKey = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '').trim();

const isRealSupabaseUrl = /^https:\/\/[a-z0-9]{20,20}\.supabase\.co\/?$/.test(supabaseUrl);
const isRealAnonKey = supabaseAnonKey.length >= 40 && !supabaseAnonKey.includes('your-');

export const isSupabaseConfigured = Boolean(isRealSupabaseUrl && isRealAnonKey);

// Never pass empty/placeholder strings to createClient — supabase-js throws
// at module load when given an empty url, which would blank the whole app.
let client;
try {
  client = createClient(
    isSupabaseConfigured ? supabaseUrl : 'https://placeholder.supabase.co',
    isSupabaseConfigured ? supabaseAnonKey : 'placeholder-anon-key'
  );
} catch {
  client = createClient('https://placeholder.supabase.co', 'placeholder-anon-key');
}

export const supabase = client;