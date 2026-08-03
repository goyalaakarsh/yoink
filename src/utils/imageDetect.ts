export interface DetectedImage {
  element: HTMLElement;
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
  srcType: 'img' | 'bg' | 'picture' | 'canvas' | 'svg' | 'video';
}

function isVisible(el: Element): boolean {
  const style = window.getComputedStyle(el);
  return (
    style.display !== 'none' &&
    style.visibility !== 'hidden' &&
    style.opacity !== '0' &&
    (el as HTMLElement).offsetParent !== null
  );
}

function extractBgUrl(el: Element): string | null {
  const style = window.getComputedStyle(el);
  const bg = style.backgroundImage;
  if (bg && bg !== 'none') {
    const match = bg.match(/url\(["']?(.+?)["']?\)/);
    if (match) return match[1];
  }
  return null;
}

function isDataUrlVideo(dataUrl: string): boolean {
  return dataUrl.startsWith('data:video/');
}

function getVideoDimensions(video: HTMLVideoElement): { width: number; height: number } | null {
  if (video.videoWidth && video.videoHeight) {
    return { width: video.videoWidth, height: video.videoHeight };
  }
  return null;
}

function findVideoInAncestors(el: HTMLElement, tolerance = 10): HTMLVideoElement | null {
  let current: HTMLElement | null = el;
  for (let i = 0; i < 4 && current; i++) {
    const videos = current.querySelectorAll('video');
    for (const video of videos) {
      if (!video.src && !video.currentSrc) continue;
      const rect = video.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      if (
        Math.abs(rect.left - elRect.left) <= tolerance &&
        Math.abs(rect.top - elRect.top) <= tolerance &&
        Math.abs(rect.right - elRect.right) <= tolerance &&
        Math.abs(rect.bottom - elRect.bottom) <= tolerance
      ) {
        return video;
      }
    }
    current = current.parentElement;
  }
  return null;
}

function findImgInAncestors(el: HTMLElement, tolerance = 10): HTMLImageElement | null {
  let current: HTMLElement | null = el;
  for (let i = 0; i < 4 && current; i++) {
    const imgs = current.querySelectorAll('img');
    for (const img of imgs) {
      if (!img.src) continue;
      const rect = img.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      if (
        Math.abs(rect.left - elRect.left) <= tolerance &&
        Math.abs(rect.top - elRect.top) <= tolerance &&
        Math.abs(rect.right - elRect.right) <= tolerance &&
        Math.abs(rect.bottom - elRect.bottom) <= tolerance
      ) {
        return img;
      }
    }
    current = current.parentElement;
  }
  return null;
}

export function detectImageAtPoint(x: number, y: number, target: HTMLElement): DetectedImage | null {
  const elements = document.elementsFromPoint(x, y);

  for (const el of elements) {
    if (el.id?.startsWith('yoink-') || (el as HTMLElement)?.closest?.('#yoink-floating-indicator, #yoink-hover-overlay, #yoink-toast-container')) {
      continue;
    }

    // Phase A: Direct elements
    if (el instanceof HTMLImageElement && el.src) {
      if (!isVisible(el)) continue;
      return {
        element: el,
        url: el.src,
        alt: el.alt || null,
        width: el.naturalWidth || el.clientWidth,
        height: el.naturalHeight || el.clientHeight,
        srcType: 'img',
      };
    }

    if (el instanceof HTMLVideoElement && (el.src || el.currentSrc)) {
      if (!isVisible(el)) continue;
      const dims = getVideoDimensions(el);
      return {
        element: el,
        url: el.currentSrc || el.src,
        alt: null,
        width: dims?.width || el.clientWidth,
        height: dims?.height || el.clientHeight,
        srcType: 'video',
      };
    }

    if (el instanceof HTMLCanvasElement) {
      try {
        const dataUrl = el.toDataURL('image/png');
        return {
          element: el,
          url: dataUrl,
          alt: null,
          width: el.width,
          height: el.height,
          srcType: 'canvas',
        };
      } catch {}
    }

    if (el instanceof SVGElement) {
      try {
        const serializer = new XMLSerializer();
        const svgString = serializer.serializeToString(el);
        const dataUrl = 'data:image/svg+xml;base64,' + btoa(svgString);
        const rect = el.getBoundingClientRect();
        return {
          element: el as unknown as HTMLElement,
          url: dataUrl,
          alt: null,
          width: rect.width,
          height: rect.height,
          srcType: 'svg',
        };
      } catch {}
    }

    // Phase B: Container children
    if (el instanceof HTMLElement) {
      const childImg = el.querySelector('img');
      if (childImg?.src && isVisible(childImg)) {
        const rect = childImg.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        if (
          Math.abs(rect.left - elRect.left) <= 5 &&
          Math.abs(rect.top - elRect.top) <= 5
        ) {
          return {
            element: childImg,
            url: childImg.src,
            alt: childImg.alt || null,
            width: childImg.naturalWidth || childImg.clientWidth,
            height: childImg.naturalHeight || childImg.clientHeight,
            srcType: 'img',
          };
        }
      }

      const childVideo = el.querySelector('video');
      if (childVideo && (childVideo.src || childVideo.currentSrc) && isVisible(childVideo)) {
        const dims = getVideoDimensions(childVideo);
        return {
          element: childVideo,
          url: childVideo.currentSrc || childVideo.src,
          alt: null,
          width: dims?.width || childVideo.clientWidth,
          height: dims?.height || childVideo.clientHeight,
          srcType: 'video',
        };
      }
    }

    // Phase C: Ancestor search for img/video
    const ancestorVideo = findVideoInAncestors(el as HTMLElement);
    if (ancestorVideo) {
      const dims = getVideoDimensions(ancestorVideo);
      return {
        element: ancestorVideo,
        url: ancestorVideo.currentSrc || ancestorVideo.src,
        alt: null,
        width: dims?.width || ancestorVideo.clientWidth,
        height: dims?.height || ancestorVideo.clientHeight,
        srcType: 'video',
      };
    }

    const ancestorImg = findImgInAncestors(el as HTMLElement);
    if (ancestorImg) {
      return {
        element: ancestorImg,
        url: ancestorImg.src,
        alt: ancestorImg.alt || null,
        width: ancestorImg.naturalWidth || ancestorImg.clientWidth,
        height: ancestorImg.naturalHeight || ancestorImg.clientHeight,
        srcType: 'img',
      };
    }

    // Phase D: CSS background images
    const bgUrl = extractBgUrl(el);
    if (bgUrl && !bgUrl.startsWith('data:')) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 20 && rect.height > 20) {
        return {
          element: el as HTMLElement,
          url: bgUrl,
          alt: null,
          width: rect.width,
          height: rect.height,
          srcType: 'bg',
        };
      }
    }
  }

  return null;
}
