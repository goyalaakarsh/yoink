let indicatorEl: HTMLDivElement | null = null;

export function showIndicator(): void {
  if (!indicatorEl) {
    indicatorEl = document.createElement('div');
    indicatorEl.id = 'yoink-floating-indicator';
    indicatorEl.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 34px;
      height: 34px;
      background: #1a1a1a;
      border: 2px solid #22c55e;
      border-radius: 50%;
      z-index: 2147483646;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 15px rgba(34, 197, 94, 0.3), 0 4px 12px rgba(0, 0, 0, 0.5);
      pointer-events: none;
      opacity: 0;
      transform: scale(0.5);
      transition: opacity 0.2s ease, transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
    `;
    indicatorEl.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="#22c55e" stroke="#22c55e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
      </svg>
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
