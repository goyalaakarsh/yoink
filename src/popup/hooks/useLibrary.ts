import { useState, useEffect, useCallback } from 'react';
import { YoinkRecord } from '../../shared/types';

export type SortOption = 'newest' | 'oldest' | 'domain' | 'size';
export type FileTypeFilter = 'all' | 'png' | 'jpg' | 'webp' | 'gif' | 'svg' | 'video';

export function useLibrary() {
  const [rawItems, setRawItems] = useState<YoinkRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('all');
  const [fileTypeFilter, setFileTypeFilter] = useState<FileTypeFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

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
        case 'newest':
          return b.downloadedAt - a.downloadedAt;
        case 'oldest':
          return a.downloadedAt - b.downloadedAt;
        case 'domain':
          return a.domain.localeCompare(b.domain);
        case 'size':
          return (b.fileSize || 0) - (a.fileSize || 0);
        default:
          return 0;
      }
    });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    if (selectedIds.size === items.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map((i) => i.id)));
    }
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
      item.domain,
      item.url,
      item.pageUrl,
      item.width || '',
      item.height || '',
      new Date(item.downloadedAt).toISOString(),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    chrome.downloads.download({ url, filename: 'yoink-library.csv', saveAs: true });
  };

  return {
    items,
    rawCount: rawItems.length,
    loading,
    searchQuery,
    setSearchQuery,
    selectedDomain,
    setSelectedDomain,
    fileTypeFilter,
    setFileTypeFilter,
    sortBy,
    setSortBy,
    viewMode,
    setViewMode,
    selectedIds,
    toggleSelect,
    selectAll,
    deleteItem,
    deleteSelected,
    reDownload,
    availableDomains,
    exportJSON,
    exportCSV,
  };
}
