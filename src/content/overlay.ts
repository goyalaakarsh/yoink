import { DetectedImage } from '../utils/imageDetect';
import { THEME_TOKENS } from '../shared/themeTokens';

let overlayEl: HTMLDivElement | null = null;
let labelEl: HTMLDivElement | null = null;
let activeTarget: HTMLElement | null = null;
let toastContainer: HTMLDivElement | null = null;

export function playYoinkSound(): void {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.08);
  } catch {}
}

export function initOverlay(): void {
  if (!overlayEl) {
    overlayEl = document.createElement('div');
    overlayEl.id = 'yoink-hover-overlay';
    overlayEl.style.cssText = `
      position: absolute;
      pointer-events: none;
      z-index: 2147483645;
      border: 2px solid ${THEME_TOKENS.accent};
      background-color: ${THEME_TOKENS.accentMuted};
      box-shadow: 0 0 20px ${THEME_TOKENS.accentGlow}, inset 0 0 15px rgba(220, 38, 38, 0.15);
      border-radius: 6px;
      transition: top 90ms cubic-bezier(0.16, 1, 0.3, 1),
                  left 90ms cubic-bezier(0.16, 1, 0.3, 1),
                  width 90ms cubic-bezier(0.16, 1, 0.3, 1),
                  height 90ms cubic-bezier(0.16, 1, 0.3, 1),
                  opacity 100ms ease,
                  background-color 100ms ease,
                  transform 100ms ease;
      display: none;
      opacity: 0;
      box-sizing: border-box;
    `;

    labelEl = document.createElement('div');
    labelEl.style.cssText = `
      position: absolute;
      top: 8px;
      right: 8px;
      background: ${THEME_TOKENS.surfaceOverlay};
      color: ${THEME_TOKENS.accent};
      border: 1px solid ${THEME_TOKENS.accent};
      width: 24px;
      height: 24px;
      border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(8px);
      user-select: none;
    `;
    labelEl.innerHTML = `
      <img src="${chrome.runtime.getURL('yoink-logo-transparent-bg.png')}" style="width: 14px; height: 14px; object-fit: contain;" />
    `;
    overlayEl.appendChild(labelEl);

    document.body.appendChild(overlayEl);
  }
}

export function updateOverlay(detected: DetectedImage | null, highlightColor = THEME_TOKENS.accent): void {
  initOverlay();

  if (!overlayEl || !detected) {
    hideOverlay();
    return;
  }

  activeTarget = detected.element;
  const rect = activeTarget.getBoundingClientRect();
  const scrollX = window.scrollX || window.pageXOffset;
  const scrollY = window.scrollY || window.pageYOffset;

  overlayEl.style.top = `${rect.top + scrollY}px`;
  overlayEl.style.left = `${rect.left + scrollX}px`;
  overlayEl.style.width = `${rect.width}px`;
  overlayEl.style.height = `${rect.height}px`;
  overlayEl.style.borderColor = highlightColor;
  overlayEl.style.backgroundColor = `${highlightColor}18`;
  overlayEl.style.boxShadow = `0 0 20px ${highlightColor}45, inset 0 0 15px ${highlightColor}20`;

  if (labelEl) {
    labelEl.style.borderColor = highlightColor;
    labelEl.style.color = highlightColor;
  }

  if (overlayEl.style.display === 'none' || overlayEl.style.opacity === '0') {
    overlayEl.style.display = 'block';
    requestAnimationFrame(() => {
      if (overlayEl) overlayEl.style.opacity = '1';
    });
  }
}

export function hideOverlay(): void {
  if (overlayEl) {
    overlayEl.style.opacity = '0';
    setTimeout(() => {
      if (overlayEl && overlayEl.style.opacity === '0') {
        overlayEl.style.display = 'none';
      }
    }, 100);
  }
  activeTarget = null;
}

export function triggerPulse(highlightColor = THEME_TOKENS.accent, enableSound = true): void {
  if (enableSound) {
    playYoinkSound();
  }
  if (!overlayEl) return;
  overlayEl.style.backgroundColor = `${highlightColor}75`;
  overlayEl.style.transform = 'scale(1.015)';
  setTimeout(() => {
    if (overlayEl) {
      overlayEl.style.backgroundColor = `${highlightColor}18`;
      overlayEl.style.transform = 'scale(1)';
    }
  }, 160);
}

export function showToast(
  title: string,
  message: string,
  type: 'success' | 'error' | 'info' = 'success',
  imgUrl?: string
): void {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'yoink-toast-container';
    toastContainer.style.cssText = `
      position: fixed;
      bottom: 60px;
      right: 20px;
      z-index: 2147483647;
      display: flex;
      flex-direction: column-reverse;
      gap: 10px;
      pointer-events: none;
    `;
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  const borderColor = type === 'error' ? THEME_TOKENS.destructive : type === 'info' ? THEME_TOKENS.info : THEME_TOKENS.accent;
  const icon = type === 'error' ? '\u274C' : type === 'info' ? '\u2139\uFE0F' : '\u26A1';

  toast.style.cssText = `
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 14px;
    background: ${THEME_TOKENS.surface};
    border-left: 3px solid ${borderColor};
    border-top: 1px solid ${THEME_TOKENS.border};
    border-right: 1px solid ${THEME_TOKENS.border};
    border-bottom: 1px solid ${THEME_TOKENS.border};
    border-radius: 8px;
    box-shadow: 0 10px 25px -5px rgba(0,0,0,0.7), 0 0 15px ${borderColor}25;
    font-family: Inter, sans-serif;
    color: ${THEME_TOKENS.textPrimary};
    min-width: 260px;
    max-width: 340px;
    opacity: 0;
    transform: translateY(10px);
    transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  `;

  let imgHTML = '';
  if (imgUrl && type === 'success') {
    imgHTML = `
      <div style="width: 32px; height: 32px; border-radius: 4px; overflow: hidden; background: ${THEME_TOKENS.surfaceRaised}; flex-shrink: 0; border: 1px solid ${THEME_TOKENS.border};">
        <img src="${escapeHtml(imgUrl)}" style="width: 100%; height: 100%; object-fit: cover;" />
      </div>
    `;
  }

  toast.innerHTML = `
    ${imgHTML || `<span style="font-size: 16px;">${icon}</span>`}
    <div style="display: flex; flex-direction: column; overflow: hidden; flex: 1;">
      <span style="font-size: 12px; font-weight: 700; color: ${borderColor}; flex-shrink: 0;">${escapeHtml(title)}</span>
      <span style="font-size: 11px; color: #888888; text-overflow: ellipsis; overflow: hidden; white-space: nowrap; font-family: 'JetBrains Mono', monospace;">${escapeHtml(message)}</span>
    </div>
  `;

  toastContainer.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    setTimeout(() => {
      if (toastContainer && toastContainer.contains(toast)) {
        toastContainer.removeChild(toast);
      }
    }, 250);
  }, 2600);
}

function escapeHtml(str: string): string {
  return str.replace(/[&<>"']/g, (m) => {
    switch (m) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#039;';
      default: return m;
    }
  });
}
