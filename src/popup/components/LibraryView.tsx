import { useLibrary, SortOption, FileTypeFilter } from '../hooks/useLibrary';
import { LibraryItem } from './LibraryItem';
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

  const isAllSelected = items.length > 0 && selectedIds.size === items.length;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="p-3 border-b border-border bg-surface/50 flex flex-col gap-2.5 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search filename or domain..."
              className="w-full bg-surface-raised border border-border rounded-md pl-8 pr-3 py-1.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-accent"
            />
          </div>

          <div className="flex items-center bg-surface-raised border border-border rounded-md p-0.5 shrink-0">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1 rounded ${viewMode === 'grid' ? 'bg-accent/20 text-accent' : 'text-gray-400 hover:text-gray-200'}`}
              title="Grid View"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1 rounded ${viewMode === 'list' ? 'bg-accent/20 text-accent' : 'text-gray-400 hover:text-gray-200'}`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-1 text-[11px]">
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 scrollbar-none">
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className="bg-surface-raised border border-border rounded px-2 py-1 text-gray-300 focus:outline-none focus:border-accent shrink-0 max-w-[100px] truncate"
            >
              <option value="all">All Domains</option>
              {availableDomains.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={fileTypeFilter}
              onChange={(e) => setFileTypeFilter(e.target.value as FileTypeFilter)}
              className="bg-surface-raised border border-border rounded px-2 py-1 text-gray-300 focus:outline-none focus:border-accent shrink-0 uppercase"
            >
              <option value="all">Types</option>
              <option value="png">PNG</option>
              <option value="jpg">JPG</option>
              <option value="webp">WebP</option>
              <option value="gif">GIF</option>
              <option value="svg">SVG</option>
              <option value="video">VIDEO</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-surface-raised border border-border rounded px-2 py-1 text-gray-300 focus:outline-none focus:border-accent shrink-0"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="domain">Domain</option>
              <option value="size">File Size</option>
            </select>
          </div>
        </div>
      </div>

      {rawCount > 0 && (
        <div className="px-3 py-1.5 border-b border-border bg-surface flex items-center justify-between text-xs text-gray-400 shrink-0">
          <button
            onClick={selectAll}
            className="flex items-center gap-1.5 hover:text-gray-200 transition-colors"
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
                className="flex items-center gap-1 text-destructive hover:underline text-[11px] font-semibold"
              >
                <Trash2 className="w-3 h-3" />
                <span>Delete ({selectedIds.size})</span>
              </button>
            )}

            <div className="flex items-center gap-1 border-l border-border pl-2">
              <button
                onClick={exportJSON}
                title="Export JSON"
                className="p-1 hover:text-accent rounded"
              >
                <FileCode className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={exportCSV}
                title="Export CSV"
                className="p-1 hover:text-accent rounded"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3">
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
            {items.map((item) => (
              <LibraryItem
                key={item.id}
                item={item}
                viewMode={viewMode}
                isSelected={selectedIds.has(item.id)}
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
