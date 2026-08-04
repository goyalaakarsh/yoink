export interface YoinkRecord {
  id: string;
  url: string;
  pageUrl: string;
  domain: string;
  filename: string;
  alt: string | null;
  width: number | null;
  height: number | null;
  fileSize: number | null;
  mimeType: string;
  downloadedAt: number;
  downloadId: number | null;
}

export interface YoinkSettings {
  subfolderName: string;
  saveAsMode: 'default' | 'ask';
  formatConversion: 'keep' | 'png' | 'jpg';
  includeAltInFilename: boolean;
  highlightColor: string;
  showNotifications: boolean;
  playSoundEffect: boolean;
  autoDeactivateAfter: number | null;
  domainBlacklist: string[];
  minFileSize: number;
  chromeAskWhereDetected: boolean | null;
  themeMode: 'dark' | 'light' | 'system';
}

export interface ScannedMedia {
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
  type: 'image' | 'video';
  source: 'img' | 'video' | 'bg' | 'picture' | 'canvas' | 'svg' | 'source';
}

export type YoinkMessage =
  | { type: 'ACTIVATE'; payload?: { tabId?: number } }
  | { type: 'DEACTIVATE'; payload?: { tabId?: number } }
  | { type: 'GET_STATE'; payload?: { tabId?: number } }
  | {
      type: 'IMAGE_CLICKED';
      payload: {
        url: string;
        pageUrl: string;
        alt: string | null;
        width: number | null;
        height: number | null;
        srcType?: 'img' | 'bg' | 'picture' | 'canvas' | 'svg' | 'video';
      };
    }
  | { type: 'STATE_UPDATE'; payload: { active: boolean; downloadsTodayCount?: number } }
  | {
      type: 'SHOW_TOAST';
      payload: { title: string; message: string; type?: 'success' | 'error' | 'info'; url?: string };
    }
  | { type: 'SCAN_PAGE' }
  | { type: 'SCAN_PAGE_RESULT'; payload: { media: ScannedMedia[] } }
  | { type: 'YOINK_URL'; payload: { url: string; pageUrl: string; alt?: string | null; width?: number | null; height?: number | null; srcType?: string } }
  | { type: 'GET_DOWNLOAD_PROGRESS'; payload?: { downloadId?: number } }
  | { type: 'DOWNLOAD_PROGRESS_UPDATE'; payload: { downloadId: number; bytesReceived: number; totalBytes: number; state: string } };

export interface ActiveTabState {
  active: boolean;
  tabId?: number;
}
