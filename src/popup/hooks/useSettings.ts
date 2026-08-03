import { useState, useEffect } from 'react';
import { THEME_TOKENS } from '../../shared/themeTokens';

interface Settings {
  subfolderName: string;
  saveAsMode: 'default' | 'ask';
  formatConversion: 'keep' | 'png' | 'jpg';
  includeAltInFilename: boolean;
  highlightColor: string;
  showNotifications: boolean;
  playSoundEffect: boolean;
  autoDeactivateAfter: number | null;
  domainBlacklist: string[];
  minFileSize: number;
  preferredVideoFormat: 'mp4' | 'webm';
}

const DEFAULT_SETTINGS: Settings = {
  subfolderName: 'Yoink',
  saveAsMode: 'default',
  formatConversion: 'keep',
  includeAltInFilename: true,
  highlightColor: THEME_TOKENS.accent,
  showNotifications: true,
  playSoundEffect: true,
  autoDeactivateAfter: null,
  domainBlacklist: [],
  minFileSize: 0,
  preferredVideoFormat: 'mp4',
};

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chrome.storage.local.get(['yoink_settings'], (result) => {
      if (result.yoink_settings) {
        setSettings({ ...DEFAULT_SETTINGS, ...result.yoink_settings });
      }
      setLoading(false);
    });
  }, []);

  const updateSettings = (partial: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      chrome.storage.local.set({ yoink_settings: next });
      return next;
    });
  };

  return { settings, updateSettings, loading };
}
