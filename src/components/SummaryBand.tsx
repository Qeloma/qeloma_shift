import React from 'react';
import { ChangeReportSummary, MaterialityBand } from '../types/qeloma';
import { SeverityBadge } from './SeverityBadge';
import { Cpu, AlertTriangle } from 'lucide-react';

interface SummaryBandProps {
  summary: ChangeReportSummary;
  policyId?: string;
  policyVersion?: number;
  source?: 'ai' | 'structural-fallback';
  labelA?: string;
  labelB?: string;
}

export const SummaryBand: React.FC<SummaryBandProps> = ({
  summary,
  policyId = 'contract-review',
  policyVersion = 3,
  source = 'ai',
  labelA = 'Version A',
  labelB = 'Version B',
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-stone-300 dark:border-slate-800 p-5 shadow-sm space-y-4">
      {/* Top Meta Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2 text-sm font-medium text-stone-800 dark:text-slate-200">
          <span className="font-semibold text-stone-900 dark:text-white bg-stone-100 dark:bg-slate-800 px-2.5 py-1 rounded-md border border-stone-200 dark:border-slate-700 font-mono text-xs">
            {labelA}
          </span>
          <span className="text-stone-400 dark:text-slate-500 font-bold">→</span>
          <span className="font-semibold text-stone-900 dark:text-white bg-stone-100 dark:bg-slate-800 px-2.5 py-1 rounded-md border border-stone-200 dark:border-slate-700 font-mono text-xs">
            {labelB}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-stone-500 dark:text-slate-400 font-mono bg-stone-50 dark:bg-slate-800/70 border border-stone-200 dark:border-slate-700 px-2 py-0.5 rounded-md">
            policy: {policyId} v{policyVersion}
          </span>

          {source === 'structural-fallback' ? (
            <span className="inline-flex items-center gap-1 text-xs bg-amber-100 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800 px-2 py-0.5 rounded-md font-medium">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              Structural Fallback Mode
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-md font-medium">
              <Cpu className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              AI Reasoning Engine
            </span>
          )}
        </div>
      </div>

      {/* Main KPI Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-stone-50 dark:bg-slate-800/50 p-3.5 rounded-lg border border-stone-200 dark:border-slate-700 items-center">
        <div className="flex items-center gap-3">
          <div className="bg-amber-500/10 dark:bg-amber-500/15 text-amber-900 dark:text-amber-300 font-bold text-2xl w-10 h-10 rounded-lg flex items-center justify-center border border-amber-500/20 dark:border-amber-500/30 font-mono">
            {summary.materialCount}
          </div>
          <div>
            <div className="text-xs font-semibold text-stone-700 dark:text-slate-300 uppercase tracking-wider">
              Material Changes
            </div>
            <div className="text-xs text-stone-500 dark:text-slate-400">
              Out of {summary.totalChanges} total diffs
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 border-t sm:border-t-0 sm:border-l border-stone-200 dark:border-slate-700 pt-2 sm:pt-0 sm:pl-4">
          <div>
            <div className="text-xs font-semibold text-stone-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              Highest Severity
            </div>
            <SeverityBadge band={summary.highestSeverity} size="md" />
          </div>
        </div>

        <div className="border-t sm:border-t-0 sm:border-l border-stone-200 dark:border-slate-700 pt-2 sm:pt-0 sm:pl-4">
          <div className="text-xs font-semibold text-stone-700 dark:text-slate-300 uppercase tracking-wider mb-1">
            Engine Digest
          </div>
          <p className="text-xs text-stone-800 dark:text-slate-200 font-medium leading-relaxed line-clamp-2">
            "{summary.digest}"
          </p>
        </div>
      </div>
    </div>
  );
};
