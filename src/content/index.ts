import { detectImageAtPoint, DetectedImage } from '../utils/imageDetect';
import { showIndicator, hideIndicator } from './indicator';
import { updateOverlay, hideOverlay, triggerPulse, showToast } from './overlay';
import { scanPageForMedia } from './batchScan';
import { YoinkMessage } from '../shared/types';

let isYoinkActive = false;
let currentDetected: DetectedImage | null = null;

function init() {
  chrome.runtime.sendMessage({ type: 'GET_STATE' }, (response) => {
    if (chrome.runtime.lastError) return;
    if (response && response.active) {
      activate();
    }
  });
}

function activate() {
  if (isYoinkActive) return;
  isYoinkActive = true;
  showIndicator();
  attachListeners();
}

function deactivate() {
  if (!isYoinkActive) return;
  isYoinkActive = false;
  hideIndicator();
  hideOverlay();
  detachListeners();
}

let rafId: number | null = null;

function handleMouseMove(e: MouseEvent) {
  if (!isYoinkActive) return;

  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(() => {
    const target = e.target as HTMLElement;
    if (!target) return;

    if (
      target.closest('#yoink-floating-indicator') ||
      target.closest('#yoink-hover-overlay') ||
      target.closest('#yoink-toast-container')
    ) {
      return;
    }

    const detected = detectImageAtPoint(e.clientX, e.clientY, target);
    currentDetected = detected;

    if (detected) {
      updateOverlay(detected);
      document.body.style.cursor = 'crosshair';
    } else {
      hideOverlay();
      document.body.style.cursor = '';
    }
  });
}

function handleClick(e: MouseEvent) {
  if (!isYoinkActive) return;

  const target = e.target as HTMLElement;
  if (
    target &&
    (target.closest('#yoink-floating-indicator') ||
      target.closest('#yoink-hover-overlay') ||
      target.closest('#yoink-toast-container'))
  ) {
    return;
  }

  const detected = currentDetected || detectImageAtPoint(e.clientX, e.clientY, target);

  if (detected) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    triggerPulse();

    const payload = {
      url: detected.url,
      pageUrl: window.location.href,
      alt: detected.alt,
      width: detected.width,
      height: detected.height,
      srcType: detected.srcType,
    };

    chrome.runtime.sendMessage({
      type: 'IMAGE_CLICKED',
      payload,
    });
  }
}

function handleScroll() {
  if (isYoinkActive && currentDetected) {
    updateOverlay(currentDetected);
  }
}

function attachListeners() {
  window.addEventListener('mousemove', handleMouseMove, { passive: true });
  window.addEventListener('click', handleClick, { capture: true });
  window.addEventListener('scroll', handleScroll, { passive: true });
}

function detachListeners() {
  window.removeEventListener('mousemove', handleMouseMove);
  window.removeEventListener('click', handleClick, { capture: true });
  window.removeEventListener('scroll', handleScroll);
  document.body.style.cursor = '';
}

chrome.runtime.onMessage.addListener((message: YoinkMessage, _sender, sendResponse) => {
  if (message.type === 'GET_STATE') {
    sendResponse({ active: isYoinkActive });
    return true;
  } else if (message.type === 'ACTIVATE') {
    activate();
    sendResponse({ active: true });
    return true;
  } else if (message.type === 'DEACTIVATE') {
    deactivate();
    sendResponse({ active: false });
    return true;
  } else if (message.type === 'SHOW_TOAST') {
    showToast(message.payload.title, message.payload.message, message.payload.type, message.payload.url);
    return true;
  } else if (message.type === 'SCAN_PAGE') {
    const media = scanPageForMedia();
    sendResponse({ media });
    return true;
  } else if (message.type === 'YOINK_URL') {
    triggerPulse();
    const p = message.payload;
    chrome.runtime.sendMessage({
      type: 'IMAGE_CLICKED',
      payload: {
        url: p.url,
        pageUrl: p.pageUrl || window.location.href,
        alt: p.alt || null,
        width: p.width || null,
        height: p.height || null,
        srcType: (p.srcType as any) || 'img',
      },
    });
    sendResponse({ success: true });
    return true;
  }
  return true;
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
