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
    };

export interface ActiveTabState {
  active: boolean;
  tabId?: number;
}
