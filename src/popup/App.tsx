import { useState, useEffect } from 'react';
import { useActiveTab } from './hooks/useActiveTab';
import { ActiveView } from './components/ActiveView';
import { LibraryView } from './components/LibraryView';
import { ScannerView } from './components/ScannerView';
import { SettingsView } from './components/SettingsView';
import { CommandPalette } from './components/CommandPalette';
import { Toast } from './components/Toast';
import { Tooltip } from './components/Tooltip';
import { Zap, Library, Settings as SettingsIcon, ScanSearch, Maximize2, Command as CommandIcon } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<'active' | 'library' | 'scanner' | 'settings'>('active');
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const { isActive, downloadsToday, isRestrictedTab, toggleYoink } = useActiveTab();

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const openFullTab = () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('src/fulltab/index.html') });
  };

  const handleTabChange = (tab: 'active' | 'library' | 'scanner' | 'settings', e?: React.MouseEvent) => {
    if (e?.currentTarget) {
      (e.currentTarget as HTMLElement).blur();
    }
    setActiveTab(tab);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      const isInput = targetTag === 'input' || targetTag === 'textarea';

      // Global Esc key handler: Close palette or go back from settings
      if (e.key === 'Escape') {
        if (isPaletteOpen) {
          setIsPaletteOpen(false);
          return;
        }
        if (activeTab === 'settings') {
          setActiveTab('active');
          return;
        }
        if (isInput) {
          (e.target as HTMLElement).blur();
          return;
        }
      }

      if (isInput) return;

      // Command Palette Triggers: '?' or 'Ctrl+Shift+P' or 'Cmd+Shift+P'
      if (e.key === '?' || (e.shiftKey && e.key === '/') || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'p')) {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
        return;
      }

      if (e.altKey && e.key === '1') {
        e.preventDefault();
        setActiveTab('active');
      } else if (e.altKey && e.key === '2') {
        e.preventDefault();
        setActiveTab('scanner');
      } else if (e.altKey && e.key === '3') {
        e.preventDefault();
        setActiveTab('library');
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        openFullTab();
      } else if ((e.ctrlKey || e.metaKey) && e.key === ',') {
        e.preventDefault();
        setActiveTab((prev) => (prev === 'settings' ? 'active' : 'settings'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaletteOpen, activeTab]);

  return (
    <div className="w-[400px] h-[560px] bg-background text-gray-100 flex flex-col overflow-hidden relative font-sans select-none">
      {/* Header */}
      <header className="px-4 py-3 bg-surface border-b border-border flex items-center justify-between shrink-0 relative z-30">
        <div className="flex items-center gap-2">
          <img src="/yoink-logo-transparent-bg.png" alt="Yoink" className="w-6 h-6 object-contain drop-shadow-accent-sm" />
          <span className="font-extrabold tracking-tight text-sm text-gray-100">Yoink</span>
        </div>

        <div className="flex items-center gap-1.5">
          {activeTab === 'library' && (
            <Tooltip content="Open in full tab (Ctrl+F)" position="bottom">
              <button
                onClick={openFullTab}
                className="p-1.5 rounded-md border bg-surface-raised border-border text-gray-400 hover:text-gray-200 transition-colors cursor-pointer flex items-center gap-1 text-[11px] outline-none focus:outline-none"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <kbd className="px-1 py-0.2 text-[9px] font-mono bg-background/80 border border-border rounded text-gray-400">Ctrl+F</kbd>
              </button>
            </Tooltip>
          )}

          <Tooltip content="Command Palette (?)" position="bottom">
            <button
              onClick={() => setIsPaletteOpen(true)}
              className={`p-1.5 rounded-md border transition-colors cursor-pointer flex items-center gap-1 text-[11px] outline-none focus:outline-none ${
                isPaletteOpen
                  ? 'bg-accent/20 border-accent text-accent'
                  : 'bg-surface-raised border-border text-gray-400 hover:text-gray-200'
              }`}
            >
              <CommandIcon className="w-4 h-4" />
              <kbd className="px-1 py-0.2 text-[9px] font-mono bg-background/80 border border-border rounded text-gray-400">?</kbd>
            </button>
          </Tooltip>

          <Tooltip content="Settings (Ctrl+,)" position="bottom">
            <button
              onClick={(e) => handleTabChange(activeTab === 'settings' ? 'active' : 'settings', e)}
              className={`p-1.5 rounded-md border transition-colors cursor-pointer flex items-center gap-1 text-[11px] outline-none focus:outline-none ${
                activeTab === 'settings'
                  ? 'bg-accent/20 border-accent text-accent'
                  : 'bg-surface-raised border-border text-gray-400 hover:text-gray-200'
              }`}
            >
              <SettingsIcon className="w-4 h-4" />
              <kbd className="px-1 py-0.2 text-[9px] font-mono bg-background/80 border border-border rounded text-gray-400">Ctrl+,</kbd>
            </button>
          </Tooltip>
        </div>
      </header>

      {/* Tab Bar */}
      {activeTab !== 'settings' && (
        <nav className="flex items-center border-b border-border bg-surface/80 p-1 shrink-0 relative z-20">
          <button
            onClick={(e) => handleTabChange('active', e)}
            className={`flex-1 py-1.5 flex items-center justify-center gap-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer outline-none focus:outline-none ${
              activeTab === 'active'
                ? 'bg-surface-raised text-accent border border-border shadow-sm'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Status</span>
            <kbd className="px-1 py-0.2 text-[9px] font-mono bg-background/50 border border-border/60 rounded text-gray-400/80">Alt+1</kbd>
          </button>

          <button
            onClick={(e) => handleTabChange('scanner', e)}
            className={`flex-1 py-1.5 flex items-center justify-center gap-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer outline-none focus:outline-none ${
              activeTab === 'scanner'
                ? 'bg-surface-raised text-accent border border-border shadow-sm'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <ScanSearch className="w-3.5 h-3.5" />
            <span>Scan</span>
            <kbd className="px-1 py-0.2 text-[9px] font-mono bg-background/50 border border-border/60 rounded text-gray-400/80">Alt+2</kbd>
          </button>

          <button
            onClick={(e) => handleTabChange('library', e)}
            className={`flex-1 py-1.5 flex items-center justify-center gap-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer outline-none focus:outline-none ${
              activeTab === 'library'
                ? 'bg-surface-raised text-accent border border-border shadow-sm'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Library className="w-3.5 h-3.5" />
            <span>Library</span>
            <kbd className="px-1 py-0.2 text-[9px] font-mono bg-background/50 border border-border/60 rounded text-gray-400/80">Alt+3</kbd>
          </button>
        </nav>
      )}

      {/* View Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {activeTab === 'active' && (
          <ActiveView
            isActive={isActive}
            downloadsToday={downloadsToday}
            isRestrictedTab={isRestrictedTab}
            onToggle={toggleYoink}
            onNavigateToLibrary={() => setActiveTab('library')}
          />
        )}

        {activeTab === 'scanner' && <ScannerView onShowToast={showToast} />}

        {activeTab === 'library' && <LibraryView onShowToast={showToast} />}

        {activeTab === 'settings' && (
          <SettingsView onBack={() => setActiveTab('active')} onShowToast={showToast} />
        )}
      </main>

      {/* Command Palette Overlay */}
      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        onNavigate={(tab) => setActiveTab(tab)}
        onOpenFullTab={openFullTab}
        onToggleYoink={toggleYoink}
      />

      {/* Toast */}
      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
}

export default App;
