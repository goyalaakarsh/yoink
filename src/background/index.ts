import { getSettings, saveSettings, addRecordToLibrary, getDailyStats } from '../shared/storage';
import { YoinkMessage, YoinkRecord } from '../shared/types';
import { generateFilename, extractDomain } from '../utils/filename';
import { THEME_TOKENS } from '../shared/themeTokens';

const activeTabs = new Set<number>();
const tabDownloadCounts = new Map<number, number>();

interface PendingDownload {
  record: YoinkRecord;
  tabId?: number;
  showNotifications: boolean;
}

const pendingYoinks = new Map<number, PendingDownload>();

let activeTabsLoaded = false;
let activeTabsReadyResolve: () => void = () => {};
const activeTabsReady = new Promise<void>((resolve) => {
  activeTabsReadyResolve = resolve;
});

if (typeof chrome !== 'undefined' && chrome.storage) {
  chrome.storage.local.get(['yoink_active_tabs'], (res) => {
    if (res.yoink_active_tabs && Array.isArray(res.yoink_active_tabs)) {
      res.yoink_active_tabs.forEach((id: number) => activeTabs.add(id));
    }
    activeTabsLoaded = true;
    activeTabsReadyResolve();
  });
} else {
  activeTabsLoaded = true;
  activeTabsReadyResolve();
}

function persistActiveTabs() {
  if (typeof chrome !== 'undefined' && chrome.storage) {
    chrome.storage.local.set({ yoink_active_tabs: Array.from(activeTabs) });
  }
}

function updateBadge(tabId: number, isActive: boolean) {
  if (isActive) {
    chrome.action.setBadgeText({ tabId, text: 'ON' });
    chrome.action.setBadgeBackgroundColor({ tabId, color: THEME_TOKENS.accent });
  } else {
    chrome.action.setBadgeText({ tabId, text: '' });
  }
}

// Context Menu Setup
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'yoink-image',
    title: 'Yoink this image',
    contexts: ['image'],
  });
  chrome.contextMenus.create({
    id: 'yoink-video',
    title: 'Yoink this video',
    contexts: ['video'],
  });
  chrome.contextMenus.create({
    id: 'yoink-link',
    title: 'Yoink linked media',
    contexts: ['link'],
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab?.id) return;

  if (info.menuItemId === 'yoink-image' && info.srcUrl) {
    chrome.tabs.sendMessage(tab.id, {
      type: 'YOINK_URL',
      payload: {
        url: info.srcUrl,
        pageUrl: tab.url || '',
        alt: info.selectionText || null,
        srcType: 'img',
      },
    });
  } else if (info.menuItemId === 'yoink-video' && info.srcUrl) {
    chrome.tabs.sendMessage(tab.id, {
      type: 'YOINK_URL',
      payload: {
        url: info.srcUrl,
        pageUrl: tab.url || '',
        srcType: 'video',
      },
    });
  } else if (info.menuItemId === 'yoink-link' && info.linkUrl) {
    const url = info.linkUrl;
    const isMedia = /\.(jpg|jpeg|png|gif|webp|svg|avif|bmp|ico|mp4|webm|ogv|mov|m4v|avi|mkv)(\?|$)/i.test(url);
    if (isMedia) {
      chrome.tabs.sendMessage(tab.id, {
        type: 'YOINK_URL',
        payload: {
          url,
          pageUrl: tab.url || '',
          srcType: url.match(/\.(mp4|webm|ogv|mov|m4v|avi|mkv)/i) ? 'video' : 'img',
        },
      });
    }
  }
});

