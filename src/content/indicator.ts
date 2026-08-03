import { THEME_TOKENS } from '../shared/themeTokens';

let indicatorEl: HTMLDivElement | null = null;

export function showIndicator(): void {
  if (!indicatorEl) {
    indicatorEl = document.createElement('div');
    indicatorEl.id = 'yoink-floating-indicator';
    indicatorEl.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 36px;
      height: 36px;
      background: ${THEME_TOKENS.surface};
      border: 2px solid ${THEME_TOKENS.accent};
      border-radius: 10px;
      z-index: 2147483646;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      box-shadow: 0 0 16px ${THEME_TOKENS.accentGlow}, 0 4px 12px rgba(0, 0, 0, 0.6);
      pointer-events: none;
      opacity: 0;
      transform: scale(0.5);
      transition: opacity 0.2s ease, transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    `;
    indicatorEl.innerHTML = `
      <img src="${chrome.runtime.getURL('yoink-logo.png')}" style="width: 100%; height: 100%; object-fit: cover;" alt="Yoink" />
    `;
    document.body.appendChild(indicatorEl);
  }

  requestAnimationFrame(() => {
    if (indicatorEl) {
      indicatorEl.style.opacity = '1';
      indicatorEl.style.transform = 'scale(1)';
    }
  });
}

export function hideIndicator(): void {
  if (indicatorEl) {
    indicatorEl.style.opacity = '0';
    indicatorEl.style.transform = 'scale(0.5)';
  }
}
