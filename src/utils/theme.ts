import { useEffect, useState, useCallback } from 'react';

export type ResolvedTheme = 'light' | 'dark';
export type StoredTheme = ResolvedTheme | null;

const COLOR_SCHEME_KEY = 'color-scheme';

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStoredTheme(): StoredTheme {
  try {
    const val = localStorage.getItem(COLOR_SCHEME_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applyColorSchemeMeta(stored: StoredTheme): void {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', stored ?? 'light dark');
  }
}

/**
 * Manages light/dark color-scheme state, defaulting to the device preference
 * while allowing a persistent manual override stored in localStorage.
 */
export function useTheme() {
  const [storedTheme, setStoredTheme] = useState<StoredTheme>(() => readStoredTheme());
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() => getSystemTheme());

  const resolvedTheme: ResolvedTheme = storedTheme ?? systemTheme;

  useEffect(() => {
    applyColorSchemeMeta(storedTheme);
  }, [storedTheme]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handleMediaChange);

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === COLOR_SCHEME_KEY) {
        setStoredTheme(readStoredTheme());
      }
    };
    window.addEventListener('storage', handleStorageChange);

    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const currentResolved: ResolvedTheme = storedTheme ?? getSystemTheme();
    const target: ResolvedTheme = currentResolved === 'dark' ? 'light' : 'dark';
    const currentSystem = getSystemTheme();

    // Revert to following the OS whenever toggling back to match the system scheme
    const nextStored: StoredTheme = target === currentSystem ? null : target;

    try {
      if (nextStored === null) {
        localStorage.removeItem(COLOR_SCHEME_KEY);
      } else {
        localStorage.setItem(COLOR_SCHEME_KEY, nextStored);
      }
    } catch {
      // Ignore storage errors (e.g., restricted cookies/storage)
    }

    setStoredTheme(nextStored);
    applyColorSchemeMeta(nextStored);
  }, [storedTheme]);

  return {
    theme: resolvedTheme,
    isFollowingSystem: storedTheme === null,
    toggleTheme,
  };
}