// Keyboard shortcut handler
chrome.commands.onCommand.addListener((command) => {
  if (command === 'toggle_yoink') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab?.id) return;

      if (activeTabs.has(tab.id)) {
        activeTabs.delete(tab.id);
        tabDownloadCounts.delete(tab.id);
        persistActiveTabs();
        updateBadge(tab.id, false);
        chrome.tabs.sendMessage(tab.id, { type: 'DEACTIVATE' }).catch(() => {});
      } else {
        activeTabs.add(tab.id);
        persistActiveTabs();
        updateBadge(tab.id, true);
        chrome.tabs.sendMessage(tab.id, { type: 'ACTIVATE' }).catch(() => {});
      }
    });
  }
});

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

  // Progress updates - bytesReceived and totalBytes may exist at runtime
  const bytesReceived = (delta as any).bytesReceived?.current || 0;
  const totalBytes = (delta as any).totalBytes?.current || 0;
  const state = delta.state?.current || 'in_progress';

  if (bytesReceived > 0 && pending.tabId) {
    chrome.tabs.sendMessage(pending.tabId, {
      type: 'DOWNLOAD_PROGRESS_UPDATE',
      payload: {
        downloadId: delta.id,
        bytesReceived,
        totalBytes,
        state,
      },
    }).catch(() => {});
  }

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
    const error = delta.error?.current;
    if (error === 'USER_CANCELED' && pending.tabId && pending.showNotifications) {
      chrome.tabs.sendMessage(pending.tabId, {
        type: 'SHOW_TOAST',
        payload: {
          title: 'Download Canceled',
          message: 'Save dialog prompt was closed or canceled',
          type: 'info',
        },
      }).catch(() => {});
    }
    pendingYoinks.delete(delta.id);
    console.log('Yoink download cancelled or interrupted:', error);
  }
});

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const isActive = activeTabs.has(activeInfo.tabId);
  updateBadge(activeInfo.tabId, isActive);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && !tab.url.startsWith('chrome://')) {
    activeTabsReady.then(() => {
      if (activeTabs.has(tabId)) {
        updateBadge(tabId, true);
        chrome.tabs.sendMessage(tabId, { type: 'ACTIVATE' }).catch(() => {});
      }
    });
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  activeTabs.delete(tabId);
  tabDownloadCounts.delete(tabId);
  persistActiveTabs();
});

async function ensureContentScriptInjected(tabId: number): Promise<boolean> {
  try {
    await chrome.tabs.sendMessage(tabId, { type: 'GET_STATE' });
    return true;
  } catch {
    try {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ['src/content/index.ts'],
      });
      return true;
    } catch (err) {
      console.warn('Could not inject content script into tab:', tabId, err);
      return false;
    }
  }
}

chrome.runtime.onMessage.addListener((message: YoinkMessage, sender, sendResponse) => {
  const payload = 'payload' in message ? message.payload : undefined;
  
  const getTabId = async (): Promise<number | undefined> => {
    if (payload && 'tabId' in payload && (payload as any).tabId) {
      return (payload as any).tabId;
    }
    if (sender.tab?.id) {
      return sender.tab.id;
    }
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return activeTab?.id;
  };

  if (message.type === 'ACTIVATE') {
    getTabId().then(async (tabId) => {
      if (tabId) {
        activeTabs.add(tabId);
        persistActiveTabs();
        updateBadge(tabId, true);
        await ensureContentScriptInjected(tabId);
        chrome.tabs.sendMessage(tabId, { type: 'ACTIVATE' }).catch(() => {});
      }
      sendResponse({ active: true });
    });
    return true;
  }

  if (message.type === 'DEACTIVATE') {
    getTabId().then((tabId) => {
      if (tabId) {
        activeTabs.delete(tabId);
        persistActiveTabs();
        updateBadge(tabId, false);
        chrome.tabs.sendMessage(tabId, { type: 'DEACTIVATE' }).catch(() => {});
      }
      sendResponse({ active: false });
    });
    return true;
  }

  if (message.type === 'GET_STATE') {
    activeTabsReady.then(() => {
      getTabId().then((tabId) => {
        const isActive = tabId ? activeTabs.has(tabId) : false;
        getDailyStats().then((stats) => {
          sendResponse({ active: isActive, downloadsTodayCount: stats.count });
        });
      });
    });
    return true;
  }

  if (message.type === 'IMAGE_CLICKED') {
    handleImageDownload((message as any).payload, sender.tab).then((result) => {
      sendResponse(result);
    });
    return true;
  }

  if (message.type === 'YOINK_URL') {
    const p = (message as any).payload;
    handleImageDownload({
      url: p.url,
      pageUrl: p.pageUrl || sender.tab?.url || '',
      alt: p.alt || null,
      width: p.width || null,
      height: p.height || null,
      srcType: p.srcType as any,
    }, sender.tab).then((result) => {
      sendResponse(result);
    });
    return true;
  }

  if (message.type === 'SCAN_PAGE') {
    getTabId().then(async (tabId) => {
      if (!tabId) {
        sendResponse({ media: [] });
        return;
      }
      await ensureContentScriptInjected(tabId);
      chrome.tabs.sendMessage(tabId, { type: 'SCAN_PAGE' }, (response) => {
        if (chrome.runtime.lastError) {
          console.warn('SCAN_PAGE runtime error:', chrome.runtime.lastError.message);
          sendResponse({ media: [] });
        } else {
          sendResponse(response || { media: [] });
        }
      });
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

    // Check domain blacklist
    if (settings.domainBlacklist && settings.domainBlacklist.length > 0) {
      const isBlacklisted = settings.domainBlacklist.some(
        (d) => domain.includes(d.trim().toLowerCase())
      );
      if (isBlacklisted) {
        return { success: false, error: 'Domain is blacklisted' };
      }
    }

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
