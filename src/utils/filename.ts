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
  'the', 'a', 'an', 'is', 'it', 'to', 'of', 'in', 'on', 'at', 'for',
  'and', 'or', 'but', 'with', 'from', 'by', 'as', 'this', 'that',
  'new', 'old', 'free', 'use', 'via', 'file', 'download', 'click',
]);

function sanitizeSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[^a-z0-9\s\-_]/g, ' ')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .split('-')
    .filter((word) => word.length > 1 && !MEANINGLESS_WORDS.has(word))
    .slice(0, 6)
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

function formatDate(): { date: string; time: string; month: string } {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const date = `${year}-${month}-${day}`;
  const monthFolder = `${year}-${month}`;
  const time = [
    now.getHours().toString().padStart(2, '0'),
    now.getMinutes().toString().padStart(2, '0'),
    now.getSeconds().toString().padStart(2, '0'),
  ].join('');
  return { date, time, month: monthFolder };
}

function getFormatFolder(ext: string): string {
  const vectorExts = new Set(['svg']);
  const videoExts = new Set(['mp4', 'webm', 'ogv', 'mov', 'm4v', 'avi', 'mkv']);

  if (vectorExts.has(ext)) return 'vectors';
  if (videoExts.has(ext)) return 'videos';
  return 'images';
}

export function generateFilename(params: FilenameParams): string {
  const { url, alt, width, height, settings } = params;
  const parts: string[] = [];

  if (settings.includeAltInFilename && alt) {
    const slug = sanitizeSlug(alt);
    if (slug) parts.push(slug);
  }

  const { date, time, month } = formatDate();
  if (parts.length > 0) {
    parts.push(date);
    parts.push(time);
  } else {
    parts.push(`${date}_${time}`);
  }

  if (width && height) {
    parts.push(`${width}x${height}`);
  }

  let ext = getExtension(url);
  const isVideoExt = ['mp4', 'webm', 'ogv', 'mov', 'm4v', 'avi', 'mkv'].includes(ext);
  if (settings.formatConversion !== 'keep' && !isVideoExt) {
    ext = settings.formatConversion;
  }

  const filename = parts.join('_') + '.' + ext;
  const parentFolder = settings.subfolderName.trim() || 'Yoink';
  const formatFolder = getFormatFolder(ext);

  return `${parentFolder}/${month}/${formatFolder}/${filename}`;
}

export { extractDomain };
