import React, { useState } from 'react';
import { MaterialChangeItem } from '../types/qeloma';
import { SeverityBadge, severityStyles } from './SeverityBadge';
import { AlignmentIndicator } from './AlignmentIndicator';
import { ActionChip } from './ActionChip';
import { DeltaViewer } from './DeltaViewer';
import { ChevronDown, ChevronUp, CheckCircle2, ShieldAlert } from 'lucide-react';

interface ChangeCardProps {
  change: MaterialChangeItem;
  onActionClick?: (actionLabel: string) => void;
  onStatusToggle?: () => void;
}

export const ChangeCard: React.FC<ChangeCardProps> = ({
  change,
  onActionClick,
  onStatusToggle,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isHandled = change.status === 'handled';
  const severity = severityStyles[change.materiality.band];

  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-xl border transition-all duration-200 shadow-xs hover:shadow-md ${
        isHandled
          ? 'border-stone-200 dark:border-slate-800 bg-stone-50/50 dark:bg-slate-800/40 opacity-80'
          : severity.cardBorder
      }`}
    >
      <div className="p-4 space-y-3">
        {/* Header Row: Severity + Unit Label + Alignment + Handled Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <SeverityBadge band={change.materiality.band} score={change.materiality.score} size="md" />

            <span className="font-semibold text-stone-900 dark:text-white text-sm font-mono bg-stone-100 dark:bg-slate-800 px-2 py-0.5 rounded-md border border-stone-200 dark:border-slate-700">
              {change.unit}
            </span>

            <span className="text-xs uppercase font-bold tracking-wider text-stone-500 dark:text-slate-400 font-mono">
              [{change.type}]
            </span>
          </div>

          <div className="flex items-center gap-2">
            <AlignmentIndicator alignment={change.alignment} />

            <button
              type="button"
              onClick={onStatusToggle}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                isHandled
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400'
                  : 'bg-stone-50 dark:bg-slate-800 border-stone-200 dark:border-slate-700 text-stone-400 dark:text-slate-500 hover:text-stone-700 dark:hover:text-slate-300'
              }`}
              title={isHandled ? 'Marked Handled' : 'Mark as Handled'}
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Lead Impact Line (Headline) */}
        <div className="flex items-start gap-2 pt-1">
          <ShieldAlert className={`w-4 h-4 mt-0.5 shrink-0 ${severity.icon}`} />
          <div className="space-y-1">
            <p className="text-stone-900 dark:text-white font-medium text-sm leading-snug">
              <span className="font-semibold text-stone-900 dark:text-white">Impact: </span>
              {change.impact}
            </p>
            {change.materiality.reasons && change.materiality.reasons.length > 0 && (
              <p className="text-xs text-stone-500 dark:text-slate-400 italic">
                Reason: {change.materiality.reasons.join(', ')}
              </p>
            )}
          </div>
        </div>

        {/* Action Chips & View Diff Expander */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-stone-500 dark:text-slate-400 uppercase tracking-wider mr-1">
              Next Actions:
            </span>
            {change.nextActions && change.nextActions.length > 0 ? (
              change.nextActions.map((act, i) => (
                <ActionChip
                  key={i}
                  label={act}
                  handled={isHandled}
                  onClick={() => onActionClick?.(act)}
                />
              ))
            ) : (
              <span className="text-xs text-stone-400 dark:text-slate-500">None required</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-stone-600 dark:text-slate-300 hover:text-stone-900 dark:hover:text-white bg-stone-100 dark:bg-slate-800 hover:bg-stone-200 dark:hover:bg-slate-700 px-2.5 py-1 rounded-md transition-colors cursor-pointer border border-stone-200 dark:border-slate-700"
          >
            <span>{isExpanded ? 'Hide diff' : 'View diff'}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Expander Body: Delta Viewer */}
        {isExpanded && (
          <DeltaViewer
            delta={change.delta}
            oldContent={change.oldContent}
            newContent={change.newContent}
          />
        )}
      </div>
    </div>
  );
};
