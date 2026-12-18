import { useEffect, useState } from 'react';
import { getThemeColors } from '../constants/theme';
import { getThemeMode, setThemeMode } from '../db/offlineStore';

const listeners = new Set();

/**
 * Shares the user's light/dark theme preference across all screens via SQLite.
 */
export function useTheme() {
  const [mode, setMode] = useState(() => getThemeMode());

  useEffect(() => {
    const onChange = (nextMode) => setMode(nextMode);
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  const setTheme = (nextMode) => {
    const saved = setThemeMode(nextMode);
    listeners.forEach((notify) => notify(saved));
  };

  const toggleTheme = () => {
    setTheme(mode === 'dark' ? 'light' : 'dark');
  };

  return {
    mode,
    isDark: mode === 'dark',
    colors: getThemeColors(mode),
    setTheme,
    toggleTheme,
  };
}
