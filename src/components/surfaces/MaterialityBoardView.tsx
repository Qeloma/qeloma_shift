import React, { useState } from 'react';
import { MaterialChangeItem, MaterialityBand, ChangeReport } from '../../types/qeloma';
import { SeverityBadge } from '../SeverityBadge';
import { Search, CheckCircle2, ShieldAlert, ArrowRight } from 'lucide-react';
import { ImpactTrendChart } from '../ImpactTrendChart';

interface MaterialityBoardViewProps {
  changes: MaterialChangeItem[];
  reports?: ChangeReport[];
  onActionHandled: (changeId: string) => void;
  onMoveBand?: (changeId: string, targetBand: MaterialityBand | 'handled') => void;
}

export const MaterialityBoardView: React.FC<MaterialityBoardViewProps> = ({
  changes,
  reports = [],
  onActionHandled,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [localHandledIds, setLocalHandledIds] = useState<Set<string>>(new Set());

  const handleToggleHandled = (id: string) => {
    onActionHandled(id);
    const next = new Set(localHandledIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setLocalHandledIds(next);
  };

  const filteredChanges = changes.filter((c) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      c.unit.toLowerCase().includes(term) ||
      c.impact.toLowerCase().includes(term) ||
      c.delta.toLowerCase().includes(term)
    );
  });

  const highItems = filteredChanges.filter(
    (c) => (c.materiality.band === 'high' || c.materiality.band === 'undetermined') && c.status !== 'handled' && !localHandledIds.has(c.id)
  );

  const medItems = filteredChanges.filter(
    (c) => c.materiality.band === 'medium' && c.status !== 'handled' && !localHandledIds.has(c.id)
  );

  const lowItems = filteredChanges.filter(
    (c) => c.materiality.band === 'low' && c.status !== 'handled' && !localHandledIds.has(c.id)
  );

  const handledItems = filteredChanges.filter(
    (c) => c.status === 'handled' || localHandledIds.has(c.id)
  );

  const columns = [
    { id: 'high', title: '● HIGH MATERIALITY', badge: 'high' as MaterialityBand, items: highItems, color: 'border-red-500 bg-red-50/30' },
    { id: 'medium', title: '◐ MEDIUM MATERIALITY', badge: 'medium' as MaterialityBand, items: medItems, color: 'border-amber-500 bg-amber-50/30' },
    { id: 'low', title: '○ LOW / FORMATTING', badge: 'low' as MaterialityBand, items: lowItems, color: 'border-emerald-500 bg-emerald-50/30' },
    { id: 'handled', title: '✓ HANDLED & CLEARED', badge: 'low' as MaterialityBand, items: handledItems, color: 'border-stone-400 bg-stone-100/50' },
  ];

  return (
    <div className="space-y-6">
      {/* Search & Filter Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-stone-300 shadow-2xs">
        <div>
          <h2 className="text-base font-bold text-stone-900">Materiality Board</h2>
          <p className="text-xs text-stone-500">
            Kanban cockpit aggregating material changes across all reports. Triage and move to Handled.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-stone-400" />
          <input
            type="text"
            placeholder="Search changes or impact..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-stone-50 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 text-stone-900"
          />
        </div>
      </div>

      {/* D3 Impact Score Trend Chart */}
      <ImpactTrendChart reports={reports} changes={changes} />

      {/* Kanban Board Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
        {columns.map((col) => (
          <div
            key={col.id}
            className={`bg-white rounded-xl border-t-4 border-x border-b border-stone-300 ${col.color} p-4 shadow-2xs space-y-3 min-h-[450px]`}
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-2">
              <span className="font-bold text-xs uppercase tracking-wider text-stone-800">
                {col.title}
              </span>
              <span className="text-xs font-mono font-bold bg-stone-200 text-stone-700 px-2 py-0.5 rounded-full">
                {col.items.length}
              </span>
            </div>

            <div className="space-y-3">
              {col.items.length === 0 ? (
                <div className="text-center py-10 text-xs text-stone-400 italic">
                  No changes in this column
                </div>
              ) : (
                col.items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white p-3.5 rounded-lg border border-stone-200 shadow-2xs hover:shadow-md transition-all space-y-2 group"
                  >
                    <div className="flex items-center justify-between">
                      <SeverityBadge band={item.materiality.band} score={item.materiality.score} size="sm" />
                      <span className="text-[10px] font-mono text-stone-500 uppercase">
                        {item.type}
                      </span>
                    </div>

                    <h4 className="font-semibold text-xs text-stone-900 font-mono">
                      {item.unit}
                    </h4>

                    <p className="text-xs text-stone-700 leading-snug line-clamp-3">
                      {item.impact}
                    </p>

                    <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
                      <span className="text-[10px] text-stone-400 font-mono">
                        {item.alignment.aRef} → {item.alignment.bRef}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleHandled(item.id)}
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded border transition-colors cursor-pointer flex items-center gap-1 ${
                          col.id === 'handled'
                            ? 'bg-stone-100 text-stone-600 border-stone-300'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>{col.id === 'handled' ? 'Reopen' : 'Handled'}</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
