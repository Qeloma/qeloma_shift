import React, { useState } from 'react';
import { MonitoredStream, StreamVersionNode, ChangeReport } from '../../types/qeloma';
import { SeverityBadge } from '../SeverityBadge';
import { Plus, History, GitCommit, ArrowRight, Upload, Play, RefreshCw, Radio } from 'lucide-react';

interface StreamTimelineViewProps {
  streams: MonitoredStream[];
  activeStream: MonitoredStream | null;
  versions: StreamVersionNode[];
  selectedReport: ChangeReport | null;
  onSelectStream: (streamId: string) => void;
  onCreateStream: (name: string, policyId: string, initialContent: string) => void;
  onAddVersion: (streamId: string, content: string, label: string) => void;
  onSelectNodeReport: (reportId: string) => void;
  addingVersion: boolean;
}

export const StreamTimelineView: React.FC<StreamTimelineViewProps> = ({
  streams,
  activeStream,
  versions,
  selectedReport,
  onSelectStream,
  onCreateStream,
  onAddVersion,
  onSelectNodeReport,
  addingVersion,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAddVersionModal, setShowAddVersionModal] = useState(false);

  // New stream state
  const [newStreamName, setNewStreamName] = useState('');
  const [newStreamPolicy, setNewStreamPolicy] = useState('contract-review');
  const [newStreamContent, setNewStreamContent] = useState('');

  // Add version state
  const [versionLabel, setVersionLabel] = useState('');
  const [versionContent, setVersionContent] = useState('');

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreamName || !newStreamContent) return;
    onCreateStream(newStreamName, newStreamPolicy, newStreamContent);
    setShowCreateModal(false);
    setNewStreamName('');
    setNewStreamContent('');
  };

  const handleAddVersionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStream || !versionContent) return;
    onAddVersion(activeStream.streamId, versionContent, versionLabel || `v${versions.length + 1}.0 Update`);
    setShowAddVersionModal(false);
    setVersionContent('');
    setVersionLabel('');
  };

  return (
    <div className="space-y-6">
      {/* Top Bar: Stream Picker & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-stone-300 dark:border-slate-800 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-slate-900 text-orange-400 rounded-lg flex items-center justify-center font-bold">
            <Radio className="w-5 h-5 animate-pulse text-orange-400" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-900 dark:text-white">Monitored Streams</h2>
            <p className="text-xs text-stone-500 dark:text-slate-400">
              Proactive drift monitoring for evolving documents over time.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {streams.map((s) => (
            <button
              key={s.streamId}
              onClick={() => onSelectStream(s.streamId)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                activeStream?.streamId === s.streamId
                  ? 'bg-slate-900 dark:bg-slate-700 text-white border-slate-900 dark:border-slate-700 shadow-xs'
                  : 'bg-stone-50 dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:bg-stone-100 dark:hover:bg-slate-700'
              }`}
            >
              {s.name}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold rounded-lg shadow-2xs transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Stream</span>
          </button>
        </div>
      </div>

      {activeStream ? (
        <div className="space-y-6">
          {/* Stream Header & Add Version CTA */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-stone-300 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-stone-900 dark:text-white">{activeStream.name}</h3>
                  <span className="text-xs font-mono bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-slate-300 px-2 py-0.5 rounded-md border border-stone-200 dark:border-slate-700">
                    policy: {activeStream.policyId}
                  </span>
                </div>
                <p className="text-xs text-stone-500 dark:text-slate-400 font-mono mt-0.5">
                  Stream ID: {activeStream.streamId} · Created: {new Date(activeStream.createdAt).toLocaleDateString()}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAddVersionModal(true)}
                disabled={addingVersion}
                className="px-4 py-2 bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 dark:hover:bg-slate-600 text-white text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
              >
                {addingVersion ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-orange-400" />
                ) : (
                  <Upload className="w-4 h-4 text-orange-400" />
                )}
                <span>+ Push New Version Bump</span>
              </button>
            </div>

            {/* Stream Timeline Visualization (UI Spec §3.3) */}
            <div className="pt-4 pb-2">
              <div className="text-xs font-semibold text-stone-700 dark:text-slate-300 uppercase tracking-wider mb-4 font-mono">
                Horizontal Stream Timeline (Click node to inspect Change-Report)
              </div>

              <div className="relative flex items-center overflow-x-auto py-6 px-4 bg-stone-50 dark:bg-slate-800/60 rounded-xl border border-stone-200 dark:border-slate-700 min-h-[140px]">
                {/* Connecting Line */}
                <div className="absolute left-8 right-8 top-1/2 h-1 bg-stone-300 dark:bg-slate-600 -translate-y-1/2 z-0" />

                <div className="relative z-10 flex items-center gap-12 sm:gap-16">
                  {versions.map((node, index) => {
                    const isSelected = selectedReport?.reportId === node.reportId;
                    let nodeBg = 'bg-stone-500 border-stone-600 text-white';
                    if (node.highestSeverity === 'high') nodeBg = 'bg-red-600 border-red-700 text-white';
                    else if (node.highestSeverity === 'medium') nodeBg = 'bg-amber-500 border-amber-600 text-white';
                    else if (node.highestSeverity === 'low') nodeBg = 'bg-emerald-600 border-emerald-700 text-white';

                    return (
                      <div key={node.versionId} className="flex flex-col items-center group relative">
                        {/* Version Node Button */}
                        <button
                          type="button"
                          onClick={() => node.reportId && onSelectNodeReport(node.reportId)}
                          className={`w-12 h-12 rounded-full border-4 flex items-center justify-center font-mono text-xs font-bold transition-transform cursor-pointer shadow-md ${nodeBg} ${
                            isSelected ? 'ring-4 ring-orange-400 scale-110' : 'hover:scale-110'
                          }`}
                          title={`Version ${node.versionNumber}: ${node.label}`}
                        >
                          v{node.versionNumber}
                        </button>

                        {/* Label beneath */}
                        <div className="text-center mt-2 space-y-0.5">
                          <span className="block text-xs font-semibold text-stone-900 dark:text-white whitespace-nowrap">
                            {node.label}
                          </span>
                          <span className="block text-[10px] text-stone-500 dark:text-slate-400 font-mono">
                            {new Date(node.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {node.highestSeverity && (
                            <div className="pt-1">
                              <SeverityBadge band={node.highestSeverity} size="sm" />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-stone-300 dark:border-slate-800 p-8 text-center text-stone-500 dark:text-slate-400">
          No monitored stream selected.
        </div>
      )}

      {/* Modal: Create Stream */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-stone-300 dark:border-slate-800 shadow-xl max-w-lg w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-stone-900 dark:text-white">Create Monitored Stream</h3>
            <form onSubmit={handleCreateSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 dark:text-slate-300 mb-1">Stream Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master Services Agreement Stream"
                  value={newStreamName}
                  onChange={(e) => setNewStreamName(e.target.value)}
                  className="w-full p-2 bg-stone-50 dark:bg-slate-800/70 border border-stone-300 dark:border-slate-700 rounded text-stone-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 dark:text-slate-300 mb-1">Change Policy</label>
                <select
                  value={newStreamPolicy}
                  onChange={(e) => setNewStreamPolicy(e.target.value)}
                  className="w-full p-2 bg-stone-50 dark:bg-slate-800/70 border border-stone-300 dark:border-slate-700 rounded text-stone-900 dark:text-white"
                >
                  <option value="contract-review">contract-review (MSA & Commercial)</option>
                  <option value="privacy-policy">privacy-policy (GDPR & Data Privacy)</option>
                  <option value="k8s-config">k8s-config (Infrastructure Drift)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 dark:text-slate-300 mb-1">Baseline Document Content (v1.0)</label>
                <textarea
                  rows={5}
                  required
                  placeholder="Paste initial baseline text..."
                  value={newStreamContent}
                  onChange={(e) => setNewStreamContent(e.target.value)}
                  className="w-full p-2 bg-stone-50 dark:bg-slate-800/70 border border-stone-300 dark:border-slate-700 rounded text-stone-900 dark:text-white font-mono text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 border border-stone-300 dark:border-slate-700 rounded text-stone-700 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-orange-600 text-white font-semibold rounded hover:bg-orange-700"
                >
                  Create Stream
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Push Version Bump */}
      {showAddVersionModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-stone-300 dark:border-slate-800 shadow-xl max-w-lg w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-stone-900 dark:text-white">Push New Version Bump to Stream</h3>
            <form onSubmit={handleAddVersionSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 dark:text-slate-300 mb-1">Version Label</label>
                <input
                  type="text"
                  placeholder="e.g. v2.0 Liability Cap & SLA Revision"
                  value={versionLabel}
                  onChange={(e) => setVersionLabel(e.target.value)}
                  className="w-full p-2 bg-stone-50 dark:bg-slate-800/70 border border-stone-300 dark:border-slate-700 rounded text-stone-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 dark:text-slate-300 mb-1">New Version Text Content</label>
                <textarea
                  rows={6}
                  required
                  placeholder="Paste updated document text..."
                  value={versionContent}
                  onChange={(e) => setVersionContent(e.target.value)}
                  className="w-full p-2 bg-stone-50 dark:bg-slate-800/70 border border-stone-300 dark:border-slate-700 rounded text-stone-900 dark:text-white font-mono text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddVersionModal(false)}
                  className="px-3 py-1.5 border border-stone-300 dark:border-slate-700 rounded text-stone-700 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-slate-900 dark:bg-slate-700 text-white font-semibold rounded hover:bg-slate-800 dark:hover:bg-slate-600"
                >
                  Run Change Intelligence & Push
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
