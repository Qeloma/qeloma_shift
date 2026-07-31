import React from 'react';
import { AlignmentDetail } from '../types/qeloma';
import { ShieldCheck, ArrowRightLeft, AlertTriangle } from 'lucide-react';

interface AlignmentIndicatorProps {
  alignment: AlignmentDetail;
}

export const AlignmentIndicator: React.FC<AlignmentIndicatorProps> = ({ alignment }) => {
  const confPercent = Math.round((alignment.conf || 0.95) * 100);
  const isLowConf = alignment.conf < 0.75;

  return (
    <div className="inline-flex items-center gap-2 text-xs text-stone-600 dark:text-slate-300 bg-stone-100/80 dark:bg-slate-800/70 px-2 py-1 rounded border border-stone-200 dark:border-slate-700">
      <div className="flex items-center gap-1 font-mono text-[11px]">
        <span>{alignment.aRef || 'N/A'}</span>
        <span className="text-stone-400 dark:text-slate-500">→</span>
        <span>{alignment.bRef || 'N/A'}</span>
      </div>

      <div className="h-3 w-px bg-stone-300 dark:bg-slate-600" />

      <div
        className={`flex items-center gap-1 font-medium ${
          isLowConf ? 'text-amber-700 dark:text-amber-400' : 'text-stone-700 dark:text-slate-300'
        }`}
        title={`Alignment confidence score: ${confPercent}%`}
      >
        {isLowConf ? (
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-500" />
        ) : (
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
        )}
        <span>{confPercent}% match</span>
      </div>

      {alignment.reorderDetected && (
        <span className="inline-flex items-center gap-0.5 text-[10px] bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded font-medium">
          <ArrowRightLeft className="w-3.5 h-3.5" /> Reordered
        </span>
      )}
    </div>
  );
};
