import { getSettings, addRecordToLibrary, getDailyStats } from '../shared/storage';
import { YoinkMessage, YoinkRecord } from '../shared/types';
import { generateFilename, extractDomain } from '../utils/filename';

const activeTabs = new Set<number>();
const tabDownloadCounts = new Map<number, number>();

interface PendingDownload {
  record: YoinkRecord;
  tabId?: number;
  showNotifications: boolean;
}

const pendingYoinks = new Map<number, PendingDownload>();

if (typeof chrome !== 'undefined' && chrome.storage) {
  chrome.storage.local.get(['yoink_active_tabs'], (res) => {
    if (res.yoink_active_tabs && Array.isArray(res.yoink_active_tabs)) {
      res.yoink_active_tabs.forEach((id: number) => activeTabs.add(id));
    }
  });
}

function persistActiveTabs() {
  if (typeof chrome !== 'undefined' && chrome.storage) {
    chrome.storage.local.set({ yoink_active_tabs: Array.from(activeTabs) });
  }
}

function updateBadge(tabId: number, isActive: boolean) {
  if (isActive) {
    chrome.action.setBadgeText({ tabId, text: 'ON' });
    chrome.action.setBadgeBackgroundColor({ tabId, color: '#22c55e' });
  } else {
    chrome.action.setBadgeText({ tabId, text: '' });
  }
}

chrome.downloads.onDeterminingFilename.addListener((item, suggest) => {
  const pending = pendingYoinks.get(item.id);
  if (pending) {
    suggest({ filename: pending.record.filename, conflictAction: 'uniquify' });
  } else {
    suggest();
  }
  return true;
});

chrome.downloads.onChanged.addListener(async (delta) => {
  const pending = pendingYoinks.get(delta.id);
  if (!pending) return;

  if (delta.state && delta.state.current === 'complete') {
    if (delta.fileSize && typeof delta.fileSize.current === 'number') {
      pending.record.fileSize = delta.fileSize.current;
    }

    await addRecordToLibrary(pending.record);
    pendingYoinks.delete(delta.id);

    if (pending.tabId && pending.showNotifications) {
      const displayFilename = pending.record.filename.split('/').pop() || pending.record.filename;
      chrome.tabs.sendMessage(pending.tabId, {
        type: 'SHOW_TOAST',
        payload: {
          title: 'Yoinked!',
          message: displayFilename,
          type: 'success',
          url: pending.record.url,
        },
      }).catch(() => {});
    }
  } else if (delta.state && delta.state.current === 'interrupted') {
    pendingYoinks.delete(delta.id);
    console.log('Yoink download cancelled or interrupted:', delta.error?.current);
  }
});

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const isActive = activeTabs.has(activeInfo.tabId);
  updateBadge(activeInfo.tabId, isActive);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'loading') {
    if (activeTabs.has(tabId)) {
      activeTabs.delete(tabId);
      tabDownloadCounts.delete(tabId);
      persistActiveTabs();
      updateBadge(tabId, false);
      chrome.tabs.sendMessage(tabId, { type: 'DEACTIVATE' }).catch(() => {});
    }
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  activeTabs.delete(tabId);
  tabDownloadCounts.delete(tabId);
  persistActiveTabs();
});

chrome.runtime.onMessage.addListener((message: YoinkMessage, sender, sendResponse) => {
  const targetTabId = (message.payload && 'tabId' in message.payload ? message.payload.tabId : undefined) || sender.tab?.id;

  if (message.type === 'ACTIVATE') {
    if (targetTabId) {
      activeTabs.add(targetTabId);
      persistActiveTabs();
      updateBadge(targetTabId, true);
      chrome.tabs.sendMessage(targetTabId, { type: 'ACTIVATE' }).catch(() => {});
    }
    sendResponse({ active: true });
    return true;
  }

  if (message.type === 'DEACTIVATE') {
    if (targetTabId) {
      activeTabs.delete(targetTabId);
      persistActiveTabs();
      updateBadge(targetTabId, false);
      chrome.tabs.sendMessage(targetTabId, { type: 'DEACTIVATE' }).catch(() => {});
    }
    sendResponse({ active: false });
    return true;
  }

  if (message.type === 'GET_STATE') {
    const isActive = targetTabId ? activeTabs.has(targetTabId) : false;
    getDailyStats().then((stats) => {
      sendResponse({ active: isActive, downloadsTodayCount: stats.count });
    });
    return true;
  }

  if (message.type === 'IMAGE_CLICKED') {
    handleImageDownload(message.payload, sender.tab).then((result) => {
      sendResponse(result);
    });
    return true;
  }

  return true;
});

interface ImagePayload {
  url: string;
  pageUrl: string;
  alt: string | null;
  width: number | null;
  height: number | null;
  srcType?: 'img' | 'bg' | 'picture' | 'canvas' | 'svg' | 'video';
}

async function handleImageDownload(payload: ImagePayload, tab?: chrome.tabs.Tab) {
  try {
    const settings = await getSettings();
    const domain = extractDomain(payload.pageUrl);

    const filename = generateFilename({
      url: payload.url,
      domain,
      alt: payload.alt,
      width: payload.width,
      height: payload.height,
      settings,
    });

    const saveAs = settings.saveAsMode === 'ask';

    const downloadId = await new Promise<number | null>((resolve) => {
      chrome.downloads.download(
        {
          url: payload.url,
          filename: filename,
          conflictAction: 'uniquify',
          saveAs: saveAs,
        },
        (id) => {
          if (chrome.runtime.lastError || !id) {
            console.error('Yoink download error:', chrome.runtime.lastError?.message);
            resolve(null);
          } else {
            resolve(id);
          }
        }
      );
    });

    if (!downloadId) {
      if (tab?.id && settings.showNotifications) {
        chrome.tabs.sendMessage(tab.id, {
          type: 'SHOW_TOAST',
          payload: {
            title: "Couldn't Yoink media",
            message: 'Download failed or prompt cancelled',
            type: 'error',
          },
        }).catch(() => {});
      }
      return { success: false, error: 'Download failed' };
    }

    const ext = filename.split('.').pop() || 'png';
    const isVideo = ['mp4', 'webm', 'ogv', 'mov', 'm4v', 'avi', 'mkv'].includes(ext);
    const record: YoinkRecord = {
      id: crypto.randomUUID(),
      url: payload.url,
      pageUrl: payload.pageUrl,
      domain,
      filename,
      alt: payload.alt,
      width: payload.width,
      height: payload.height,
      fileSize: null,
      mimeType: isVideo ? `video/${ext}` : `image/${ext}`,
      downloadedAt: Date.now(),
      downloadId,
    };

    pendingYoinks.set(downloadId, {
      record,
      tabId: tab?.id,
      showNotifications: settings.showNotifications,
    });

    if (tab?.id && settings.autoDeactivateAfter && settings.autoDeactivateAfter > 0) {
      const currentCount = (tabDownloadCounts.get(tab.id) || 0) + 1;
      tabDownloadCounts.set(tab.id, currentCount);

      if (currentCount >= settings.autoDeactivateAfter) {
        activeTabs.delete(tab.id);
        tabDownloadCounts.delete(tab.id);
        persistActiveTabs();
        updateBadge(tab.id, false);
        chrome.tabs.sendMessage(tab.id, { type: 'DEACTIVATE' }).catch(() => {});
      }
    }

    return { success: true, filename, downloadId };
  } catch (err) {
    console.error('Error handling image download:', err);
    return { success: false, error: String(err) };
  }
}
