import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { supabase, isSupabaseConfigured } from './supabase';
import { getDemoProfile, saveDemoProfile, createDemoProfile, DEMO_USER_ID } from './demo-store';
import type { Profile } from './types';

// Untyped Supabase client — tables are schemaless until `supabase gen types` is configured.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db: any = supabase;

interface AuthContextValue {
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    const demoProfile = getDemoProfile();

    if (!isSupabaseConfigured) {
      setProfile(demoProfile);
      return;
    }

    try {
      const { data, error } = await db.from('profiles').select('*').limit(1).maybeSingle();
      if (error) {
        console.warn('[NutriLens] Supabase profile load failed, using demo mode:', error.message);
        setProfile(demoProfile);
        return;
      }
      if (data) {
        const fetched = data as Profile;
        setProfile(fetched);
        saveDemoProfile(fetched);
      } else {
        setProfile(demoProfile);
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      console.warn('[NutriLens] Supabase profile load threw, using demo mode:', msg);
      setProfile(demoProfile);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    loadProfile().finally(() => {
      if (mounted) setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [loadProfile]);

  const refreshProfile = useCallback(async () => {
    const demoProfile = getDemoProfile();
    if (!isSupabaseConfigured) {
      setProfile(demoProfile);
      return;
    }
    try {
      const { data } = await db.from('profiles').select('*').limit(1).maybeSingle();
      if (data) {
        setProfile(data as Profile);
        saveDemoProfile(data as Profile);
      } else {
        setProfile(demoProfile);
      }
    } catch {
      setProfile(demoProfile);
    }
  }, []);

  const updateProfile = useCallback(
    async (updates: Partial<Profile>) => {
      const current = profile || getDemoProfile() || createDemoProfile();
      const next: Profile = createDemoProfile({ ...current, ...updates });
      const id = current.id || DEMO_USER_ID;
      if (next.id !== id) next.id = id;
      next.updated_at = new Date().toISOString();

      setProfile(next);
      saveDemoProfile(next);

      if (isSupabaseConfigured && current.id && current.id !== DEMO_USER_ID) {
        try {
          const { error } = await db.from('profiles').update(updates).eq('id', current.id);
          if (error) console.warn('[NutriLens] Supabase profile sync failed (keeping local):', error.message);
        } catch (e: unknown) {
          const msg = e instanceof Error ? e.message : String(e);
          console.warn('[NutriLens] Supabase profile sync threw (keeping local):', msg);
        }
      }
    },
    [profile]
  );

  return (
    <AuthContext.Provider value={{ profile, loading, refreshProfile, updateProfile }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
