import { YoinkRecord, YoinkSettings } from './types';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from './constants';

export async function getSettings(): Promise<YoinkSettings> {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEYS.SETTINGS], (result) => {
      resolve({ ...DEFAULT_SETTINGS, ...(result[STORAGE_KEYS.SETTINGS] || {}) });
    });
  });
}

export async function saveSettings(settings: YoinkSettings): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: settings }, resolve);
  });
}

export async function getLibrary(): Promise<YoinkRecord[]> {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEYS.LIBRARY], (result) => {
      resolve(result[STORAGE_KEYS.LIBRARY] || []);
    });
  });
}

export async function addRecordToLibrary(record: YoinkRecord): Promise<void> {
  const library = await getLibrary();
  library.unshift(record);
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEYS.LIBRARY]: library }, resolve);
  });
}

export async function removeRecordFromLibrary(id: string): Promise<void> {
  const library = await getLibrary();
  const filtered = library.filter((r) => r.id !== id);
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEYS.LIBRARY]: filtered }, resolve);
  });
}

export async function removeRecordsFromLibrary(ids: string[]): Promise<void> {
  const library = await getLibrary();
  const idSet = new Set(ids);
  const filtered = library.filter((r) => !idSet.has(r.id));
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEYS.LIBRARY]: filtered }, resolve);
  });
}

export async function clearLibrary(): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEYS.LIBRARY]: [] }, resolve);
  });
}

export async function getDailyStats(): Promise<{ count: number; date: string }> {
  return new Promise((resolve) => {
    chrome.storage.local.get([STORAGE_KEYS.DAILY_STATS], (result) => {
      const stats = result[STORAGE_KEYS.DAILY_STATS] || { count: 0, date: '' };
      const today = new Date().toISOString().split('T')[0];
      if (stats.date !== today) {
        resolve({ count: 0, date: today });
      } else {
        resolve(stats);
      }
    });
  });
}

export async function incrementDailyStats(): Promise<number> {
  const stats = await getDailyStats();
  const today = new Date().toISOString().split('T')[0];
  const newCount = stats.date === today ? stats.count + 1 : 1;
  return new Promise((resolve) => {
    chrome.storage.local.set(
      { [STORAGE_KEYS.DAILY_STATS]: { count: newCount, date: today } },
      () => resolve(newCount)
    );
  });
}
