import { YoinkSettings } from '../shared/types';

interface FilenameParams {
  url: string;
  domain: string;
  alt: string | null;
  width: number | null;
  height: number | null;
  settings: YoinkSettings;
}

const MEANINGLESS_WORDS = new Set([
  'image', 'img', 'photo', 'picture', 'icon', 'logo', 'video', 'untitled',
]);

function sanitizeSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-_]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .split('-')
    .filter((word) => word.length > 1 && !MEANINGLESS_WORDS.has(word))
    .slice(0, 5)
    .join('-');
}

function getExtension(url: string): string {
  if (url.startsWith('data:')) {
    const match = url.match(/data:([^;]+)/);
    if (match) {
      const mime = match[1];
      if (mime.includes('png')) return 'png';
      if (mime.includes('jpeg') || mime.includes('jpg')) return 'jpg';
      if (mime.includes('webp')) return 'webp';
      if (mime.includes('gif')) return 'gif';
      if (mime.includes('svg')) return 'svg';
      if (mime.includes('video')) return 'mp4';
    }
    return 'png';
  }

  try {
    const pathname = new URL(url).pathname;
    const match = pathname.match(/\.(\w+)(?:\?.*)?$/);
    if (match) {
      const ext = match[1].toLowerCase();
      const validExts = [
        'png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'avif', 'bmp', 'ico',
        'mp4', 'webm', 'ogv', 'mov', 'm4v', 'avi', 'mkv',
      ];
      if (validExts.includes(ext)) return ext;
    }
  } catch {}
  return 'png';
}

function extractDomain(pageUrl: string): string {
  try {
    const hostname = new URL(pageUrl).hostname;
    return hostname.replace(/^www\./, '');
  } catch {
    return 'unknown';
  }
}

function formatDate(): { date: string; time: string } {
  const now = new Date();
  const date = now.toISOString().split('T')[0];
  const time = [
    now.getHours().toString().padStart(2, '0'),
    now.getMinutes().toString().padStart(2, '0'),
    now.getSeconds().toString().padStart(2, '0'),
  ].join('');
  return { date, time };
}

export function generateFilename(params: FilenameParams): string {
  const { url, domain, alt, width, height, settings } = params;
  const parts: string[] = [];

  if (settings.includeAltInFilename && alt) {
    const slug = sanitizeSlug(alt);
    if (slug) parts.push(slug);
  }

  const sanitizedDomain = domain.replace(/^www\./, '').replace(/[^a-z0-9.-]/g, '').toLowerCase();
  parts.push(sanitizedDomain);

  const { date, time } = formatDate();
  parts.push(date);
  parts.push(time);

  if (width && height) {
    parts.push(`${width}x${height}`);
  }

  let ext = getExtension(url);
  if (settings.formatConversion !== 'keep' && ext !== 'mp4' && ext !== 'webm') {
    ext = settings.formatConversion;
  }

  const subfolder = settings.subfolderName.trim();
  const filename = parts.join('_') + '.' + ext;

  return subfolder ? `${subfolder}/${filename}` : filename;
}

export { extractDomain };
