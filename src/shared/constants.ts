import { YoinkSettings } from './types';

export const DEFAULT_SETTINGS: YoinkSettings = {
  subfolderName: 'Yoink',
  saveAsMode: 'default',
  formatConversion: 'keep',
  includeAltInFilename: true,
  highlightColor: '#22c55e',
  showNotifications: true,
  playSoundEffect: true,
  autoDeactivateAfter: null,
  domainBlacklist: [],
  minFileSize: 0,
  preferredVideoFormat: 'mp4',
};

export const STORAGE_KEYS = {
  LIBRARY: 'yoink_library',
  SETTINGS: 'yoink_settings',
  DAILY_STATS: 'yoink_daily_stats',
  ACTIVE_TABS: 'yoink_active_tabs',
} as const;
