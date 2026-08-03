import { ScannedMedia } from '../shared/types';

export function scanPageForMedia(): ScannedMedia[] {
  const media: ScannedMedia[] = [];
  const seen = new Set<string>();

  function addMedia(url: string | null | undefined, type: ScannedMedia['type'], source: ScannedMedia['source'], element?: Element) {
    if (!url || url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('javascript:')) return;
    if (seen.has(url)) return;

    const cleanUrl = url.split('?')[0];
    if (seen.has(cleanUrl)) return;
    seen.add(url);
    seen.add(cleanUrl);

    let width: number | null = null;
    let height: number | null = null;
    let alt: string | null = null;

    if (element) {
      if (element instanceof HTMLImageElement) {
        width = element.naturalWidth || element.width;
        height = element.naturalHeight || element.height;
        alt = element.alt || null;
      } else if (element instanceof HTMLVideoElement) {
        width = element.videoWidth || element.width;
        height = element.videoHeight || element.height;
      } else {
        const rect = element.getBoundingClientRect();
        width = Math.round(rect.width);
        height = Math.round(rect.height);
      }
    }

    media.push({ url, alt, width, height, type, source });
  }

  // Phase 1: Direct img elements
  document.querySelectorAll('img').forEach((img) => {
    const htmlImg = img as HTMLImageElement;
    if (htmlImg.src && htmlImg.naturalWidth >= 16 && htmlImg.naturalHeight >= 16) {
      addMedia(htmlImg.src, 'image', 'img', img);
    }
    if (htmlImg.srcset) {
      htmlImg.srcset.split(',').forEach((entry: string) => {
        const url = entry.trim().split(/\s+/)[0];
        if (url && parseInt(entry.trim().split(/\s+/)[1]) >= 100) {
          addMedia(url, 'image', 'img', img);
        }
      });
    }
  });

  // Phase 2: picture > source elements
  document.querySelectorAll('picture source').forEach((source) => {
    const srcset = (source as HTMLSourceElement).srcset;
    if (srcset) {
      srcset.split(',').forEach((entry: string) => {
        const url = entry.trim().split(/\s+/)[0];
        addMedia(url, 'image', 'picture');
      });
    }
  });

  // Phase 3: video elements
  document.querySelectorAll('video').forEach((video) => {
    if (video.src) addMedia(video.src, 'video', 'video', video);
    if (video.currentSrc && video.currentSrc !== video.src) {
      addMedia(video.currentSrc, 'video', 'video', video);
    }
    video.querySelectorAll('source').forEach((source) => {
      if (source.src) addMedia(source.src, 'video', 'source', video);
    });
  });

  // Phase 4: CSS background images
  document.querySelectorAll('*').forEach((el) => {
    const style = window.getComputedStyle(el);
    const bg = style.backgroundImage;
    if (bg && bg !== 'none') {
      const matches = bg.matchAll(/url\(["']?([^"')]+)["']?\)/g);
      for (const match of matches) {
        const url = match[1];
        if (url && !url.startsWith('data:') && !url.startsWith('blob:')) {
          const rect = el.getBoundingClientRect();
          if (rect.width >= 32 && rect.height >= 32) {
            addMedia(url, 'image', 'bg', el);
          }
        }
      }
    }
  });

  // Phase 5: canvas elements
  document.querySelectorAll('canvas').forEach((canvas) => {
    try {
      if (canvas.width >= 16 && canvas.height >= 16) {
        const dataUrl = canvas.toDataURL('image/png');
        addMedia(dataUrl, 'image', 'canvas', canvas);
      }
    } catch {}
  });

  // Phase 6: SVG elements
  document.querySelectorAll('svg').forEach((svg) => {
    const rect = svg.getBoundingClientRect();
    if (rect.width >= 16 && rect.height >= 16) {
      try {
        const serializer = new XMLSerializer();
        const svgString = serializer.serializeToString(svg);
        const dataUrl = 'data:image/svg+xml;base64,' + btoa(svgString);
        addMedia(dataUrl, 'image', 'svg', svg);
      } catch {}
    }
  });

  return media;
}
