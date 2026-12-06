import { useEffect, useState } from 'react';

export type ThemeMode = 'system' | 'light' | 'dark';

export const THEME_STORAGE_KEY = 'princetronics-theme';
export const THEME_CHANGE_EVENT = 'princetronics-theme-change';

let currentMode: ThemeMode | undefined;

export function readStoredThemeMode(): ThemeMode {
  if (typeof window === 'undefined') return 'system';
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (value === 'light' || value === 'dark') return value;
  } catch {
    // Storage may be unavailable in restricted contexts.
  }
  return 'system';
}

export function getActiveThemeMode(): ThemeMode {
  if (currentMode === undefined) currentMode = readStoredThemeMode();
  return currentMode;
}

export function resetThemeModeCache(): void {
  currentMode = undefined;
}

export function resolveEffectiveScheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'light' || mode === 'dark') return mode;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function syncDocumentThemeMode(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const targets = new Set<HTMLElement>([
    document.documentElement,
    ...document.querySelectorAll<HTMLElement>('[data-astryx-theme]'),
  ]);
  for (const el of targets) {
    if (mode === 'light' || mode === 'dark') {
      el.dataset.theme = mode;
      el.dataset.astryxScheme = mode;
      el.style.colorScheme = mode;
    } else {
      delete el.dataset.theme;
      delete el.dataset.astryxScheme;
      el.style.colorScheme = '';
    }
  }
}

export function setThemeMode(mode: ThemeMode): void {
  currentMode = mode;
  if (typeof window !== 'undefined') {
    try {
      if (mode === 'light' || mode === 'dark') {
        window.localStorage.setItem(THEME_STORAGE_KEY, mode);
      } else {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors; currentMode still tracks the active selection.
    }
    syncDocumentThemeMode(mode);
    window.dispatchEvent(new CustomEvent<ThemeMode>(THEME_CHANGE_EVENT, { detail: mode }));
  }
}

export function useThemeMode(): [ThemeMode, (mode: ThemeMode) => void, 'light' | 'dark'] {
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [effective, setEffective] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const initial = getActiveThemeMode();
    setModeState(initial);
    setEffective(resolveEffectiveScheme(initial));
    syncDocumentThemeMode(initial);

    const onChange = (event: Event) => {
      const next = (event as CustomEvent<ThemeMode>).detail ?? getActiveThemeMode();
      setModeState(next);
      setEffective(resolveEffectiveScheme(next));
    };

    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onMedia = () => {
      if (getActiveThemeMode() === 'system') setEffective(resolveEffectiveScheme('system'));
    };

    window.addEventListener(THEME_CHANGE_EVENT, onChange);
    media?.addEventListener('change', onMedia);
    return () => {
      window.removeEventListener(THEME_CHANGE_EVENT, onChange);
      media?.removeEventListener('change', onMedia);
    };
  }, []);

  const update = (next: ThemeMode) => {
    setModeState(next);
    setEffective(resolveEffectiveScheme(next));
    setThemeMode(next);
  };

  return [mode, update, effective];
}
