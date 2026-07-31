import React from 'react';
import { LayoutDashboard, GitCompare, Kanban, History, Terminal } from 'lucide-react';
import { SyncStatusIndicator } from './SyncStatusIndicator';

export type SurfaceTab =
  | 'change-report'
  | 'materiality-board' | 'stream-timeline'
  | 'comparison-setup'
  | 'api-inspect';

interface AppTabBarProps {
  activeTab: SurfaceTab;
  onSelectTab: (tab: SurfaceTab) => void;
  reportCount?: number;
  streamCount?: number;
  isSyncing?: boolean;
}

const TABS: { id: SurfaceTab; label: string; icon: typeof LayoutDashboard; mobileLabel: string }[] = [
  { id: 'change-report', label: 'Change-Report', mobileLabel: 'Report', icon: LayoutDashboard },
  { id: 'materiality-board', label: 'Board', mobileLabel: 'Board', icon: Kanban },
  { id: 'stream-timeline', label: 'Streams', mobileLabel: 'Streams', icon: History },
  { id: 'comparison-setup', label: 'Compare', mobileLabel: 'Compare', icon: GitCompare },
  { id: 'api-inspect', label: 'API', mobileLabel: 'API', icon: Terminal },
];

export const AppTabBar: React.FC<AppTabBarProps> = ({
  activeTab,
  onSelectTab,
  reportCount = 0,
  streamCount = 0,
  isSyncing = false,
}) => {
  return (
    <div className="bg-slate-900 dark:bg-slate-950 border-b border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="hidden lg:flex items-center justify-between py-2.5">
          <nav className="flex items-center gap-1 sm:gap-2">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === id
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
                {id === 'stream-timeline' && streamCount > 0 && (
                  <span className="bg-slate-800 text-slate-300 font-mono text-[10px] px-1.5 py-0.5 rounded-full border border-slate-700">
                    {streamCount}
                  </span>
                )}
                {id === 'change-report' && reportCount > 0 && (
                  <span className="bg-slate-800 text-slate-300 font-mono text-[10px] px-1.5 py-0.5 rounded-full border border-slate-700">
                    {reportCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
          <SyncStatusIndicator isSyncing={isSyncing} />
        </div>

        {/* Mobile tab row */}
        <div className="flex lg:hidden items-center justify-around py-2 text-xs font-semibold overflow-x-auto">
          {TABS.map(({ id, mobileLabel }) => (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`px-2 py-1 rounded cursor-pointer ${activeTab === id ? 'text-orange-400 font-bold' : 'text-slate-300'}`}
            >
              {mobileLabel}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
