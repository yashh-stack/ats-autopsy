import React, { useState, useRef, useEffect } from 'react';
import { FileDown, Sun, Moon, ChevronDown, Sparkles } from 'lucide-react';
import { AppView, ThemeMode } from '../types';
import { DEMO_PRESETS, DemoPreset } from '../data/demoData';

interface NavbarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  trackedCount: number;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSelectDemo: (preset: DemoPreset) => void;
  onDownloadReport?: () => void;
  hasResult: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onSelectView,
  trackedCount,
  theme,
  onToggleTheme,
  onSelectDemo,
  onDownloadReport,
  hasResult,
}) => {
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDemoMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navItems: { id: AppView; label: string; count?: number }[] = [
    { id: 'studio', label: 'Autopsy Studio' },
    { id: 'builder', label: 'Resume Builder' },
    { id: 'tracker', label: 'Application Tracker', count: trackedCount },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 h-14 flex items-center justify-between gap-4">
        {/* Zone 1: Single-element clean wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('studio')}
          className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
        >
          ATS Autopsy
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav aria-label="Primary workspace navigation" className="flex items-center gap-6 h-full overflow-x-auto">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative h-full inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
                    ({item.count})
                  </span>
                )}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600 dark:bg-emerald-400 rounded-t" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact utility & primary actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Demo preset dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setDemoMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">Load Sample</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {demoMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-64 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg py-1.5 z-50">
                <div className="px-3 py-1.5 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-700/70">
                  Choose a multi-industry benchmark
                </div>
                {DEMO_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      onSelectDemo(preset);
                      setDemoMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-colors flex flex-col gap-0.5 cursor-pointer"
                  >
                    <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                      {preset.label}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {preset.careerTrack} · {preset.companyName}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Export PDF Report button */}
          {hasResult && onDownloadReport && (
            <button
              type="button"
              onClick={onDownloadReport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors whitespace-nowrap cursor-pointer"
              title="Download styled PDF summary of your autopsy report"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Export Report</span>
            </button>
          )}

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};
