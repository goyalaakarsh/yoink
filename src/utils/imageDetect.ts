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
  if (
    style.display === 'none' ||
    style.visibility === 'hidden' ||
    style.opacity === '0' ||
    (el as HTMLElement).offsetParent === null
  ) {
    return false;
  }

  const rect = el.getBoundingClientRect();
  if (rect.width <= 2 || rect.height <= 2) return false;

  // Check if element is completely out of viewport
  if (
    rect.right < -20 ||
    rect.left > window.innerWidth + 20 ||
    rect.bottom < -20 ||
    rect.top > window.innerHeight + 20
  ) {
    return false;
  }

  return true;
}

function containsPoint(rect: DOMRect, x: number, y: number, padding = 1): boolean {
  return (
    x >= rect.left - padding &&
    x <= rect.right + padding &&
    y >= rect.top - padding &&
    y <= rect.bottom + padding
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

export function extractVideoUrl(video: HTMLVideoElement): string | null {
  if (video.currentSrc && !video.currentSrc.startsWith('blob:')) {
    return video.currentSrc;
  }
  if (video.src && !video.src.startsWith('blob:')) {
    return video.src;
  }

  // Check <source> elements inside <video>
  const sources = Array.from(video.querySelectorAll('source'));
  for (const source of sources) {
    const src = source.getAttribute('src') || source.src;
    if (src && !src.startsWith('blob:')) {
      return src;
    }
  }

  // Check data attributes
  const dataSrc = video.getAttribute('data-src') || video.dataset.src || video.getAttribute('data-video-url');
  if (dataSrc) return dataSrc;

  // Fallback to blob url or currentSrc if nothing else
  if (video.currentSrc) return video.currentSrc;
  if (video.src) return video.src;

  // Fallback to source blob
  for (const source of sources) {
    const src = source.getAttribute('src') || source.src;
    if (src) return src;
  }

  // Fallback to video poster image if video file cannot be determined
  if (video.poster) return video.poster;

  return null;
}

function getVideoDimensions(video: HTMLVideoElement): { width: number; height: number } | null {
  if (video.videoWidth && video.videoHeight) {
    return { width: video.videoWidth, height: video.videoHeight };
  }
  return null;
}

function isTextOrContentElement(el: HTMLElement): boolean {
  const tag = el.tagName.toLowerCase();
  if (['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'button', 'input', 'textarea', 'select', 'label'].includes(tag)) {
    return true;
  }
  // Check text content length if element has no media children
  const hasMediaChild = el.querySelector('img, video, svg, canvas') !== null;
  if (!hasMediaChild && el.textContent && el.textContent.trim().length > 30) {
    return true;
  }
  return false;
}

function isStructuralLayoutContainer(el: HTMLElement, rect: DOMRect): boolean {
  const tag = el.tagName.toLowerCase();
  if (['html', 'body', 'main', 'aside', 'nav', 'header', 'footer'].includes(tag)) {
    return true;
  }
  // If element takes up more than 70% of viewport width AND height, treat as page wrapper container
  if (rect.width > window.innerWidth * 0.7 && rect.height > window.innerHeight * 0.7) {
    return true;
  }
  return false;
}

export function detectImageAtPoint(x: number, y: number, target?: HTMLElement): DetectedImage | null {
  const topEl = document.elementFromPoint(x, y) as HTMLElement | null;
  if (!topEl) return null;

  if (
    topEl.id?.startsWith('yoink-') ||
    topEl.closest?.('#yoink-floating-indicator, #yoink-hover-overlay, #yoink-toast-container')
  ) {
    return null;
  }

  const stack = document.elementsFromPoint(x, y);

  for (const el of stack) {
    const htmlEl = el as HTMLElement;
    if (!htmlEl || !isVisible(htmlEl)) continue;

    const rect = htmlEl.getBoundingClientRect();
    if (!containsPoint(rect, x, y)) continue;

    // Stop if we hit an opaque text/content element (e.g. paragraph, description box, button) that has no media children
    if (isTextOrContentElement(htmlEl)) {
      return null;
    }

    // 1. Direct HTMLVideoElement
    if (htmlEl instanceof HTMLVideoElement) {
      const videoUrl = extractVideoUrl(htmlEl);
      if (videoUrl) {
        const dims = getVideoDimensions(htmlEl);
        return {
          element: htmlEl,
          url: videoUrl,
          alt: null,
          width: dims?.width || htmlEl.clientWidth,
          height: dims?.height || htmlEl.clientHeight,
          srcType: 'video',
        };
      }
    }

    // 2. Direct HTMLImageElement
    if (htmlEl instanceof HTMLImageElement && htmlEl.src) {
      return {
        element: htmlEl,
        url: htmlEl.src,
        alt: htmlEl.alt || null,
        width: htmlEl.naturalWidth || htmlEl.clientWidth,
        height: htmlEl.naturalHeight || htmlEl.clientHeight,
        srcType: 'img',
      };
    }

    // 3. Direct HTMLCanvasElement
    if (htmlEl instanceof HTMLCanvasElement) {
      try {
        const dataUrl = htmlEl.toDataURL('image/png');
        return {
          element: htmlEl,
          url: dataUrl,
          alt: null,
          width: htmlEl.width || htmlEl.clientWidth,
          height: htmlEl.height || htmlEl.clientHeight,
          srcType: 'canvas',
        };
      } catch {}
    }

    // 4. Direct SVGElement
    if (htmlEl instanceof SVGElement || htmlEl.tagName?.toLowerCase() === 'svg') {
      try {
        const svgEl = htmlEl as unknown as SVGElement;
        const serializer = new XMLSerializer();
        let svgString = serializer.serializeToString(svgEl);
        if (!svgString.includes('xmlns=')) {
          svgString = svgString.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
        }
        const dataUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
        return {
          element: htmlEl,
          url: dataUrl,
          alt: null,
          width: rect.width,
          height: rect.height,
          srcType: 'svg',
        };
      } catch {}
    }

    // 5. Click Overlays & Wrappers over Videos (checks descendants within bounding box)
    const childVideos = Array.from(htmlEl.querySelectorAll('video')) as HTMLVideoElement[];
    for (const childVideo of childVideos) {
      if (!isVisible(childVideo)) continue;
      const vRect = childVideo.getBoundingClientRect();
      if (containsPoint(vRect, x, y)) {
        const videoUrl = extractVideoUrl(childVideo);
        if (videoUrl) {
          const dims = getVideoDimensions(childVideo);
          return {
            element: childVideo,
            url: videoUrl,
            alt: null,
            width: dims?.width || childVideo.clientWidth,
            height: dims?.height || childVideo.clientHeight,
            srcType: 'video',
          };
        }
      }
    }

    // 6. Click Overlays & Wrappers over Images (checks descendants within bounding box)
    const childImgs = Array.from(htmlEl.querySelectorAll('img')) as HTMLImageElement[];
    for (const childImg of childImgs) {
      if (!childImg.src || !isVisible(childImg)) continue;
      const imgRect = childImg.getBoundingClientRect();
      if (containsPoint(imgRect, x, y)) {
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

    // 7. CSS Background Image (Allowed for all sizes EXCEPT structural layout containers like <body> or 70%+ viewport wrappers)
    if (!isStructuralLayoutContainer(htmlEl, rect)) {
      const bgUrl = extractBgUrl(htmlEl);
      if (bgUrl && !bgUrl.startsWith('data:')) {
        if (rect.width >= 16 && rect.height >= 16) {
          return {
            element: htmlEl,
            url: bgUrl,
            alt: null,
            width: rect.width,
            height: rect.height,
            srcType: 'bg',
          };
        }
      }
    }
  }

  return null;
}
