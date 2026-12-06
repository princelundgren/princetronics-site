import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getActiveThemeMode,
  readStoredThemeMode,
  resetThemeModeCache,
  resolveEffectiveScheme,
  setThemeMode,
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
} from '../src/lib/theme-mode';

function fakeElement() {
  return {
    dataset: {} as Record<string, string | undefined>,
    style: { colorScheme: '' },
  };
}

describe('theme-mode', () => {
  afterEach(() => {
    resetThemeModeCache();
    vi.unstubAllGlobals();
  });

  it('defaults to system when window is absent or storage is empty', () => {
    expect(readStoredThemeMode()).toBe('system');
    expect(resolveEffectiveScheme('system')).toBe('light');
    expect(resolveEffectiveScheme('dark')).toBe('dark');
    expect(resolveEffectiveScheme('light')).toBe('light');
  });

  it('persists light/dark mode, syncs html and all [data-astryx-theme] wrappers, and dispatches change event', () => {
    const store = new Map<string, string>();
    const root = fakeElement();
    const shell = fakeElement();
    const entry = fakeElement();
    const events: string[] = [];

    vi.stubGlobal('document', {
      documentElement: root,
      querySelectorAll: () => [root, shell, entry],
    });
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
        removeItem: (key: string) => store.delete(key),
      },
      matchMedia: () => ({ matches: false }),
      dispatchEvent: (event: CustomEvent) => {
        if (event.type === THEME_CHANGE_EVENT) events.push(String(event.detail));
        return true;
      },
    });

    setThemeMode('dark');
    expect(store.get(THEME_STORAGE_KEY)).toBe('dark');
    expect(getActiveThemeMode()).toBe('dark');
    expect(events).toEqual(['dark']);
    for (const el of [root, shell, entry]) {
      expect(el.dataset.theme).toBe('dark');
      expect(el.dataset.astryxScheme).toBe('dark');
      expect(el.style.colorScheme).toBe('dark');
    }

    setThemeMode('system');
    expect(store.has(THEME_STORAGE_KEY)).toBe(false);
    expect(events).toEqual(['dark', 'system']);
    for (const el of [root, shell, entry]) {
      expect(el.dataset.theme).toBeUndefined();
      expect(el.dataset.astryxScheme).toBeUndefined();
      expect(el.style.colorScheme).toBe('');
    }
  });

  it('resolves system scheme to dark when prefers-color-scheme: dark matches', () => {
    vi.stubGlobal('window', {
      matchMedia: () => ({ matches: true }),
    });
    expect(resolveEffectiveScheme('system')).toBe('dark');
  });

  it('keeps explicit user choice in memory when localStorage throws', () => {
    const root = fakeElement();
    vi.stubGlobal('document', {
      documentElement: root,
      querySelectorAll: () => [root],
    });
    vi.stubGlobal('window', {
      localStorage: {
        getItem: () => {
          throw new Error('SecurityError');
        },
        setItem: () => {
          throw new Error('SecurityError');
        },
        removeItem: () => {
          throw new Error('SecurityError');
        },
      },
      matchMedia: () => ({ matches: false }),
      dispatchEvent: () => true,
    });

    expect(getActiveThemeMode()).toBe('system');
    setThemeMode('dark');
    expect(readStoredThemeMode()).toBe('system');
    expect(getActiveThemeMode()).toBe('dark');
  });
});
