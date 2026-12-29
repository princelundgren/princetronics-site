import { useEffect, useState } from 'react';
import { getActiveThemeMode, syncDocumentThemeMode, THEME_CHANGE_EVENT, type ThemeMode } from './theme-mode';

/**
 * The visitor's mode, kept in step with the header's switch. Until mounted it is `system`; mounting writes the stored
 * mode to the document.
 */
export function useThemeMode(): ThemeMode {
  const [mode, setMode] = useState<ThemeMode>('system');

  useEffect(() => {
    const initial = getActiveThemeMode();
    setMode(initial);
    syncDocumentThemeMode(initial);

    const onChange = () => setMode(getActiveThemeMode());
    window.addEventListener(THEME_CHANGE_EVENT, onChange);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, onChange);
  }, []);

  return mode;
}
