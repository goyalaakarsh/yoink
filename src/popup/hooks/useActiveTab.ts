import { useState, useEffect } from 'react';

export function useActiveTab() {
  const [isActive, setIsActive] = useState(false);
  const [downloadsToday, setDownloadsToday] = useState(0);
  const [isRestrictedTab, setIsRestrictedTab] = useState(false);

  const checkTab = () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab?.id || !tab?.url) return;

      const url = tab.url;
      const restricted =
        url.startsWith('chrome://') ||
        url.startsWith('edge://') ||
        url.startsWith('about:') ||
        url.startsWith('chrome-extension://');
      setIsRestrictedTab(restricted);

      if (restricted) {
        setIsActive(false);
        return;
      }

      chrome.runtime.sendMessage(
        { type: 'GET_STATE', payload: { tabId: tab.id } },
        (response) => {
          if (chrome.runtime.lastError) return;
          if (response) {
            setIsActive(!!response.active);
            if (typeof response.downloadsTodayCount === 'number') {
              setDownloadsToday(response.downloadsTodayCount);
            }
          }
        }
      );
    });
  };

  useEffect(() => {
    checkTab();
    const interval = setInterval(checkTab, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleYoink = () => {
    if (isRestrictedTab) return;

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab?.id) return;

      const actionType = isActive ? 'DEACTIVATE' : 'ACTIVATE';
      const nextState = !isActive;

      // Optimistically update UI
      setIsActive(nextState);

      chrome.runtime.sendMessage(
        { type: actionType, payload: { tabId: tab.id } },
        (response) => {
          if (chrome.runtime.lastError) {
            console.error('Yoink activation error:', chrome.runtime.lastError.message);
            setIsActive(isActive); // Revert on failure
            return;
          }
          if (response && typeof response.active === 'boolean') {
            setIsActive(response.active);
          }
        }
      );
    });
  };

  return { isActive, downloadsToday, isRestrictedTab, toggleYoink };
}
