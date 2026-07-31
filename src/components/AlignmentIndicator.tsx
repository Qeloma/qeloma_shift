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
    <div className="inline-flex items-center gap-2 text-xs text-stone-600 bg-stone-100/80 px-2 py-1 rounded border border-stone-200">
      <div className="flex items-center gap-1 font-mono text-[11px]">
        <span>{alignment.aRef || 'N/A'}</span>
        <span className="text-stone-400">→</span>
        <span>{alignment.bRef || 'N/A'}</span>
      </div>

      <div className="h-3 w-px bg-stone-300" />

      <div
        className={`flex items-center gap-1 font-medium ${
          isLowConf ? 'text-amber-700' : 'text-stone-700'
        }`}
        title={`Alignment confidence score: ${confPercent}%`}
      >
        {isLowConf ? (
          <AlertTriangle className="w-3 h-3 text-amber-600" />
        ) : (
          <ShieldCheck className="w-3 h-3 text-emerald-600" />
        )}
        <span>{confPercent}% match</span>
      </div>

      {alignment.reorderDetected && (
        <span className="inline-flex items-center gap-0.5 text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-medium">
          <ArrowRightLeft className="w-2.5 h-2.5" /> Reordered
        </span>
      )}
    </div>
  );
};
