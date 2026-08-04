import { useState } from 'react';
import { useSettings } from '../hooks/useSettings';
import {
  Type, Palette, Bell, ZapOff, Trash2, ArrowLeft,
  Download, Volume2, Info, ExternalLink, Globe, ChevronDown, ChevronRight,
  Sun, Moon, Monitor,
} from 'lucide-react';
import { clearLibrary } from '../../shared/storage';

interface SettingsViewProps {
  onBack: () => void;
  onShowToast: (msg: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onBack, onShowToast }) => {
  const { settings, updateSettings, loading } = useSettings();
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [blacklistInput, setBlacklistInput] = useState('');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['save', 'naming', 'appearance', 'feedback', 'advanced'])
  );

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

  const addBlacklistDomain = () => {
    const domain = blacklistInput.trim().toLowerCase();
    if (domain && !settings.domainBlacklist.includes(domain)) {
      updateSettings({ domainBlacklist: [...settings.domainBlacklist, domain] });
      setBlacklistInput('');
    }
  };

  const removeBlacklistDomain = (domain: string) => {
    updateSettings({ domainBlacklist: settings.domainBlacklist.filter((d) => d !== domain) });
  };

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const Section = ({ id, title, icon: Icon, children }: { id: string; title: string; icon: any; children: React.ReactNode }) => {
    const expanded = expandedSections.has(id);
    return (
      <div className="bg-surface border border-border rounded-lg overflow-hidden">
        <button
          onClick={() => toggleSection(id)}
          className="w-full flex items-center justify-between p-3 text-gray-200 font-semibold text-xs hover:bg-surface-raised/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Icon className="w-4 h-4 text-accent" />
            <span>{title}</span>
          </div>
          {expanded ? <ChevronDown className="w-3.5 h-3.5 text-gray-500" /> : <ChevronRight className="w-3.5 h-3.5 text-gray-500" />}
        </button>
        {expanded && <div className="px-3 pb-3 flex flex-col gap-3">{children}</div>}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-background overflow-y-auto p-4 gap-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border pb-3 shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="p-1 text-gray-400 hover:text-gray-100 hover:bg-surface-raised rounded">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h2 className="text-sm font-bold text-gray-100">Settings</h2>
        </div>
      </div>

      <div className="flex flex-col gap-3 text-xs">
        {/* Save Location */}
        <Section id="save" title="Save Location" icon={Download}>
          <div className="grid grid-cols-2 gap-2">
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

          {settings.saveAsMode === 'default' && (
            <div className="p-2.5 bg-surface-raised border border-border rounded flex flex-col gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 font-semibold text-gray-200">
                <Info className="w-4 h-4 text-accent shrink-0" />
                <span>Instant Save Requirement</span>
              </div>
              <p className="text-gray-400 text-[11px] leading-relaxed">
                Chrome overrides extensions if browser setting <span className="text-gray-200 font-semibold">"Ask where to save each file before downloading"</span> is ON.
              </p>
              <button
                onClick={handleOpenChromeSettings}
                className="mt-0.5 px-3 py-1.5 bg-surface-raised hover:bg-surface-raised/80 border border-border hover:border-gray-500 rounded text-gray-200 font-medium text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-accent" />
                <span>Open Chrome Download Settings</span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="font-mono text-gray-500 text-[11px]">Downloads/</span>
            <input
              type="text"
              value={settings.subfolderName}
              onChange={(e) => updateSettings({ subfolderName: e.target.value })}
              placeholder="Yoink"
              className="flex-1 bg-surface-raised border border-border rounded px-2.5 py-1 text-gray-200 font-mono focus:outline-none focus:border-accent"
            />
          </div>
          <p className="text-[10px] text-gray-500">Structure: <span className="font-mono text-gray-400">{settings.subfolderName.trim() || 'Yoink'}/{'{YYYY-MM}'}/{ '{images|videos|vectors}' }/file.ext</span></p>
        </Section>

        {/* Naming */}
        <Section id="naming" title="Naming & Format" icon={Type}>
          <div className="grid grid-cols-3 gap-2">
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

          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5 max-w-[240px]">
              <span className="text-gray-200 font-semibold">Include Alt-Text in Filename</span>
              <p className="text-[11px] text-gray-400">Prepend image alt text as a filename slug.</p>
            </div>
            <input
              type="checkbox"
              checked={settings.includeAltInFilename}
              onChange={(e) => updateSettings({ includeAltInFilename: e.target.checked })}
              className="w-4 h-4 accent-accent cursor-pointer"
            />
          </div>
        </Section>

        {/* Appearance */}
        <Section id="appearance" title="Appearance" icon={Palette}>
          <div className="flex flex-col gap-1.5">
            <span className="text-gray-200 font-semibold">Extension Theme</span>
            <p className="text-[11px] text-gray-400">Choose your preferred UI color scheme.</p>
            <div className="grid grid-cols-3 gap-2 mt-0.5">
              {[
                { id: 'dark', label: 'Dark', icon: Moon },
                { id: 'light', label: 'Light', icon: Sun },
                { id: 'system', label: 'System', icon: Monitor },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => updateSettings({ themeMode: id as any })}
                  className={`py-2 px-2.5 rounded border text-center font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    (settings.themeMode || 'dark') === id
                      ? 'bg-accent/20 border-accent text-accent'
                      : 'bg-surface-raised border-border text-gray-400 hover:border-gray-500'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <span className="text-gray-200 font-semibold">Hover Highlight Color</span>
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
        </Section>

        {/* Feedback */}
        <Section id="feedback" title="Feedback" icon={Bell}>
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5 max-w-[240px]">
              <div className="flex items-center gap-2 text-gray-200 font-semibold">
                <Volume2 className="w-4 h-4 text-accent" />
                <span>Audio Feedback</span>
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

          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5 max-w-[240px]">
              <span className="text-gray-200 font-semibold">On-Page Download Toasts</span>
              <p className="text-[11px] text-gray-400">Shows brief confirmation toast on screen.</p>
            </div>
            <input
              type="checkbox"
              checked={settings.showNotifications}
              onChange={(e) => updateSettings({ showNotifications: e.target.checked })}
              className="w-4 h-4 accent-accent cursor-pointer"
            />
          </div>
        </Section>

        {/* Advanced */}
        <Section id="advanced" title="Advanced" icon={Globe}>
          <div className="flex flex-col gap-1.5">
            <span className="text-gray-200 font-semibold">Auto-Deactivate Threshold</span>
            <p className="text-[11px] text-gray-400">Automatically turns off after N downloads (0 = off).</p>
            <div className="flex items-center gap-2">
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

          <div className="flex flex-col gap-1.5">
            <span className="text-gray-200 font-semibold">Minimum File Size</span>
            <p className="text-[11px] text-gray-400">Skip images smaller than this (KB). 0 = no minimum.</p>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                max="10000"
                value={settings.minFileSize}
                onChange={(e) => updateSettings({ minFileSize: parseInt(e.target.value, 10) || 0 })}
                className="w-20 bg-surface-raised border border-border rounded px-2.5 py-1 text-gray-200 font-mono text-center focus:outline-none focus:border-accent"
              />
              <span className="text-gray-400 text-[11px]">KB</span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-gray-200 font-semibold">
              <Globe className="w-4 h-4 text-accent" />
              <span>Domain Blacklist</span>
            </div>
            <p className="text-[11px] text-gray-400">Domains where Yoink won't download from.</p>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={blacklistInput}
                onChange={(e) => setBlacklistInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addBlacklistDomain()}
                placeholder="example.com"
                className="flex-1 bg-surface-raised border border-border rounded px-2.5 py-1 text-gray-200 font-mono focus:outline-none focus:border-accent"
              />
              <button
                onClick={addBlacklistDomain}
                className="px-3 py-1 bg-accent/20 border border-accent/40 text-accent rounded text-[11px] font-semibold hover:bg-accent/30 transition-colors"
              >
                Add
              </button>
            </div>
            {settings.domainBlacklist.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-1">
                {settings.domainBlacklist.map((domain) => (
                  <span
                    key={domain}
                    className="flex items-center gap-1 px-2 py-0.5 bg-surface-raised border border-border rounded text-[11px] text-gray-300"
                  >
                    {domain}
                    <button
                      onClick={() => removeBlacklistDomain(domain)}
                      className="text-gray-500 hover:text-destructive ml-0.5"
                    >
                      x
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </Section>

        {/* Danger Zone */}
        <div className="bg-surface border border-destructive/30 rounded-lg p-3 mt-1 mb-3">
          <div className="flex items-center gap-2 text-destructive font-semibold text-xs mb-1">
            <Trash2 className="w-4 h-4" />
            <span>Clear Library History</span>
          </div>
          <p className="text-[11px] text-gray-400 mb-2">
            Wipes all saved records. Files on disk remain untouched.
          </p>
          {confirmingClear ? (
            <div className="flex items-center gap-2">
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
              className="w-full py-1.5 border border-destructive/50 text-destructive hover:bg-destructive/10 rounded font-semibold text-center text-xs"
            >
              Clear Storage History
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
