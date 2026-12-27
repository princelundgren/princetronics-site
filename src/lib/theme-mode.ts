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
