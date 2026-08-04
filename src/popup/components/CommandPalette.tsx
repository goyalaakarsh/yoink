import { useState, useEffect, useRef } from 'react';
import {
  Search, Command, Zap, ScanSearch, Library, Settings as SettingsIcon,
  Maximize2, Power, Grid, List, Download, ArrowRight, CornerDownLeft, X,
} from 'lucide-react';

export interface CommandItem {
  id: string;
  title: string;
  category: 'Navigation' | 'Actions' | 'Global';
  shortcut: string;
  icon: any;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: 'active' | 'library' | 'scanner' | 'settings') => void;
  onOpenFullTab: () => void;
  onToggleYoink: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenFullTab,
  onToggleYoink,
}) => {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: CommandItem[] = [
    {
      id: 'nav-status',
      title: 'Go to Status Tab',
      category: 'Navigation',
      shortcut: 'Alt+1',
      icon: Zap,
      action: () => {
        onNavigate('active');
        onClose();
      },
    },
    {
      id: 'nav-scan',
      title: 'Go to Page Scanner',
      category: 'Navigation',
      shortcut: 'Alt+2',
      icon: ScanSearch,
      action: () => {
        onNavigate('scanner');
        onClose();
      },
    },
    {
      id: 'nav-library',
      title: 'Go to Media Library',
      category: 'Navigation',
      shortcut: 'Alt+3',
      icon: Library,
      action: () => {
        onNavigate('library');
        onClose();
      },
    },
    {
      id: 'nav-settings',
      title: 'Open Extension Settings',
      category: 'Navigation',
      shortcut: 'Ctrl+,',
      icon: SettingsIcon,
      action: () => {
        onNavigate('settings');
        onClose();
      },
    },
    {
      id: 'nav-fulltab',
      title: 'Open Full Tab Library',
      category: 'Navigation',
      shortcut: 'Ctrl+F',
      icon: Maximize2,
      action: () => {
        onOpenFullTab();
        onClose();
      },
    },
    {
      id: 'action-toggle',
      title: 'Toggle Yoink Hover Capture',
      category: 'Actions',
      shortcut: 'Alt+Y',
      icon: Power,
      action: () => {
        onToggleYoink();
        onClose();
      },
    },
    {
      id: 'action-search',
      title: 'Focus Search in Library',
      category: 'Actions',
      shortcut: 'Ctrl+K',
      icon: Search,
      action: () => {
        onNavigate('library');
        onClose();
      },
    },
  ];

  const filteredCommands = commands.filter(
    (cmd) =>
      cmd.title.toLowerCase().includes(search.toLowerCase()) ||
      cmd.category.toLowerCase().includes(search.toLowerCase()) ||
      cmd.shortcut.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < filteredCommands.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredCommands.length - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, filteredCommands, selectedIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-8 px-4 animate-in fade-in duration-150">
      <div className="w-full max-w-[360px] bg-surface border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[460px] relative">
        {/* Header Search Bar */}
        <div className="p-3 border-b border-border flex items-center gap-2 bg-surface-raised/50">
          <Command className="w-4 h-4 text-accent shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command or shortcut..."
            className="flex-1 bg-transparent text-xs text-gray-100 placeholder-gray-500 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-200 rounded hover:bg-surface-raised transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Command List */}
        <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1">
          {filteredCommands.length === 0 ? (
            <div className="p-6 text-center text-xs text-gray-500">No matching commands found</div>
          ) : (
            filteredCommands.map((cmd, idx) => {
              const Icon = cmd.icon;
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={cmd.id}
                  onClick={cmd.action}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-accent/15 border border-accent/40 text-accent'
                      : 'hover:bg-surface-raised text-gray-300 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-accent' : 'text-gray-400'}`} />
                    <span className="text-xs font-medium truncate">{cmd.title}</span>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <kbd className="px-1.5 py-0.5 text-[9px] font-mono font-semibold bg-background/80 border border-border text-gray-400 rounded shadow-xs">
                      {cmd.shortcut}
                    </kbd>
                    {isSelected && <CornerDownLeft className="w-3 h-3 text-accent ml-1" />}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Shortcut Bar */}
        <div className="px-3 py-2 border-t border-border bg-surface-raised/40 flex items-center justify-between text-[10px] text-gray-400">
          <div className="flex items-center gap-2">
            <span><kbd className="font-mono bg-background border border-border px-1 py-0.2 rounded text-gray-300">↑↓</kbd> navigate</span>
            <span><kbd className="font-mono bg-background border border-border px-1 py-0.2 rounded text-gray-300">↵</kbd> select</span>
          </div>
          <div className="flex items-center gap-1">
            <kbd className="font-mono bg-background border border-border px-1 py-0.2 rounded text-gray-300">Esc</kbd>
            <span>close</span>
          </div>
        </div>
      </div>
    </div>
  );
};
