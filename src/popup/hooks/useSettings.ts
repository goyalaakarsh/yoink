import { useState, useEffect } from 'react';
import { YoinkSettings } from '../../shared/types';
import { DEFAULT_SETTINGS } from '../../shared/constants';

function applyTheme(themeMode: 'dark' | 'light' | 'system') {
  let activeTheme = themeMode;
  if (themeMode === 'system') {
    activeTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-theme', activeTheme);
}

export function useSettings() {
  const [settings, setSettings] = useState<YoinkSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chrome.storage.local.get(['yoink_settings'], (result) => {
      const merged = { ...DEFAULT_SETTINGS, ...(result.yoink_settings || {}) };
      setSettings(merged);
      applyTheme(merged.themeMode || 'dark');
      setLoading(false);
    });
  }, []);

  const updateSettings = (partial: Partial<YoinkSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      chrome.storage.local.set({ yoink_settings: next });
      if (partial.themeMode) {
        applyTheme(partial.themeMode);
      }
      return next;
    });
  };

  return { settings, updateSettings, loading };
}
