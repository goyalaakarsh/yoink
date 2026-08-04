import { YoinkSettings } from './types';
import { THEME_TOKENS } from './themeTokens';

export const DEFAULT_SETTINGS: YoinkSettings = {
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
  chromeAskWhereDetected: null,
  themeMode: 'dark',
};

export const STORAGE_KEYS = {
  LIBRARY: 'yoink_library',
  SETTINGS: 'yoink_settings',
  DAILY_STATS: 'yoink_daily_stats',
  ACTIVE_TABS: 'yoink_active_tabs',
} as const;
