import { useState } from 'react';
import { YoinkRecord } from '../../shared/types';
import { formatBytes } from '../../utils/formatBytes';
import { Tooltip } from './Tooltip';
import { Download, ExternalLink, Copy, Trash2, Check, FileImage, Film } from 'lucide-react';

interface LibraryItemProps {
  item: YoinkRecord;
  viewMode: 'grid' | 'list';
  isSelected: boolean;
  isKeyboardFocused?: boolean;
  onToggleSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onReDownload: (item: YoinkRecord) => void;
  onShowToast: (msg: string) => void;
}

export const LibraryItem: React.FC<LibraryItemProps> = ({
  item,
  viewMode,
  isSelected,
  isKeyboardFocused = false,
  onToggleSelect,
  onDelete,
  onReDownload,
  onShowToast,
}) => {
  const [copied, setCopied] = useState(false);
  const [mediaError, setMediaError] = useState(false);

  const ext = item.filename.split('.').pop()?.toLowerCase() || '';
  const isVideo = item.mimeType?.startsWith('video/') || ['mp4', 'webm', 'ogv', 'mov', 'm4v', 'avi', 'mkv'].includes(ext);

  const handleCopyUrl = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(item.url);
    setCopied(true);
    onShowToast('Copied URL');
    setTimeout(() => setCopied(false), 1500);
  };

  const handleOpenUrl = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(item.url, '_blank');
  };

  const formatRelativeTime = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'Yesterday';
    return `${days}d ago`;
  };

  const faviconUrl = `https://www.google.com/s2/favicons?domain=${item.domain}&sz=32`;

  if (viewMode === 'grid') {
    return (
      <div
        onClick={() => onToggleSelect(item.id)}
        className={`group relative flex flex-col bg-surface border rounded-lg overflow-hidden transition-all duration-200 cursor-pointer hover:border-gray-500 ${
          isSelected ? 'border-accent ring-1 ring-accent bg-accent/5' : 'border-border'
        } ${isKeyboardFocused ? 'ring-2 ring-accent border-accent scale-[1.01]' : ''}`}
      >
        <div className="absolute top-2 left-2 z-10">
          <div
            className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
              isSelected ? 'bg-accent border-accent text-background' : 'bg-surface/80 border-gray-600 opacity-0 group-hover:opacity-100'
            }`}
          >
            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
          </div>
        </div>

        {isVideo && (
          <div className="absolute top-2 left-8 z-10 px-1.5 py-0.5 bg-purple-950/80 border border-purple-500/50 backdrop-blur-md rounded flex items-center gap-1 text-[10px] text-purple-300 font-semibold">
            <Film className="w-3 h-3" />
            <span>VIDEO</span>
          </div>
        )}

        <div className="absolute top-2 right-2 z-10 flex items-center gap-1 opacity-70 group-hover:opacity-100 transition-opacity bg-surface/90 backdrop-blur-md p-1 rounded-md border border-border">
          <Tooltip content="Copy URL" position="left">
            <button
              onClick={handleCopyUrl}
              className="p-1 text-gray-400 hover:text-accent hover:bg-surface-raised rounded transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-accent" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </Tooltip>
          <Tooltip content="Re-download" position="left">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onReDownload(item);
              }}
              className="p-1 text-gray-400 hover:text-accent hover:bg-surface-raised rounded transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </Tooltip>
          <Tooltip content="Delete" position="left">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item.id);
              }}
              className="p-1 text-gray-400 hover:text-destructive hover:bg-surface-raised rounded transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </Tooltip>
        </div>

        <div className="relative aspect-video w-full bg-surface-raised flex items-center justify-center overflow-hidden">
          {!mediaError ? (
            isVideo ? (
              <video
                src={item.url}
                onError={() => setMediaError(true)}
                className="w-full h-full object-cover"
                muted
                preload="metadata"
              />
            ) : (
              <img
                src={item.url}
                alt={item.alt || item.filename}
                onError={() => setMediaError(true)}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            )
          ) : (
            <div className="flex flex-col items-center justify-center text-gray-500 gap-1 p-2 text-center">
              {isVideo ? <Film className="w-6 h-6" /> : <FileImage className="w-6 h-6" />}
              <span className="text-[10px]">Preview unavailable</span>
            </div>
          )}
          {item.width && item.height && (
            <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-black/75 backdrop-blur-sm text-[10px] font-mono text-gray-300 rounded">
              {item.width}x{item.height}
            </span>
          )}
        </div>

        <div className="p-2.5 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-1 text-[11px]">
            <div className="flex items-center gap-1.5 truncate">
              <img src={faviconUrl} alt="" className="w-3.5 h-3.5 rounded-sm shrink-0" />
              <span className="font-semibold text-gray-200 truncate">{item.domain}</span>
            </div>
            <span className="text-[10px] text-gray-500 shrink-0">{formatRelativeTime(item.downloadedAt)}</span>
          </div>

          <div
            onClick={handleOpenUrl}
            className="text-[11px] font-mono text-gray-400 truncate hover:text-accent flex items-center gap-1 group/link cursor-pointer"
            title={item.filename}
          >
            <span className="truncate">{item.filename.split('/').pop()}</span>
            <ExternalLink className="w-3 h-3 shrink-0 opacity-0 group-hover/link:opacity-100 transition-opacity" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => onToggleSelect(item.id)}
      className={`group flex items-center gap-3 p-2.5 bg-surface border rounded-lg transition-all duration-200 cursor-pointer hover:border-gray-500 ${
        isSelected ? 'border-accent ring-1 ring-accent bg-accent/5' : 'border-border'
      } ${isKeyboardFocused ? 'ring-2 ring-accent border-accent' : ''}`}
    >
      <div
        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
          isSelected ? 'bg-accent border-accent text-background' : 'border-gray-600 group-hover:border-gray-400'
        }`}
      >
        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
      </div>

      <div className="w-11 h-11 bg-surface-raised rounded overflow-hidden shrink-0 flex items-center justify-center border border-border relative">
        {!mediaError ? (
          isVideo ? (
            <video src={item.url} onError={() => setMediaError(true)} className="w-full h-full object-cover" muted />
          ) : (
            <img src={item.url} alt="" onError={() => setMediaError(true)} className="w-full h-full object-cover" />
          )
        ) : isVideo ? (
          <Film className="w-5 h-5 text-gray-500" />
        ) : (
          <FileImage className="w-5 h-5 text-gray-500" />
        )}
      </div>

      <div className="flex flex-col flex-1 min-w-0 pr-2">
        <div className="flex items-center gap-1.5">
          <img src={faviconUrl} alt="" className="w-3.5 h-3.5 rounded-sm shrink-0" />
          <span className="text-xs font-semibold text-gray-200 truncate">{item.domain}</span>
          {isVideo && <span className="px-1 py-0.2 bg-purple-950 text-purple-300 border border-purple-500/40 rounded text-[9px] font-bold">VIDEO</span>}
          <span className="text-[10px] text-gray-500 shrink-0 ml-auto">{formatRelativeTime(item.downloadedAt)}</span>
        </div>
        <span className="text-[11px] font-mono text-gray-400 truncate mt-0.5" title={item.filename}>
          {item.filename.split('/').pop()}
        </span>
        <div className="flex items-center gap-2 text-[10px] font-mono text-gray-500 mt-0.5">
          {item.width && item.height && <span>{item.width}x{item.height}</span>}
          {item.fileSize && <span>&middot; {formatBytes(item.fileSize)}</span>}
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0 opacity-60 group-hover:opacity-100 transition-opacity">
        <Tooltip content="Copy URL" position="left">
          <button
            onClick={handleCopyUrl}
            className="p-1.5 text-gray-400 hover:text-accent hover:bg-surface-raised rounded transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-accent" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </Tooltip>
        <Tooltip content="Re-download" position="left">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onReDownload(item);
            }}
            className="p-1.5 text-gray-400 hover:text-accent hover:bg-surface-raised rounded transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </Tooltip>
        <Tooltip content="Delete" position="left">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(item.id);
            }}
            className="p-1.5 text-gray-400 hover:text-destructive hover:bg-surface-raised rounded transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </Tooltip>
      </div>
    </div>
  );
};
