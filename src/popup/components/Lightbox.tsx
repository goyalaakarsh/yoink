import { useState, useEffect } from 'react';
import { YoinkRecord } from '../../shared/types';
import { formatBytes } from '../../utils/formatBytes';
import { X, Copy, Download, ExternalLink, ChevronLeft, ChevronRight, Check, FileImage, Video } from 'lucide-react';

interface LightboxProps {
  item: YoinkRecord;
  onClose: () => void;
  onReDownload: (item: YoinkRecord) => void;
  onShowToast: (msg: string) => void;
  onNavigate?: (direction: 'prev' | 'next') => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export const Lightbox: React.FC<LightboxProps> = ({
  item,
  onClose,
  onReDownload,
  onShowToast,
  onNavigate,
  hasPrev,
  hasNext,
}) => {
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);

  const ext = item.filename.split('.').pop()?.toLowerCase() || '';
  const isVideo = item.mimeType?.startsWith('video/') || ['mp4', 'webm', 'ogv', 'mov', 'm4v', 'avi', 'mkv'].includes(ext);

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(item.url);
    setCopied(true);
    onShowToast('URL copied to clipboard');
    setTimeout(() => setCopied(false), 1500);
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onNavigate && hasPrev) onNavigate('prev');
      if (e.key === 'ArrowRight' && onNavigate && hasNext) onNavigate('next');
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, onNavigate, hasPrev, hasNext]);

  return (
    <div
      className="fixed inset-0 z-[2147483647] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 bg-surface/90 border border-border rounded-full text-gray-400 hover:text-white hover:bg-surface-raised transition-colors z-10"
      >
        <X className="w-5 h-5" />
      </button>

      {/* Navigation arrows */}
      {onNavigate && hasPrev && (
        <button
          onClick={(e) => { e.stopPropagation(); onNavigate('prev'); }}
          className="absolute left-4 p-2 bg-surface/90 border border-border rounded-full text-gray-400 hover:text-white hover:bg-surface-raised transition-colors z-10"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}
      {onNavigate && hasNext && (
        <button
          onClick={(e) => { e.stopPropagation(); onNavigate('next'); }}
          className="absolute right-4 p-2 bg-surface/90 border border-border rounded-full text-gray-400 hover:text-white hover:bg-surface-raised transition-colors z-10"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}

      {/* Content */}
      <div
        className="flex flex-col items-center gap-4 max-w-[90vw] max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Media preview */}
        <div className="relative flex items-center justify-center bg-surface rounded-lg overflow-hidden border border-border max-h-[60vh]">
          {!imgError ? (
            isVideo ? (
              <video
                src={item.url}
                controls
                className="max-w-[80vw] max-h-[60vh] object-contain"
              />
            ) : (
              <img
                src={item.url}
                alt={item.alt || item.filename}
                onError={() => setImgError(true)}
                className="max-w-[80vw] max-h-[60vh] object-contain"
              />
            )
          ) : (
            <div className="flex flex-col items-center gap-2 p-8 text-gray-500">
              {isVideo ? <Video className="w-12 h-12" /> : <FileImage className="w-12 h-12" />}
              <span className="text-sm">Preview unavailable</span>
            </div>
          )}
        </div>

        {/* Info panel */}
        <div className="w-full max-w-lg bg-surface border border-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <img
                src={`https://www.google.com/s2/favicons?domain=${item.domain}&sz=32`}
                alt=""
                className="w-4 h-4 rounded-sm"
              />
              <span className="text-sm font-semibold text-gray-200">{item.domain}</span>
              {isVideo && (
                <span className="px-1.5 py-0.5 bg-purple-950 text-purple-300 border border-purple-500/40 rounded text-[10px] font-bold">
                  VIDEO
                </span>
              )}
            </div>
            <span className="text-[11px] text-gray-500">
              {new Date(item.downloadedAt).toLocaleString()}
            </span>
          </div>

          <div className="text-[11px] font-mono text-gray-400 mb-3 truncate" title={item.filename}>
            {item.filename}
          </div>

          <div className="flex items-center gap-4 text-[11px] text-gray-500 mb-3">
            {item.width && item.height && (
              <span>{item.width} x {item.height}</span>
            )}
            {item.fileSize && <span>{formatBytes(item.fileSize)}</span>}
            <span>{item.mimeType}</span>
          </div>

          {item.alt && (
            <div className="text-[11px] text-gray-400 mb-3 p-2 bg-surface-raised rounded border border-border">
              <span className="text-gray-500 font-semibold">Alt: </span>{item.alt}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyUrl}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-surface-raised border border-border rounded text-[11px] font-semibold text-gray-300 hover:text-accent hover:border-accent/40 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-accent" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy URL'}
            </button>
            <button
              onClick={() => onReDownload(item)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-surface-raised border border-border rounded text-[11px] font-semibold text-gray-300 hover:text-accent hover:border-accent/40 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Re-download
            </button>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-surface-raised border border-border rounded text-[11px] font-semibold text-gray-300 hover:text-accent hover:border-accent/40 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
