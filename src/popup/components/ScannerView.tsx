import { useState, useEffect } from 'react';
import { ScannedMedia } from '../../shared/types';
import { Search, Download, CheckSquare, Square, Image, Video, ExternalLink, Loader2 } from 'lucide-react';
import { formatBytes } from '../../utils/formatBytes';

interface ScannerViewProps {
  onShowToast: (msg: string) => void;
}

export const ScannerView: React.FC<ScannerViewProps> = ({ onShowToast }) => {
  const [media, setMedia] = useState<ScannedMedia[]>([]);
  const [loading, setLoading] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [selectedUrls, setSelectedUrls] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [downloading, setDownloading] = useState(false);

  const scanPage = async () => {
    setLoading(true);
    setScanned(false);
    setSelectedUrls(new Set());

    chrome.runtime.sendMessage({ type: 'SCAN_PAGE' }, (response) => {
      if (chrome.runtime.lastError) {
        setLoading(false);
        onShowToast('Failed to scan page');
        return;
      }

      if (response?.media && Array.isArray(response.media)) {
        setMedia(response.media);
      } else {
        setMedia([]);
      }
      setScanned(true);
      setLoading(false);
    });
  };

  useEffect(() => {
    scanPage();
  }, []);

  const filtered = media.filter((m) => {
    if (filter !== 'all' && m.type !== filter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const match = m.url.toLowerCase().includes(q) || (m.alt && m.alt.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  const images = media.filter((m) => m.type === 'image');
  const videos = media.filter((m) => m.type === 'video');

  const toggleSelect = (url: string) => {
    setSelectedUrls((prev) => {
      const next = new Set(prev);
      if (next.has(url)) next.delete(url);
      else next.add(url);
      return next;
    });
  };

  const selectAll = () => {
    const allFilteredUrls = filtered.map((m) => m.url);
    const areAllSelected = allFilteredUrls.length > 0 && allFilteredUrls.every((u) => selectedUrls.has(u));

    if (areAllSelected) {
      setSelectedUrls(new Set());
    } else {
      setSelectedUrls(new Set(allFilteredUrls));
    }
  };

  const downloadSelected = async () => {
    if (selectedUrls.size === 0) return;
    setDownloading(true);

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      const items = filtered.filter((m) => selectedUrls.has(m.url));
      let completed = 0;

      if (items.length === 0) {
        setDownloading(false);
        return;
      }

      items.forEach((item) => {
        chrome.runtime.sendMessage(
          {
            type: 'YOINK_URL',
            payload: {
              url: item.url,
              pageUrl: tab?.url || window.location.href,
              alt: item.alt,
              width: item.width,
              height: item.height,
              srcType: item.source,
            },
          },
          () => {
            completed++;
            if (completed === items.length) {
              setDownloading(false);
              onShowToast(`Yoinked ${items.length} items`);
              setSelectedUrls(new Set());
            }
          }
        );
      });
    });
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-3 border-b border-border bg-surface/50 shrink-0">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold text-gray-200">Page Scanner</h3>
          <button
            onClick={scanPage}
            disabled={loading}
            className="px-2.5 py-1 bg-accent/20 border border-accent/40 text-accent rounded text-[11px] font-semibold hover:bg-accent/30 transition-colors disabled:opacity-50"
          >
            {loading ? 'Scanning...' : 'Rescan'}
          </button>
        </div>

        {scanned && (
          <div className="flex items-center gap-3 text-[11px] text-gray-400">
            <span className="flex items-center gap-1">
              <Image className="w-3 h-3" /> {images.length} images
            </span>
            <span className="flex items-center gap-1">
              <Video className="w-3 h-3" /> {videos.length} videos
            </span>
            <span>{media.length} total</span>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-gray-500">
            <Loader2 className="w-8 h-8 animate-spin text-accent" />
            <span className="text-xs">Scanning page for media...</span>
          </div>
        </div>
      ) : !scanned ? (
        <div className="flex-1 flex items-center justify-center text-xs text-gray-500">
          Click scan to find media on this page
        </div>
      ) : media.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-center px-6">
          <div className="flex flex-col items-center gap-2 text-gray-500">
            <Search className="w-8 h-8" />
            <span className="text-xs font-medium">No media found</span>
            <span className="text-[11px]">This page doesn't contain detectable images or videos</span>
          </div>
        </div>
      ) : (
        <>
          {/* Search & Filter */}
          <div className="p-2 border-b border-border flex items-center gap-2 shrink-0">
            <div className="relative flex-1">
              <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by name or domain..."
                className="w-full bg-surface-raised border border-border rounded pl-6 pr-2 py-1 text-[11px] text-gray-200 placeholder-gray-500 focus:outline-none focus:border-accent"
              />
            </div>
            <div className="flex items-center gap-0.5 bg-surface-raised border border-border rounded p-0.5">
              {(['all', 'image', 'video'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase transition-colors ${
                    filter === f ? 'bg-accent/20 text-accent' : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Bulk actions */}
          <div className="px-2 py-1.5 border-b border-border flex items-center justify-between text-[11px] text-gray-400 shrink-0">
            <button onClick={selectAll} className="flex items-center gap-1 hover:text-gray-200">
              {filtered.length > 0 && filtered.every((m) => selectedUrls.has(m.url)) ? (
                <CheckSquare className="w-3 h-3 text-accent" />
              ) : (
                <Square className="w-3 h-3" />
              )}
              Select All ({filtered.length})
            </button>

            {selectedUrls.size > 0 && (
              <button
                onClick={downloadSelected}
                disabled={downloading}
                className="flex items-center gap-1 px-2.5 py-1 bg-accent text-background rounded font-semibold hover:bg-accent/90 transition-colors disabled:opacity-50"
              >
                <Download className="w-3 h-3" />
                {downloading ? 'Yoinking...' : `Yoink (${selectedUrls.size})`}
              </button>
            )}
          </div>

          {/* Media Grid */}
          <div className="flex-1 overflow-y-auto p-2">
            <div className="grid grid-cols-3 gap-1.5">
              {filtered.map((item, idx) => (
                <div
                  key={item.url + idx}
                  onClick={() => toggleSelect(item.url)}
                  className={`relative group aspect-square bg-surface rounded overflow-hidden border cursor-pointer transition-all ${
                    selectedUrls.has(item.url)
                      ? 'border-accent ring-1 ring-accent'
                      : 'border-border hover:border-gray-500'
                  }`}
                >
                  {item.type === 'video' ? (
                    <video
                      src={item.url}
                      className="w-full h-full object-cover"
                      muted
                      preload="metadata"
                    />
                  ) : (
                    <img
                      src={item.url}
                      alt={item.alt || ''}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  )}

                  {/* Selection indicator */}
                  <div
                    className={`absolute top-1 left-1 w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                      selectedUrls.has(item.url)
                        ? 'bg-accent border-accent text-background'
                        : 'bg-surface/80 border-gray-600 opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {selectedUrls.has(item.url) && <CheckSquare className="w-3 h-3" />}
                  </div>

                  {/* Type badge */}
                  {item.type === 'video' && (
                    <div className="absolute top-1 right-1 px-1 py-0.5 bg-purple-950/80 border border-purple-500/50 rounded text-[8px] text-purple-300 font-bold">
                      VID
                    </div>
                  )}

                  {/* Dimensions */}
                  {item.width && item.height && (
                    <div className="absolute bottom-1 right-1 px-1 py-0.5 bg-black/75 text-[8px] font-mono text-gray-300 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.width}x{item.height}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
