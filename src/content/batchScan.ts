import { ScannedMedia } from '../shared/types';

export function scanPageForMedia(): ScannedMedia[] {
  const media: ScannedMedia[] = [];
  const seen = new Set<string>();

  function resolveUrl(url: string): string | null {
    if (!url || url.startsWith('javascript:')) return null;
    if (url.startsWith('data:') || url.startsWith('blob:')) return url;
    try {
      return new URL(url, document.baseURI || window.location.href).href;
    } catch {
      return null;
    }
  }

  function normalizeForDedup(url: string): string {
    try {
      const u = new URL(url);
      const host = u.hostname;
      let path = u.pathname;

      // Pinterest CDN size variants: /236x/, /564x/, /736x/, /originals/
      if (host.includes('pinimg.com')) {
        path = path.replace(/\/(236x|474x|564x|736x|originals)\//, '/_normalized/');
      }

      // Cloudinary resize patterns: /w_100,h_100/, /c_scale,w_100/
      path = path.replace(/\/[a-z]+_\d+(?:,[a-z]+_\d+)*\//, '/_normalized/');

      // Shopify CDN: /widthxheight/
      path = path.replace(/\/\d+x\d+\//, '/_normalized/');

      // Strip common tracking/cache-bust query params
      u.searchParams.delete('w');
      u.searchParams.delete('h');
      u.searchParams.delete('q');
      u.searchParams.delete('fit');
      u.searchParams.delete('auto');
      u.searchParams.append('_norm', '1');

      u.pathname = path;
      return u.href;
    } catch {
      return url;
    }
  }

  function addMedia(
    rawUrl: string | null | undefined,
    type: ScannedMedia['type'],
    source: ScannedMedia['source'],
    element?: Element
  ) {
    if (!rawUrl) return;
    const absUrl = resolveUrl(rawUrl);
    if (!absUrl) return;
    const dedupKey = normalizeForDedup(absUrl);
    if (seen.has(dedupKey)) return;
    seen.add(dedupKey);

    let width: number | null = null;
    let height: number | null = null;
    let alt: string | null = null;

    if (element) {
      if (element instanceof HTMLImageElement) {
        width = element.naturalWidth || element.width || null;
        height = element.naturalHeight || element.height || null;
        alt = element.alt || null;
      } else if (element instanceof HTMLVideoElement) {
        width = element.videoWidth || element.width || null;
        height = element.videoHeight || element.height || null;
      } else {
        const rect = element.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          width = Math.round(rect.width);
          height = Math.round(rect.height);
        }
      }
    }

    media.push({ url: absUrl, alt, width, height, type, source });
  }

  // Phase 1: Direct img elements
  document.querySelectorAll('img').forEach((img) => {
    const htmlImg = img as HTMLImageElement;
    if (htmlImg.src) {
      addMedia(htmlImg.src, 'image', 'img', img);
    }
    if (htmlImg.srcset) {
      htmlImg.srcset.split(',').forEach((entry: string) => {
        const parts = entry.trim().split(/\s+/);
        if (parts[0]) {
          addMedia(parts[0], 'image', 'img', img);
        }
      });
    }
  });

  // Phase 2: picture > source elements
  document.querySelectorAll('picture source').forEach((source) => {
    const srcset = (source as HTMLSourceElement).srcset;
    if (srcset) {
      srcset.split(',').forEach((entry: string) => {
        const parts = entry.trim().split(/\s+/);
        if (parts[0]) {
          addMedia(parts[0], 'image', 'picture');
        }
      });
    }
  });

  // Phase 3: video & source elements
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
          if (rect.width >= 16 && rect.height >= 16) {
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
    if (rect.width >= 24 && rect.height >= 24) {
      try {
        const serializer = new XMLSerializer();
        const svgString = serializer.serializeToString(svg);
        const dataUrl = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgString)));
        addMedia(dataUrl, 'image', 'svg', svg);
      } catch {}
    }
  });

  // Phase 7: Media links (e.g. <a href="photo.png">)
  const mediaLinkRegex = /\.(jpg|jpeg|png|gif|webp|svg|avif|bmp|ico|mp4|webm|ogv|mov|m4v)(\?|$)/i;
  document.querySelectorAll('a[href]').forEach((link) => {
    const href = (link as HTMLAnchorElement).href;
    if (href && mediaLinkRegex.test(href)) {
      const isVideo = /\.(mp4|webm|ogv|mov|m4v)(\?|$)/i.test(href);
      addMedia(href, isVideo ? 'video' : 'image', 'img');
    }
  });

  return media;
}
