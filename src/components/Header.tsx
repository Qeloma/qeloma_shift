import React from 'react';
import {
  LayoutDashboard,
  GitCompare,
  Kanban,
  History,
  Terminal,
  Sun,
  Moon,
  Sparkles,
  UserCheck,
  User,
} from 'lucide-react';
import { QelomaLogo } from './QelomaLogo';
import { useTheme } from '../lib/themeContext';
import { UserProfile } from '../lib/supabase';
import { SyncStatusIndicator } from './SyncStatusIndicator';

export type SurfaceTab =
  | 'change-report'
  | 'materiality-board' | 'stream-timeline'
  | 'comparison-setup'
  | 'api-inspect';

interface HeaderProps {
  activeTab: SurfaceTab;
  onSelectTab: (tab: SurfaceTab) => void;
  reportCount?: number;
  streamCount?: number;
  isSyncing?: boolean;
  currentUser: UserProfile | null;
  onOpenAuth: () => void;
  onOpenLogos: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  reportCount = 0,
  streamCount = 0,
  isSyncing = false,
  currentUser,
  onOpenAuth,
  onOpenLogos,
}) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="bg-slate-900 dark:bg-slate-950 text-white border-b border-slate-800 sticky top-0 z-50 shadow-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Logo & Title */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenLogos}
              className="group flex items-center gap-2.5 cursor-pointer text-left focus:outline-hidden"
              title="Click to view & download Qeloma Logos & SVG Suite"
            >
              <QelomaLogo size={38} animated={true} dark={isDark} variant="Shift" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif font-bold text-lg tracking-tight text-white group-hover:text-orange-400 transition-colors">
                    Qeloma<span className="text-orange-400">Shift</span>
                  </span>
                  <span className="text-[10px] uppercase font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                    v1.0
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 hidden xl:block leading-tight">
                  Semantic Change-Intelligence Engine
                </p>
              </div>
            </button>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => onSelectTab('change-report')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'change-report'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Change-Report</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('materiality-board')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'materiality-board'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('stream-timeline')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'stream-timeline'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Streams</span>
              {streamCount > 0 && (
                <span className="bg-slate-800 text-slate-300 font-mono text-[10px] px-1.5 py-0.2 rounded-full border border-slate-700">
                  {streamCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('comparison-setup')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'comparison-setup'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>Compare</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('api-inspect')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'api-inspect'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>API</span>
            </button>
          </nav>

          {/* Action Tools & User Bar */}
          <div className="flex items-center gap-2">
            {/* Real-time Sync Status Indicator */}
            <SyncStatusIndicator isSyncing={isSyncing} />

            {/* Logo Suite Trigger */}
            <button
              type="button"
              onClick={onOpenLogos}
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
              title="Qeloma Logo Suite & SVGs"
            >
              <Sparkles className="w-3.5 h-3.5 text-orange-400" />
              <span className="hidden sm:inline">Logos</span>
            </button>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-300" />}
            </button>

            {/* User Sign In / Account Session Button */}
            <button
              type="button"
              onClick={onOpenAuth}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currentUser
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-600/30'
                  : 'bg-orange-600 hover:bg-orange-700 text-white shadow-xs'
              }`}
            >
              {currentUser ? (
                <>
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="max-w-[100px] truncate">{currentUser.fullName || 'Account'}</span>
                </>
              ) : (
                <>
                  <User className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="flex lg:hidden items-center justify-around py-2 border-t border-slate-800/80 text-xs font-semibold overflow-x-auto">
          <button
            onClick={() => onSelectTab('change-report')}
            className={`px-2 py-1 rounded ${activeTab === 'change-report' ? 'text-orange-400 font-bold' : 'text-slate-300'}`}
          >
            Report
          </button>
          <button
            onClick={() => onSelectTab('materiality-board')}
            className={`px-2 py-1 rounded ${activeTab === 'materiality-board' ? 'text-orange-400 font-bold' : 'text-slate-300'}`}
          >
            Board
          </button>
          <button
            onClick={() => onSelectTab('stream-timeline')}
            className={`px-2 py-1 rounded ${activeTab === 'stream-timeline' ? 'text-orange-400 font-bold' : 'text-slate-300'}`}
          >
            Streams
          </button>
          <button
            onClick={() => onSelectTab('comparison-setup')}
            className={`px-2 py-1 rounded ${activeTab === 'comparison-setup' ? 'text-orange-400 font-bold' : 'text-slate-300'}`}
          >
            Compare
          </button>
          <button
            onClick={() => onSelectTab('api-inspect')}
            className={`px-2 py-1 rounded ${activeTab === 'api-inspect' ? 'text-orange-400 font-bold' : 'text-slate-300'}`}
          >
            API
          </button>
        </div>
      </div>
    </header>
  );
};
