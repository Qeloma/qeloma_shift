import React, { useState } from 'react';
import { SAMPLE_PRESETS, PresetComparison } from '../../engine/data/samplePresets';
import { Play, Sparkles, AlertTriangle, FileText, ArrowRight, RefreshCw } from 'lucide-react';

interface ComparisonSetupViewProps {
  onRunComparison: (params: {
    contentA: string;
    labelA: string;
    contentB: string;
    labelB: string;
    policyId: string;
    forceFallback: boolean;
  }) => void;
  loading: boolean;
}

export const ComparisonSetupView: React.FC<ComparisonSetupViewProps> = ({
  onRunComparison,
  loading,
}) => {
  const defaultPreset = SAMPLE_PRESETS[0];

  const [labelA, setLabelA] = useState(defaultPreset.labelA);
  const [contentA, setContentA] = useState(defaultPreset.contentA);
  const [labelB, setLabelB] = useState(defaultPreset.labelB);
  const [contentB, setContentB] = useState(defaultPreset.contentB);
  const [policyId, setPolicyId] = useState(defaultPreset.policyId);
  const [forceFallback, setForceFallback] = useState(false);

  const handleSelectPreset = (preset: PresetComparison) => {
    setLabelA(preset.labelA);
    setContentA(preset.contentA);
    setLabelB(preset.labelB);
    setContentB(preset.contentB);
    setPolicyId(preset.policyId);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRunComparison({
      contentA,
      labelA,
      contentB,
      labelB,
      policyId,
      forceFallback,
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Intro Header */}
      <div className="bg-white p-6 rounded-xl border border-stone-300 shadow-sm space-y-3">
        <h2 className="text-xl font-bold text-stone-900">Run Semantic Change Intelligence</h2>
        <p className="text-sm text-stone-600 leading-relaxed">
          Provide two versions of any document, contract, policy, or infrastructure config. QelomaShift semantically aligns corresponding units, scores materiality against the selected policy, explains real-world impact, and recommends follow-up actions.
        </p>

        {/* Quick Presets bar */}
        <div className="pt-2">
          <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider font-mono block mb-2">
            Quick Sample Presets:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {SAMPLE_PRESETS.map((p) => (
              <button
                type="button"
                key={p.id}
                onClick={() => handleSelectPreset(p)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 bg-stone-50 hover:bg-orange-50 hover:border-orange-300 text-stone-800 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5 text-orange-600" />
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Input Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Policy & Options Bar */}
        <div className="bg-stone-900 text-white p-4 rounded-xl shadow-md flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 font-mono">
              Change Policy:
            </span>
            <select
              value={policyId}
              onChange={(e) => setPolicyId(e.target.value)}
              className="bg-stone-800 text-white text-xs font-medium px-3 py-1.5 rounded-lg border border-stone-700 focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="contract-review">contract-review (MSA & Commercial Liability)</option>
              <option value="privacy-policy">privacy-policy (GDPR & Data Privacy)</option>
              <option value="k8s-config">k8s-config (Infrastructure Drift)</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-xs font-medium text-stone-300 cursor-pointer">
              <input
                type="checkbox"
                checked={forceFallback}
                onChange={(e) => setForceFallback(e.target.checked)}
                className="rounded border-stone-700 text-orange-600 focus:ring-orange-500"
              />
              <span className="flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                Force Structural Diff Fallback (Offline Mode)
              </span>
            </label>
          </div>
        </div>

        {/* Two Drop Zones (Version A & Version B) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Version A Drop Zone */}
          <div className="bg-white p-5 rounded-xl border border-stone-300 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs uppercase tracking-wider text-stone-700 font-mono">
                Version A (Prior Version)
              </span>
              <input
                type="text"
                value={labelA}
                onChange={(e) => setLabelA(e.target.value)}
                placeholder="Label (e.g. MSA v6)"
                className="text-xs px-2 py-1 bg-stone-50 border border-stone-200 rounded font-mono text-stone-800"
              />
            </div>

            <textarea
              rows={14}
              required
              value={contentA}
              onChange={(e) => setContentA(e.target.value)}
              placeholder="Paste prior document text here..."
              className="w-full p-3 bg-stone-50 border border-stone-200 rounded-lg text-xs font-mono text-stone-900 focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all leading-relaxed"
            />
          </div>

          {/* Version B Drop Zone */}
          <div className="bg-white p-5 rounded-xl border border-stone-300 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs uppercase tracking-wider text-orange-900 font-mono">
                Version B (Current Version)
              </span>
              <input
                type="text"
                value={labelB}
                onChange={(e) => setLabelB(e.target.value)}
                placeholder="Label (e.g. MSA v7)"
                className="text-xs px-2 py-1 bg-stone-50 border border-stone-200 rounded font-mono text-stone-800"
              />
            </div>

            <textarea
              rows={14}
              required
              value={contentB}
              onChange={(e) => setContentB(e.target.value)}
              placeholder="Paste current document text here..."
              className="w-full p-3 bg-stone-50 border border-stone-200 rounded-lg text-xs font-mono text-stone-900 focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all leading-relaxed"
            />
          </div>
        </div>

        {/* Submit Run Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50 active:scale-98"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                <span>Running Semantic Engine...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>Run QelomaShift Change Intelligence Engine</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
