import { useState, useEffect, useRef } from 'react';
import { useLibrary, SortOption, FileTypeFilter } from '../hooks/useLibrary';
import { LibraryItem } from './LibraryItem';
import { CustomSelect } from './CustomSelect';
import { Tooltip } from './Tooltip';
import {
  Search,
  Grid,
  List,
  Trash2,
  FileSpreadsheet,
  FileCode,
  CheckSquare,
  Square,
  Inbox,
  Filter,
} from 'lucide-react';

interface LibraryViewProps {
  onShowToast: (msg: string) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({ onShowToast }) => {
  const {
    items,
    rawCount,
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
  } = useLibrary();

  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isAllSelected = items.length > 0 && selectedIds.size === items.length;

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
    { value: 'newest', label: 'Newest' },
    { value: 'oldest', label: 'Oldest' },
    { value: 'domain', label: 'Domain' },
    { value: 'size', label: 'File Size' },
  ];

  // Keyboard Navigation Support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isInput = (e.target as HTMLElement)?.tagName?.toLowerCase() === 'input';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (isInput) return;

      if (e.key === '/' && !isInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        setFocusedIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        setFocusedIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
      } else if (e.key === ' ' && focusedIndex >= 0 && focusedIndex < items.length) {
        e.preventDefault();
        toggleSelect(items[focusedIndex].id);
      } else if (e.key === 'Enter' && focusedIndex >= 0 && focusedIndex < items.length) {
        e.preventDefault();
        reDownload(items[focusedIndex]);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && focusedIndex >= 0 && focusedIndex < items.length) {
        e.preventDefault();
        deleteItem(items[focusedIndex].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [items, focusedIndex, toggleSelect, reDownload, deleteItem]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="p-3 border-b border-border bg-surface/50 flex flex-col gap-2.5 shrink-0 relative z-30 overflow-visible">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search filename or domain..."
              className="w-full bg-surface-raised border border-border rounded-md pl-8 pr-14 py-1.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-accent"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none flex items-center gap-0.5">
              <kbd className="px-1 py-0.2 text-[9px] font-mono bg-background/80 border border-border rounded text-gray-400">Ctrl+K</kbd>
            </div>
          </div>

          <div className="flex items-center bg-surface-raised border border-border rounded-md p-0.5 shrink-0">
            <Tooltip content="Grid view" position="bottom">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1 rounded transition-colors cursor-pointer ${viewMode === 'grid' ? 'bg-accent/20 text-accent' : 'text-gray-400 hover:text-gray-200'}`}
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
            </Tooltip>
            <Tooltip content="List view" position="bottom">
              <button
                onClick={() => setViewMode('list')}
                className={`p-1 rounded transition-colors cursor-pointer ${viewMode === 'list' ? 'bg-accent/20 text-accent' : 'text-gray-400 hover:text-gray-200'}`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </Tooltip>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-[11px] overflow-visible relative z-30">
          <CustomSelect
            value={selectedDomain}
            onChange={setSelectedDomain}
            options={domainOptions}
            className="w-full"
            align="left"
          />

          <CustomSelect
            value={fileTypeFilter}
            onChange={(val) => setFileTypeFilter(val as FileTypeFilter)}
            options={fileTypeOptions}
            className="w-full"
            align="left"
          />

          <CustomSelect
            value={sortBy}
            onChange={(val) => setSortBy(val as SortOption)}
            options={sortOptions}
            className="w-full"
            align="right"
          />
        </div>
      </div>

      {rawCount > 0 && (
        <div className="px-3 py-1.5 border-b border-border bg-surface flex items-center justify-between text-xs text-gray-400 shrink-0 relative z-20">
          <button
            onClick={selectAll}
            className="flex items-center gap-1.5 hover:text-gray-200 transition-colors cursor-pointer"
          >
            {isAllSelected ? (
              <CheckSquare className="w-3.5 h-3.5 text-accent" />
            ) : (
              <Square className="w-3.5 h-3.5" />
            )}
            <span>Select All ({items.length})</span>
          </button>

          <div className="flex items-center gap-2">
            {selectedIds.size > 0 && (
              <button
                onClick={deleteSelected}
                className="flex items-center gap-1 text-destructive hover:underline text-[11px] font-semibold cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Delete ({selectedIds.size})</span>
              </button>
            )}

            <div className="flex items-center gap-1 border-l border-border pl-2">
              <Tooltip content="Export JSON" position="bottom">
                <button
                  onClick={exportJSON}
                  className="p-1 hover:text-accent rounded transition-colors cursor-pointer"
                >
                  <FileCode className="w-3.5 h-3.5" />
                </button>
              </Tooltip>
              <Tooltip content="Export CSV" position="bottom">
                <button
                  onClick={exportCSV}
                  className="p-1 hover:text-accent rounded transition-colors cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                </button>
              </Tooltip>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3 relative z-10">
        {loading ? (
          <div className="flex items-center justify-center h-48 text-gray-500 text-xs">
            Loading library...
          </div>
        ) : rawCount === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center px-4">
            <Inbox className="w-12 h-12 text-gray-600 mb-2 stroke-[1.5]" />
            <h4 className="text-sm font-semibold text-gray-300">Your library is empty</h4>
            <p className="text-xs text-gray-500 mt-1 max-w-[220px]">
              Turn on Yoink mode and click any image or video on a web page to save it here.
            </p>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center px-4">
            <Filter className="w-8 h-8 text-gray-600 mb-2" />
            <span className="text-xs font-medium text-gray-400">No matching items found</span>
            <span className="text-[11px] text-gray-500 mt-0.5">Try clearing your search or filters</span>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-2 gap-2.5' : 'flex flex-col gap-2'}>
            {items.map((item, idx) => (
              <LibraryItem
                key={item.id}
                item={item}
                viewMode={viewMode}
                isSelected={selectedIds.has(item.id)}
                isKeyboardFocused={idx === focusedIndex}
                onToggleSelect={toggleSelect}
                onDelete={deleteItem}
                onReDownload={reDownload}
                onShowToast={onShowToast}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
