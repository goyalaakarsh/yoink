import { useState, useEffect } from 'react';

export function useActiveTab() {
  const [isActive, setIsActive] = useState(false);
  const [downloadsToday, setDownloadsToday] = useState(0);
  const [isRestrictedTab, setIsRestrictedTab] = useState(false);

  const checkTab = () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab?.url) return;

      const url = tab.url;
      const restricted = url.startsWith('chrome://') || url.startsWith('edge://') || url.startsWith('about:');
      setIsRestrictedTab(restricted);

      if (restricted) {
        setIsActive(false);
        return;
      }

      chrome.runtime.sendMessage({ type: 'GET_STATE' }, (response) => {
        if (chrome.runtime.lastError) return;
        if (response) {
          setIsActive(response.active);
          if (typeof response.downloadsTodayCount === 'number') {
            setDownloadsToday(response.downloadsTodayCount);
          }
        }
      });
    });
  };

  useEffect(() => {
    checkTab();
    const interval = setInterval(checkTab, 1000);
    return () => clearInterval(interval);
  }, []);

  const toggleYoink = () => {
    if (isRestrictedTab) return;

    if (isActive) {
      chrome.runtime.sendMessage({ type: 'DEACTIVATE' }, () => {
        setIsActive(false);
      });
    } else {
      chrome.runtime.sendMessage({ type: 'ACTIVATE' }, () => {
        setIsActive(true);
      });
    }
  };

  return { isActive, downloadsToday, isRestrictedTab, toggleYoink };
}
