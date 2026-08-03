import { useState } from 'react';
import { useActiveTab } from './hooks/useActiveTab';
import { ActiveView } from './components/ActiveView';
import { LibraryView } from './components/LibraryView';
import { SettingsView } from './components/SettingsView';
import { Toast } from './components/Toast';
import { Zap, Library, Settings as SettingsIcon } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<'active' | 'library' | 'settings'>('active');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const { isActive, downloadsToday, isRestrictedTab, toggleYoink } = useActiveTab();

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  return (
    <div className="w-[380px] h-[520px] bg-background text-gray-100 flex flex-col overflow-hidden relative">
      <header className="px-4 py-3 bg-surface border-b border-border flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-accent/20 border border-accent/40 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-accent fill-accent" />
          </div>
          <span className="font-extrabold tracking-tight text-sm text-gray-100 font-sans">Yoink</span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-raised border border-border text-gray-400">v1.0</span>
        </div>

        <button
          onClick={() => setActiveTab(activeTab === 'settings' ? 'active' : 'settings')}
          className={`p-1.5 rounded-md border transition-colors ${
            activeTab === 'settings'
              ? 'bg-accent/20 border-accent text-accent'
              : 'bg-surface-raised border-border text-gray-400 hover:text-gray-200'
          }`}
          title="Settings"
        >
          <SettingsIcon className="w-4 h-4" />
        </button>
      </header>

      {activeTab !== 'settings' && (
        <nav className="flex items-center border-b border-border bg-surface/80 p-1 shrink-0">
          <button
            onClick={() => setActiveTab('active')}
            className={`flex-1 py-1.5 flex items-center justify-center gap-1.5 text-xs font-semibold rounded-md transition-all ${
              activeTab === 'active'
                ? 'bg-surface-raised text-accent border border-border shadow-sm'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Active</span>
            {isActive && <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />}
          </button>

          <button
            onClick={() => setActiveTab('library')}
            className={`flex-1 py-1.5 flex items-center justify-center gap-1.5 text-xs font-semibold rounded-md transition-all ${
              activeTab === 'library'
                ? 'bg-surface-raised text-accent border border-border shadow-sm'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Library className="w-3.5 h-3.5" />
            <span>Library</span>
          </button>
        </nav>
      )}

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

        {activeTab === 'library' && <LibraryView onShowToast={showToast} />}

        {activeTab === 'settings' && (
          <SettingsView onBack={() => setActiveTab('active')} onShowToast={showToast} />
        )}
      </main>

      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </div>
  );
}

export default App;
