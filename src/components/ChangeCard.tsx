import React, { useState } from 'react';
import { MaterialChangeItem } from '../types/qeloma';
import { SeverityBadge } from './SeverityBadge';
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

  return (
    <div
      className={`bg-white rounded-xl border transition-all duration-200 shadow-xs hover:shadow-md ${
        isHandled
          ? 'border-stone-200 bg-stone-50/50 opacity-80'
          : change.materiality.band === 'high'
          ? 'border-red-200 hover:border-red-300'
          : change.materiality.band === 'medium'
          ? 'border-amber-200 hover:border-amber-300'
          : 'border-stone-200'
      }`}
    >
      <div className="p-4 space-y-3">
        {/* Header Row: Severity + Unit Label + Alignment + Handled Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <SeverityBadge band={change.materiality.band} score={change.materiality.score} size="md" />

            <span className="font-semibold text-stone-900 text-sm font-mono bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
              {change.unit}
            </span>

            <span className="text-xs uppercase font-bold tracking-wider text-stone-500 font-mono">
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
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-stone-50 border-stone-200 text-stone-400 hover:text-stone-700'
              }`}
              title={isHandled ? 'Marked Handled' : 'Mark as Handled'}
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Lead Impact Line (Headline) */}
        <div className="flex items-start gap-2 pt-1">
          <ShieldAlert
            className={`w-4 h-4 mt-0.5 shrink-0 ${
              change.materiality.band === 'high'
                ? 'text-red-600'
                : change.materiality.band === 'medium'
                ? 'text-amber-600'
                : 'text-emerald-600'
            }`}
          />
          <div className="space-y-1">
            <p className="text-stone-900 font-medium text-sm leading-snug">
              <span className="font-semibold text-stone-900">Impact: </span>
              {change.impact}
            </p>
            {change.materiality.reasons && change.materiality.reasons.length > 0 && (
              <p className="text-xs text-stone-500 italic">
                Reason: {change.materiality.reasons.join(', ')}
              </p>
            )}
          </div>
        </div>

        {/* Action Chips & View Diff Expander */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider mr-1">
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
              <span className="text-xs text-stone-400">None required</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 px-2.5 py-1 rounded transition-colors cursor-pointer border border-stone-200"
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
