import React, { useState } from 'react';
import { ChangeReport, MaterialChangeItem, MaterialityBand } from '../../types/qeloma';
import { SummaryBand } from '../SummaryBand';
import { ChangeCard } from '../ChangeCard';
import { SAMPLE_PRESETS, PresetComparison } from '../../engine/data/samplePresets';
import { ChevronDown, ChevronRight, Filter, Play, RefreshCw, CheckCircle2, Link2, Check } from 'lucide-react';

interface ChangeReportViewProps {
  report: ChangeReport | null;
  loading: boolean;
  onRunPreset: (presetId: string) => void;
  onActionClick?: (actionLabel: string) => void;
  onActionHandled?: (changeId: string) => void;
}

export const ChangeReportView: React.FC<ChangeReportViewProps> = ({
  report,
  loading,
  onRunPreset,
  onActionClick,
  onActionHandled,
}) => {
  const [severityFilter, setSeverityFilter] = useState<'all' | MaterialityBand>('all');
  const [showCollapsedNoise, setShowCollapsedNoise] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = () => {
    if (!report) return;
    const url = `${window.location.origin}/app?report=${report.reportId}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <RefreshCw className="w-8 h-8 text-orange-600 animate-spin" />
        <p className="text-sm font-semibold text-stone-700 dark:text-slate-300">
          Running Qeloma Shift Change Intelligence Engine...
        </p>
        <p className="text-xs text-stone-500 dark:text-slate-400 font-mono">
          Semantically aligning units, scoring materiality, analyzing impact & actions
        </p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-stone-300 dark:border-slate-800 p-8 text-center space-y-4 max-w-2xl mx-auto my-12 shadow-sm">
        <h3 className="text-lg font-bold text-stone-900 dark:text-white">No Change Report Loaded</h3>
        <p className="text-sm text-stone-600 dark:text-slate-300">
          Select a predefined comparison preset below or run a new comparison to generate a ranked semantic Change-Report.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
          {SAMPLE_PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => onRunPreset(p.id)}
              className="p-3 rounded-lg border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800/60 hover:bg-orange-50 dark:hover:bg-orange-950/30 hover:border-orange-300 dark:hover:border-orange-800 text-left transition-all cursor-pointer group"
            >
              <span className="font-semibold text-xs text-stone-900 dark:text-white group-hover:text-orange-900 dark:group-hover:text-orange-400 block mb-1">
                {p.name}
              </span>
              <span className="text-[11px] text-stone-500 dark:text-slate-400 line-clamp-2 block">
                {p.description}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Separate material changes (high, medium, undetermined) from low/formatting noise
  const materialChanges = report.changes.filter(
    (c) => c.materiality.band === 'high' || c.materiality.band === 'medium' || c.materiality.band === 'undetermined'
  );
  const lowNoiseChanges = report.changes.filter((c) => c.materiality.band === 'low');

  const filteredMaterialChanges = materialChanges.filter((c) => {
    if (severityFilter === 'all') return true;
    return c.materiality.band === severityFilter;
  });

  return (
    <div className="space-y-6">
      {/* Top Presets Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-stone-300 dark:border-slate-800 shadow-2xs">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-stone-500 dark:text-slate-400 uppercase tracking-wider font-mono">
            Preset Demos:
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {SAMPLE_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => onRunPreset(p.id)}
                className="px-2.5 py-1 text-xs font-medium rounded-md border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 hover:bg-stone-100 dark:hover:bg-slate-700 hover:border-stone-300 dark:hover:border-slate-600 text-stone-800 dark:text-slate-200 transition-colors cursor-pointer flex items-center gap-1"
              >
                <Play className="w-3.5 h-3.5 text-orange-600 fill-orange-600" />
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500" />
            <span className="text-xs text-stone-500 dark:text-slate-400">Filter:</span>
            {(['all', 'high', 'medium', 'low'] as const).map((b) => (
              <button
                key={b}
                onClick={() => setSeverityFilter(b)}
                className={`px-2 py-0.5 text-xs rounded font-medium capitalize cursor-pointer transition-colors ${
                  severityFilter === b
                    ? 'bg-slate-900 dark:bg-slate-700 text-white font-semibold'
                    : 'bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-slate-300 hover:bg-stone-200 dark:hover:bg-slate-700'
                }`}
              >
                {b}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyLink}
            title="Copy a shareable link to this report"
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 hover:bg-stone-100 dark:hover:bg-slate-700 text-stone-700 dark:text-slate-300 transition-colors cursor-pointer"
          >
            {copiedLink ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Link2 className="w-3.5 h-3.5" />
            )}
            <span>{copiedLink ? 'Copied!' : 'Copy link'}</span>
          </button>
        </div>
      </div>

      {/* Summary Band */}
      <SummaryBand
        summary={report.summary}
        policyId={report.policy.id}
        policyVersion={report.policy.version}
        source={report.source}
        labelA={report.versions.a.label}
        labelB={report.versions.b.label}
      />

      {/* Material Changes Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-stone-900 dark:text-white flex items-center gap-2">
            <span>Ranked Material Changes</span>
            <span className="text-xs font-normal text-stone-500 dark:text-slate-400 bg-stone-200 dark:bg-slate-800 px-2 py-0.5 rounded-full font-mono">
              {filteredMaterialChanges.length} items
            </span>
          </h2>
          <span className="text-xs text-stone-500 dark:text-slate-400 italic">
            Ranked highest to lowest severity
          </span>
        </div>

        {filteredMaterialChanges.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-stone-300 dark:border-slate-800 p-6 text-center text-stone-500 dark:text-slate-400 text-sm">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto mb-2" />
            No material changes matching the selected filter.
          </div>
        ) : (
          filteredMaterialChanges.map((change) => (
            <ChangeCard
              key={change.id}
              change={change}
              onActionClick={onActionClick}
              onStatusToggle={() => onActionHandled?.(change.id)}
            />
          ))
        )}
      </div>

      {/* Low Materiality / Formatting Noise Collapsed Section */}
      {lowNoiseChanges.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-stone-300 dark:border-slate-800 overflow-hidden shadow-2xs">
          <button
            type="button"
            onClick={() => setShowCollapsedNoise(!showCollapsedNoise)}
            className="w-full flex items-center justify-between p-4 bg-stone-50 dark:bg-slate-800/60 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors text-left cursor-pointer border-b border-stone-200 dark:border-slate-800"
          >
            <div className="flex items-center gap-2">
              {showCollapsedNoise ? (
                <ChevronDown className="w-4 h-4 text-stone-600 dark:text-slate-400" />
              ) : (
                <ChevronRight className="w-4 h-4 text-stone-600 dark:text-slate-400" />
              )}
              <span className="font-semibold text-xs text-stone-800 dark:text-slate-200 uppercase tracking-wider">
                ▸ {lowNoiseChanges.length} Low / Formatting Changes (Collapsed by Default)
              </span>
            </div>
            <span className="text-xs text-stone-500 dark:text-slate-400">
              {showCollapsedNoise ? 'Click to hide noise' : 'Click to inspect low-severity diffs'}
            </span>
          </button>

          {showCollapsedNoise && (
            <div className="p-4 space-y-3 bg-stone-100/50 dark:bg-slate-800/30">
              {lowNoiseChanges.map((change) => (
                <ChangeCard
                  key={change.id}
                  change={change}
                  onActionClick={onActionClick}
                  onStatusToggle={() => onActionHandled?.(change.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
