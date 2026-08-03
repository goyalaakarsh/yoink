import { useState } from 'react';
import { useSettings } from '../hooks/useSettings';
import { Folder, FileType, Type, Palette, Bell, ZapOff, Trash2, ArrowLeft, Download, Volume2, Info, ExternalLink } from 'lucide-react';
import { clearLibrary } from '../../shared/storage';

interface SettingsViewProps {
  onBack: () => void;
  onShowToast: (msg: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onBack, onShowToast }) => {
  const { settings, updateSettings, loading } = useSettings();
  const [confirmingClear, setConfirmingClear] = useState(false);

  if (loading) {
    return <div className="p-6 text-center text-xs text-gray-500">Loading settings...</div>;
  }

  const handleClearHistory = async () => {
    await clearLibrary();
    setConfirmingClear(false);
    onShowToast('Cleared all library history');
  };

  const handleOpenChromeSettings = () => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: 'chrome://settings/downloads' });
    }
  };

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto p-4 gap-4">
      <div className="flex items-center justify-between border-b border-border pb-3 shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 text-gray-400 hover:text-gray-100 hover:bg-surface-raised rounded">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="text-sm font-bold text-gray-100">Settings</h2>
        </div>
      </div>

      <div className="flex flex-col gap-3.5 text-xs">
        <div className="flex flex-col gap-2 p-3 bg-surface border border-border rounded-lg">
          <div className="flex items-center gap-2 text-gray-200 font-semibold">
            <Download className="w-4 h-4 text-accent" />
            <span>Save Location Prompt</span>
          </div>
          <p className="text-[11px] text-gray-400 leading-normal">
            Choose whether images save instantly to your default folder or prompt for location every time.
          </p>

          <div className="grid grid-cols-2 gap-2 mt-1">
            <button
              onClick={() => updateSettings({ saveAsMode: 'default' })}
              className={`py-2 px-2.5 rounded border text-left font-semibold text-[11px] flex flex-col gap-0.5 transition-all ${
                settings.saveAsMode === 'default'
                  ? 'bg-accent/20 border-accent text-accent'
                  : 'bg-surface-raised border-border text-gray-400 hover:border-gray-500'
              }`}
            >
              <span>{'\u26A1'} Default Location</span>
              <span className="text-[10px] font-normal text-gray-400">Instant background save</span>
            </button>

            <button
              onClick={() => updateSettings({ saveAsMode: 'ask' })}
              className={`py-2 px-2.5 rounded border text-left font-semibold text-[11px] flex flex-col gap-0.5 transition-all ${
                settings.saveAsMode === 'ask'
                  ? 'bg-accent/20 border-accent text-accent'
                  : 'bg-surface-raised border-border text-gray-400 hover:border-gray-500'
              }`}
            >
              <span>{'\uD83D\uDCC1'} Ask Every Time</span>
              <span className="text-[10px] font-normal text-gray-400">Opens file save dialog</span>
            </button>
          </div>

          <div className="mt-1.5 p-2.5 bg-blue-950/30 border border-blue-500/30 rounded flex flex-col gap-1.5 text-[11px] text-blue-200">
            <div className="flex items-center gap-1.5 font-semibold text-blue-300">
              <Info className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Chrome Download Prompt Setting</span>
            </div>
            <p className="text-[10.5px] text-gray-300 leading-normal">
              Chrome has a master setting <code className="font-mono bg-blue-900/50 px-1 py-0.5 rounded text-blue-200">"Ask where to save each file before downloading"</code>. When enabled in Chrome, it forces a dialog for all downloads.
            </p>
            <button
              onClick={handleOpenChromeSettings}
              className="mt-0.5 px-3 py-1.5 bg-blue-900/60 hover:bg-blue-800 border border-blue-400/40 rounded text-white font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Chrome Download Settings</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 p-3 bg-surface border border-border rounded-lg">
          <div className="flex items-center gap-2 text-gray-200 font-semibold">
            <Folder className="w-4 h-4 text-accent" />
            <span>Download Subfolder</span>
          </div>
          <p className="text-[11px] text-gray-400">
            Saves images inside a subfolder under your Downloads directory.
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="font-mono text-gray-500 text-[11px]">Downloads/</span>
            <input
              type="text"
              value={settings.subfolderName}
              onChange={(e) => updateSettings({ subfolderName: e.target.value })}
              placeholder="Yoink"
              className="flex-1 bg-surface-raised border border-border rounded px-2.5 py-1 text-gray-200 font-mono focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5 p-3 bg-surface border border-border rounded-lg">
          <div className="flex items-center gap-2 text-gray-200 font-semibold">
            <FileType className="w-4 h-4 text-accent" />
            <span>Format Preferred Extension</span>
          </div>
          <p className="text-[11px] text-gray-400">
            Sets the target extension preference when saving images.
          </p>
          <div className="grid grid-cols-3 gap-2 mt-1">
            {(['keep', 'png', 'jpg'] as const).map((fmt) => (
              <button
                key={fmt}
                onClick={() => updateSettings({ formatConversion: fmt })}
                className={`py-1.5 px-2 rounded border text-center uppercase font-mono text-[11px] font-semibold transition-all ${
                  settings.formatConversion === fmt
                    ? 'bg-accent/20 border-accent text-accent'
                    : 'bg-surface-raised border-border text-gray-400 hover:border-gray-500'
                }`}
              >
                {fmt === 'keep' ? 'Original' : fmt}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between p-3 bg-surface border border-border rounded-lg">
          <div className="flex flex-col gap-0.5 max-w-[240px]">
            <div className="flex items-center gap-2 text-gray-200 font-semibold">
              <Type className="w-4 h-4 text-accent" />
              <span>Include Alt-Text in Filename</span>
            </div>
            <p className="text-[11px] text-gray-400">
              Prepends image alt text as a filename slug.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.includeAltInFilename}
            onChange={(e) => updateSettings({ includeAltInFilename: e.target.checked })}
            className="w-4 h-4 accent-accent cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between p-3 bg-surface border border-border rounded-lg">
          <div className="flex flex-col gap-0.5 max-w-[240px]">
            <div className="flex items-center gap-2 text-gray-200 font-semibold">
              <Volume2 className="w-4 h-4 text-accent" />
              <span>Yoink Audio Feedback</span>
            </div>
            <p className="text-[11px] text-gray-400">Plays a subtle audio pop chime on save.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.playSoundEffect ?? true}
            onChange={(e) => updateSettings({ playSoundEffect: e.target.checked })}
            className="w-4 h-4 accent-accent cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-between p-3 bg-surface border border-border rounded-lg">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2 text-gray-200 font-semibold">
              <Palette className="w-4 h-4 text-accent" />
              <span>Hover Highlight Color</span>
            </div>
            <p className="text-[11px] text-gray-400">Border tint color when hovering images.</p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={settings.highlightColor}
              onChange={(e) => updateSettings({ highlightColor: e.target.value })}
              className="w-7 h-7 bg-transparent border-0 cursor-pointer rounded"
            />
            <span className="font-mono text-[11px] text-gray-400 uppercase">{settings.highlightColor}</span>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 bg-surface border border-border rounded-lg">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2 text-gray-200 font-semibold">
              <Bell className="w-4 h-4 text-accent" />
              <span>On-Page Download Toasts</span>
            </div>
            <p className="text-[11px] text-gray-400">Shows brief confirmation toast on screen.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.showNotifications}
            onChange={(e) => updateSettings({ showNotifications: e.target.checked })}
            className="w-4 h-4 accent-accent cursor-pointer"
          />
        </div>

        <div className="flex flex-col gap-1.5 p-3 bg-surface border border-border rounded-lg">
          <div className="flex items-center gap-2 text-gray-200 font-semibold">
            <ZapOff className="w-4 h-4 text-accent" />
            <span>Auto-Deactivate Threshold</span>
          </div>
          <p className="text-[11px] text-gray-400">
            Automatically turns off Yoink mode after N downloads (0 = off).
          </p>
          <div className="flex items-center gap-2 mt-1">
            <input
              type="number"
              min="0"
              max="100"
              value={settings.autoDeactivateAfter ?? 0}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                updateSettings({ autoDeactivateAfter: isNaN(val) || val <= 0 ? null : val });
              }}
              className="w-20 bg-surface-raised border border-border rounded px-2.5 py-1 text-gray-200 font-mono text-center focus:outline-none focus:border-accent"
            />
            <span className="text-gray-400 text-[11px]">downloads</span>
          </div>
        </div>

        <div className="flex flex-col gap-2 p-3 bg-surface border border-destructive/30 rounded-lg mt-1 mb-2">
          <div className="flex items-center gap-2 text-destructive font-semibold">
            <Trash2 className="w-4 h-4" />
            <span>Clear Library History</span>
          </div>
          <p className="text-[11px] text-gray-400">
            Wipes all saved download records from local extension storage. (Files on disk will remain untouched).
          </p>
          {confirmingClear ? (
            <div className="flex items-center gap-2 mt-1">
              <button
                onClick={handleClearHistory}
                className="flex-1 py-1.5 bg-destructive hover:bg-destructive/90 text-white font-semibold rounded text-center text-xs"
              >
                Confirm Delete All
              </button>
              <button
                onClick={() => setConfirmingClear(false)}
                className="py-1.5 px-3 bg-surface-raised hover:bg-surface-raised/80 text-gray-300 rounded text-xs"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmingClear(true)}
              className="mt-1 py-1.5 border border-destructive/50 text-destructive hover:bg-destructive/10 rounded font-semibold text-center text-xs"
            >
              Clear Storage History
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
