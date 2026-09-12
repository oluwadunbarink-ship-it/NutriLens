import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { supabase, isSupabaseConfigured } from './supabase';
import {
  getDemoProfile, saveDemoProfile, createDemoProfile, DEMO_USER_ID,
} from './demo-store';
import type { Profile } from './types';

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
      const { data, error } = await supabase.from('profiles').select('*').maybeSingle();
      if (error) {
        console.warn('Supabase profile load failed, using demo mode:', error.message);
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
    } catch (e: any) {
      console.warn('Supabase profile load threw, using demo mode:', e?.message);
      setProfile(demoProfile);
    }
  }, []);

  useEffect(() => {
    loadProfile().finally(() => setLoading(false));
  }, [loadProfile]);

  const refreshProfile = async () => {
    const demoProfile = getDemoProfile();
    if (!isSupabaseConfigured) {
      setProfile(demoProfile);
      return;
    }
    try {
      const { data } = await supabase.from('profiles').select('*').maybeSingle();
      setProfile((data as Profile) || demoProfile || profile);
    } catch {
      setProfile(demoProfile || profile);
    }
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    const current = profile || getDemoProfile() || createDemoProfile();
    const next: Profile = createDemoProfile({ ...current, ...updates });
    const id = current.id || DEMO_USER_ID;
    if (next.id !== id) next.id = id;
    next.updated_at = new Date().toISOString();

    setProfile(next);
    saveDemoProfile(next);

    if (isSupabaseConfigured && current.id) {
      try {
        const { error } = await supabase
          .from('profiles')
          .update(updates)
          .eq('id', current.id);
        if (error) console.warn('Supabase profile sync failed (keeping local):', error.message);
      } catch (e: any) {
        console.warn('Supabase profile sync threw (keeping local):', e?.message);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        profile,
        loading,
        refreshProfile,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}