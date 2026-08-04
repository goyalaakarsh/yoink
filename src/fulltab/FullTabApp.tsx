import { useState, useEffect, useCallback } from 'react';
import { YoinkRecord } from '../shared/types';
import { LibraryItem } from '../popup/components/LibraryItem';
import { Lightbox } from '../popup/components/Lightbox';
import { Toast } from '../popup/components/Toast';
import { CustomSelect } from '../popup/components/CustomSelect';
import { Tooltip } from '../popup/components/Tooltip';
import { formatBytes } from '../utils/formatBytes';
import {
  Search, Grid, List, Trash2, FileSpreadsheet, FileCode,
  CheckSquare, Square, Inbox, Filter,
} from 'lucide-react';

type SortOption = 'newest' | 'oldest' | 'domain' | 'size';
type FileTypeFilter = 'all' | 'png' | 'jpg' | 'webp' | 'gif' | 'svg' | 'video';

export function FullTabApp() {
  const [rawItems, setRawItems] = useState<YoinkRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('all');
  const [fileTypeFilter, setFileTypeFilter] = useState<FileTypeFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<YoinkRecord | null>(null);

  const loadLibrary = useCallback(() => {
    chrome.storage.local.get(['yoink_library'], (result) => {
      setRawItems(result.yoink_library || []);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    loadLibrary();
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes.yoink_library) {
        setRawItems(changes.yoink_library.newValue || []);
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }, [loadLibrary]);

  const availableDomains = [...new Set(rawItems.map((r) => r.domain))].sort();

  const items = rawItems
    .filter((item) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const match =
          item.filename.toLowerCase().includes(q) ||
          item.domain.toLowerCase().includes(q) ||
          (item.alt && item.alt.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (selectedDomain !== 'all' && item.domain !== selectedDomain) return false;
      if (fileTypeFilter !== 'all') {
        if (fileTypeFilter === 'video') {
          if (!item.mimeType?.startsWith('video/')) return false;
        } else {
          const ext = item.filename.split('.').pop()?.toLowerCase();
          if (fileTypeFilter === 'jpg') {
            if (ext !== 'jpg' && ext !== 'jpeg') return false;
          } else {
            if (ext !== fileTypeFilter) return false;
          }
        }
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest': return b.downloadedAt - a.downloadedAt;
        case 'oldest': return a.downloadedAt - b.downloadedAt;
        case 'domain': return a.domain.localeCompare(b.domain);
        case 'size': return (b.fileSize || 0) - (a.fileSize || 0);
        default: return 0;
      }
    });

  const totalSize = items.reduce((sum, item) => sum + (item.fileSize || 0), 0);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === items.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(items.map((i) => i.id)));
  };

  const deleteItem = (id: string) => {
    chrome.storage.local.get(['yoink_library'], (result) => {
      const library = (result.yoink_library || []).filter((r: YoinkRecord) => r.id !== id);
      chrome.storage.local.set({ yoink_library: library });
    });
  };

  const deleteSelected = () => {
    const ids = Array.from(selectedIds);
    chrome.storage.local.get(['yoink_library'], (result) => {
      const idSet = new Set(ids);
      const library = (result.yoink_library || []).filter((r: YoinkRecord) => !idSet.has(r.id));
      chrome.storage.local.set({ yoink_library: library });
      setSelectedIds(new Set());
    });
  };

  const reDownload = (item: YoinkRecord) => {
    chrome.downloads.download({ url: item.url, conflictAction: 'uniquify' });
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    chrome.downloads.download({ url, filename: 'yoink-library.json', saveAs: true });
  };

  const exportCSV = () => {
    const headers = ['filename', 'domain', 'source_url', 'page_url', 'width', 'height', 'downloaded_at'];
    const rows = items.map((item) => [
      item.filename.split('/').pop() || item.filename,
      item.domain, item.url, item.pageUrl,
      item.width || '', item.height || '',
      new Date(item.downloadedAt).toISOString(),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    chrome.downloads.download({ url, filename: 'yoink-library.csv', saveAs: true });
  };

  // Lightbox navigation
  const currentIdx = previewItem ? items.findIndex((i) => i.id === previewItem.id) : -1;
  const handleNavigate = (dir: 'prev' | 'next') => {
    const newIdx = dir === 'prev' ? currentIdx - 1 : currentIdx + 1;
    if (newIdx >= 0 && newIdx < items.length) setPreviewItem(items[newIdx]);
  };

  const domainOptions = [
    { value: 'all', label: 'All Domains' },
    ...availableDomains.map((d) => ({ value: d, label: d })),
  ];

  const fileTypeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'png', label: 'PNG' },
    { value: 'jpg', label: 'JPG' },
    { value: 'webp', label: 'WebP' },
    { value: 'gif', label: 'GIF' },
    { value: 'svg', label: 'SVG' },
    { value: 'video', label: 'Video' },
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'domain', label: 'By Domain' },
    { value: 'size', label: 'By File Size' },
  ];

  return (
    <div className="w-full h-screen bg-background text-gray-100 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="px-6 py-4 bg-surface border-b border-border flex items-center justify-between shrink-0 relative z-30">
        <div className="flex items-center gap-3">
          <img src="/yoink-logo-transparent-bg.png" alt="Yoink Logo" className="w-8 h-8 object-contain drop-shadow-accent-md" />
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-gray-100">Yoink Library</h1>
            <p className="text-[11px] text-gray-500">
              {rawItems.length} items &middot; {formatBytes(totalSize)} total
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-gray-400">
          <span>{items.length} showing</span>
          {selectedIds.size > 0 && (
            <button
              onClick={deleteSelected}
              className="flex items-center gap-1 px-2 py-1 text-destructive hover:bg-destructive/10 rounded transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              Delete ({selectedIds.size})
            </button>
          )}
          <Tooltip content="Export JSON" position="bottom">
            <button onClick={exportJSON} className="p-1.5 hover:text-accent rounded transition-colors cursor-pointer">
              <FileCode className="w-4 h-4" />
            </button>
          </Tooltip>
          <Tooltip content="Export CSV" position="bottom">
            <button onClick={exportCSV} className="p-1.5 hover:text-accent rounded transition-colors cursor-pointer">
              <FileSpreadsheet className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>
      </header>

      {/* Toolbar */}
      <div className="px-6 py-3 border-b border-border bg-surface/50 flex items-center gap-3 shrink-0 relative z-30 overflow-visible">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by filename, domain, or alt text..."
            className="w-full bg-surface-raised border border-border rounded-lg pl-10 pr-4 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-accent"
          />
        </div>

        <CustomSelect
          value={selectedDomain}
          onChange={setSelectedDomain}
          options={domainOptions}
          className="min-w-[130px]"
        />

        <CustomSelect
          value={fileTypeFilter}
          onChange={(val) => setFileTypeFilter(val as FileTypeFilter)}
          options={fileTypeOptions}
          className="min-w-[110px]"
        />

        <CustomSelect
          value={sortBy}
          onChange={(val) => setSortBy(val as SortOption)}
          options={sortOptions}
          className="min-w-[130px]"
        />

        <div className="flex items-center bg-surface-raised border border-border rounded-lg p-1">
          <Tooltip content="Grid view" position="bottom">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded transition-colors cursor-pointer ${viewMode === 'grid' ? 'bg-accent/20 text-accent' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
          </Tooltip>
          <Tooltip content="List view" position="bottom">
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded transition-colors cursor-pointer ${viewMode === 'list' ? 'bg-accent/20 text-accent' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </Tooltip>
        </div>

        <button
          onClick={selectAll}
          className="flex items-center gap-1.5 px-3 py-2 hover:text-gray-200 transition-colors text-sm cursor-pointer"
        >
          {selectedIds.size === items.length && items.length > 0 ? (
            <CheckSquare className="w-4 h-4 text-accent" />
          ) : (
            <Square className="w-4 h-4" />
          )}
          All
        </button>
      </div>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-6 relative z-10">
        {loading ? (
          <div className="flex items-center justify-center h-64 text-gray-500">Loading library...</div>
        ) : rawItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-96 text-center">
            <Inbox className="w-16 h-16 text-gray-600 mb-4 stroke-[1.5]" />
            <h3 className="text-xl font-bold text-gray-300 mb-2">Your library is empty</h3>
            <p className="text-sm text-gray-500 max-w-md">
              Turn on Yoink mode and click any image or video on a web page to save it here.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Filter className="w-12 h-12 text-gray-600 mb-3" />
            <span className="text-sm font-medium text-gray-400">No matching items</span>
            <span className="text-xs text-gray-500 mt-1">Try adjusting your search or filters</span>
          </div>
        ) : (
          <div className={viewMode === 'grid'
            ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4'
            : 'flex flex-col gap-3 max-w-4xl'
          }>
            {items.map((item) => (
              <div key={item.id} className="cursor-pointer" onClick={() => setPreviewItem(item)}>
                <LibraryItem
                  item={item}
                  viewMode={viewMode}
                  isSelected={selectedIds.has(item.id)}
                  onToggleSelect={toggleSelect}
                  onDelete={deleteItem}
                  onReDownload={reDownload}
                  onShowToast={setToastMessage}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Lightbox */}
      {previewItem && (
        <Lightbox
          item={previewItem}
          onClose={() => setPreviewItem(null)}
          onReDownload={reDownload}
          onShowToast={setToastMessage}
          onNavigate={items.length > 1 ? handleNavigate : undefined}
          hasPrev={currentIdx > 0}
          hasNext={currentIdx < items.length - 1}
        />
      )}

      {/* Toast */}
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
}
