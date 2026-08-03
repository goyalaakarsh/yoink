import { ShieldAlert, Sparkles, ArrowRight } from 'lucide-react';

interface ActiveViewProps {
  isActive: boolean;
  downloadsToday: number;
  isRestrictedTab: boolean;
  onToggle: () => void;
  onNavigateToLibrary: () => void;
}

export const ActiveView: React.FC<ActiveViewProps> = ({
  isActive,
  downloadsToday,
  isRestrictedTab,
  onToggle,
  onNavigateToLibrary,
}) => {
  return (
    <div className="flex flex-col items-center justify-between h-full p-6 text-center">
      <div className="w-full flex items-center justify-between px-4 py-2.5 bg-surface border border-border rounded-lg">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${isActive ? 'bg-accent shadow-accent-sm' : 'bg-gray-500'}`} />
          <span className="text-xs font-semibold text-gray-300">
            {isActive ? 'Yoink Active' : 'Yoink Inactive'}
          </span>
        </div>
        <span className="text-[11px] font-mono text-gray-500">
          {downloadsToday} {downloadsToday === 1 ? 'yoink' : 'yoinks'} today
        </span>
      </div>

      <div className="my-auto flex flex-col items-center gap-5 w-full">
        {isRestrictedTab ? (
          <div className="flex flex-col items-center gap-3 p-4 bg-amber-950/20 border border-amber-500/30 rounded-xl text-amber-200/90 text-xs max-w-xs">
            <ShieldAlert className="w-8 h-8 text-amber-400 shrink-0" />
            <p className="leading-relaxed">
              Yoink cannot run on internal browser pages (<code className="font-mono bg-amber-900/40 px-1 py-0.5 rounded text-[11px]">chrome://</code>).
            </p>
            <p className="text-[11px] text-amber-400/80">Switch to a standard web page to activate.</p>
          </div>
        ) : (
          <>
            <button
              onClick={onToggle}
              className={`relative group w-36 h-36 rounded-full flex flex-col items-center justify-center transition-all duration-300 transform active:scale-95 ${
                isActive
                  ? 'bg-accent/10 border-2 border-accent text-accent shadow-accent-md hover:shadow-accent-lg'
                  : 'bg-surface-raised border-2 border-border text-gray-400 hover:border-gray-500 hover:text-gray-200'
              }`}
            >
              <img
                src="/yoink-logo-transparent-bg.png"
                alt="Yoink Logo"
                className={`w-14 h-14 object-contain transition-all duration-300 ${
                  isActive ? 'scale-110 drop-shadow-accent-md' : 'opacity-50 grayscale group-hover:opacity-80 group-hover:grayscale-0'
                }`}
              />
              <span className="mt-2 text-xs font-bold tracking-wider uppercase">
                {isActive ? 'Active' : 'Turn On'}
              </span>
            </button>

            <div className="space-y-1">
              <h3 className="text-sm font-bold text-gray-100">
                {isActive ? 'Yoink Mode is ON' : 'Yoink Mode is OFF'}
              </h3>
              <p className="text-xs text-gray-400 max-w-[260px] leading-relaxed">
                {isActive
                  ? 'Click any image, background, or SVG on the active tab to yoink it instantly.'
                  : 'Click the button above to enable one-click image downloads on this tab.'}
              </p>
            </div>
          </>
        )}
      </div>

      <div className="w-full pt-3 border-t border-border flex items-center justify-between text-xs text-gray-400">
        <div className="flex items-center gap-1.5 text-gray-400">
          <Sparkles className="w-3.5 h-3.5 text-accent" />
          <span>Auto-naming active</span>
        </div>
        <button
          onClick={onNavigateToLibrary}
          className="flex items-center gap-1 font-semibold text-accent hover:underline hover:text-accent/90"
        >
          View Library
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
