import { THEME_TOKENS } from '../shared/themeTokens';

let indicatorEl: HTMLDivElement | null = null;
let actionsEl: HTMLDivElement | null = null;
let isHovered = false;
let onDeactivate: (() => void) | null = null;

function createSVGIcon(name: 'power' | 'scan' | 'settings'): string {
  const icons: Record<string, string> = {
    power: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>`,
    scan: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="1"/></svg>`,
    settings: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  };
  return icons[name];
}

function buildActionsHTML(): string {
  return `
    <div data-action="scan" style="
      display: flex; align-items: center; gap: 6px; padding: 5px 10px;
      cursor: pointer; border-radius: 6px; transition: background 0.15s;
      color: ${THEME_TOKENS.textSecondary}; font-size: 11px; font-weight: 500;
      white-space: nowrap;
    " onmouseenter="this.style.background='${THEME_TOKENS.surfaceRaised}'" onmouseleave="this.style.background='transparent'">
      ${createSVGIcon('scan')}
      <span>Scan Page</span>
    </div>
    <div data-action="settings" style="
      display: flex; align-items: center; gap: 6px; padding: 5px 10px;
      cursor: pointer; border-radius: 6px; transition: background 0.15s;
      color: ${THEME_TOKENS.textSecondary}; font-size: 11px; font-weight: 500;
      white-space: nowrap;
    " onmouseenter="this.style.background='${THEME_TOKENS.surfaceRaised}'" onmouseleave="this.style.background='transparent'">
      ${createSVGIcon('settings')}
      <span>Settings</span>
    </div>
    <div style="height: 1px; background: ${THEME_TOKENS.border}; margin: 2px 6px;"></div>
    <div data-action="deactivate" style="
      display: flex; align-items: center; gap: 6px; padding: 5px 10px;
      cursor: pointer; border-radius: 6px; transition: background 0.15s;
      color: ${THEME_TOKENS.destructive}; font-size: 11px; font-weight: 600;
      white-space: nowrap;
    " onmouseenter="this.style.background='rgba(239,68,68,0.1)'" onmouseleave="this.style.background='transparent'">
      ${createSVGIcon('power')}
      <span>Turn Off</span>
    </div>
  `;
}

function setupActionsEvents(): void {
  if (!actionsEl) return;
  actionsEl.addEventListener('click', (e) => {
    const target = (e.target as HTMLElement).closest('[data-action]') as HTMLElement;
    if (!target) return;
    const action = target.dataset.action;
    if (action === 'deactivate' && onDeactivate) {
      onDeactivate();
    } else if (action === 'scan') {
      chrome.runtime.sendMessage({ type: 'SCAN_PAGE' });
    } else if (action === 'settings') {
      chrome.runtime.sendMessage({ type: 'GET_STATE' });
    }
  });
}

export function showIndicator(deactivateCb: () => void): void {
  onDeactivate = deactivateCb;

  if (!indicatorEl) {
    indicatorEl = document.createElement('div');
    indicatorEl.id = 'yoink-floating-indicator';
    indicatorEl.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 2147483646;
      display: flex;
      flex-direction: column;
      align-items: center;
      opacity: 0;
      transform: scale(0.5) translateY(8px);
      transition: opacity 0.25s ease, transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
      pointer-events: auto;
    `;

    const logoBtn = document.createElement('div');
    logoBtn.style.cssText = `
      width: 36px;
      height: 36px;
      background: ${THEME_TOKENS.surface};
      border: 1px solid ${THEME_TOKENS.border};
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s, transform 0.15s;
      user-select: none;
    `;
    logoBtn.innerHTML = `
      <img src="${chrome.runtime.getURL('yoink-logo.png')}" style="width: 100%; height: 100%; object-fit: cover;" alt="Yoink" />
    `;
    logoBtn.addEventListener('mouseenter', () => {
      isHovered = true;
      logoBtn.style.background = THEME_TOKENS.surfaceRaised;
      logoBtn.style.borderColor = THEME_TOKENS.accent + '60';
      showActions();
    });
    logoBtn.addEventListener('mouseleave', () => {
      isHovered = false;
      logoBtn.style.background = THEME_TOKENS.surface;
      logoBtn.style.borderColor = THEME_TOKENS.border;
      scheduleHideActions();
    });
    logoBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (onDeactivate) onDeactivate();
    });
    indicatorEl.appendChild(logoBtn);

    actionsEl = document.createElement('div');
    actionsEl.style.cssText = `
      position: absolute;
      bottom: 44px;
      right: 0;
      background: ${THEME_TOKENS.surface};
      border: 1px solid ${THEME_TOKENS.border};
      border-radius: 10px;
      padding: 4px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6);
      display: flex;
      flex-direction: column;
      gap: 1px;
      min-width: 140px;
      opacity: 0;
      transform: translateY(6px) scale(0.95);
      pointer-events: none;
      transition: opacity 0.2s ease, transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    `;
    actionsEl.innerHTML = buildActionsHTML();
    actionsEl.addEventListener('mouseenter', () => {
      isHovered = true;
      cancelHideActions();
    });
    actionsEl.addEventListener('mouseleave', () => {
      isHovered = false;
      scheduleHideActions();
    });
    setupActionsEvents();
    indicatorEl.appendChild(actionsEl);

    document.body.appendChild(indicatorEl);
  }

  requestAnimationFrame(() => {
    if (indicatorEl) {
      indicatorEl.style.opacity = '1';
      indicatorEl.style.transform = 'scale(1) translateY(0)';
    }
  });
}

let hideActionsTimeout: ReturnType<typeof setTimeout> | null = null;

function showActions(): void {
  cancelHideActions();
  if (actionsEl) {
    actionsEl.style.opacity = '1';
    actionsEl.style.transform = 'translateY(0) scale(1)';
    actionsEl.style.pointerEvents = 'auto';
  }
}

function scheduleHideActions(): void {
  cancelHideActions();
  hideActionsTimeout = setTimeout(() => {
    if (!isHovered && actionsEl) {
      actionsEl.style.opacity = '0';
      actionsEl.style.transform = 'translateY(6px) scale(0.95)';
      actionsEl.style.pointerEvents = 'none';
    }
  }, 150);
}

function cancelHideActions(): void {
  if (hideActionsTimeout) {
    clearTimeout(hideActionsTimeout);
    hideActionsTimeout = null;
  }
}

export function hideIndicator(): void {
  if (indicatorEl) {
    indicatorEl.style.opacity = '0';
    indicatorEl.style.transform = 'scale(0.5) translateY(8px)';
  }
  onDeactivate = null;
}
