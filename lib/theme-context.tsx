import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { Appearance, Platform } from 'react-native';
import { colors, type ThemeColors } from './theme';

type Mode = 'dark' | 'light';

const STORAGE_KEY = 'nutrilens.theme.v1';

interface ThemeContextValue {
  mode: Mode;
  colors: ThemeColors;
  isDark: boolean;
  toggle: () => void;
  setMode: (m: Mode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function loadStoredMode(): Mode | null {
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (v === 'dark' || v === 'light') return v;
    } catch {
      // ignore
    }
  }
  return null;
}

function persistMode(mode: Mode) {
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // ignore
    }
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemMode = (Appearance.getColorScheme() as Mode) || 'dark';
  const [mode, setModeState] = useState<Mode>(() => loadStoredMode() ?? systemMode);
  const [hasManualOverride, setHasManualOverride] = useState(() => loadStoredMode() !== null);

  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      // Respect manual override — only follow system if user never toggled.
      if (!hasManualOverride) {
        setModeState((colorScheme as Mode) || 'dark');
      }
    });
    return () => sub.remove();
  }, [hasManualOverride]);

  const setMode = useCallback((m: Mode) => {
    setModeState(m);
    setHasManualOverride(true);
    persistMode(m);
  }, []);

  const toggle = useCallback(() => {
    setModeState((prev) => {
      const next: Mode = prev === 'dark' ? 'light' : 'dark';
      setHasManualOverride(true);
      persistMode(next);
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ mode, colors: colors[mode], isDark: mode === 'dark', toggle, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
