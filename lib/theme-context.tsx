import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Appearance } from 'react-native';
import { colors, type ThemeColors } from './theme';

type Mode = 'dark' | 'light';

interface ThemeContextValue {
  mode: Mode;
  colors: ThemeColors;
  isDark: boolean;
  toggle: () => void;
  setMode: (m: Mode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemMode = (Appearance.getColorScheme() as Mode) || 'dark';
  const [mode, setMode] = useState<Mode>(systemMode);

  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      setMode((colorScheme as Mode) || 'dark');
    });
    return () => sub.remove();
  }, []);

  const toggle = () => setMode((m) => (m === 'dark' ? 'light' : 'dark'));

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
