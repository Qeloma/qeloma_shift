import React, { useState } from 'react';
import { CapabilityInfo } from '../../types/qeloma';
import { Terminal, Copy, Check, Code, ShieldCheck, Cpu } from 'lucide-react';

interface ApiInspectViewProps {
  capabilities: CapabilityInfo[];
}

export const ApiInspectView: React.FC<ApiInspectViewProps> = ({ capabilities }) => {
  const [copiedCurl, setCopiedCurl] = useState(false);

  const curlExample = `curl -X POST "${window.location.origin}/v1/changes" \\
  -H "Content-Type: application/json" \\
  -H "X-API-Key: sk_live_tenant_demo" \\
  -d '{
    "policyRef": { "id": "contract-review", "version": 3 },
    "a": { "content": "9.2 Liability Cap is $100k.", "label": "MSA v6" },
    "b": { "content": "9.2 Liability Cap is $300k.", "label": "MSA v7" }
  }'`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(curlExample);
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Overview */}
      <div className="bg-white p-6 rounded-xl border border-stone-300 shadow-sm space-y-3">
        <h2 className="text-xl font-bold text-stone-900">Developer API & Integration Specs</h2>
        <p className="text-sm text-stone-600">
          QelomaShift exposes a clean REST API under <code className="bg-stone-100 font-mono text-xs px-1.5 py-0.5 rounded border border-stone-200">/v1</code>.
          Integrate directly into your legal tech, compliance, GRC, or DevOps tools.
        </p>
      </div>

      {/* Curl Smoke Test */}
      <div className="bg-stone-900 text-stone-100 rounded-xl p-5 shadow-md space-y-3 border border-stone-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-orange-400" />
            <span className="font-bold text-xs uppercase tracking-wider font-mono text-stone-300">
              cURL Smoke Test Request
            </span>
          </div>

          <button
            type="button"
            onClick={copyToClipboard}
            className="px-2.5 py-1 bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-semibold rounded transition-colors cursor-pointer flex items-center gap-1.5 border border-stone-700"
          >
            {copiedCurl ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-stone-400" />
                <span>Copy cURL</span>
              </>
            )}
          </button>
        </div>

        <pre className="whitespace-pre-wrap break-words text-xs font-mono text-emerald-400 bg-stone-950 p-4 rounded-lg overflow-x-auto leading-relaxed border border-stone-800">
          {curlExample}
        </pre>
      </div>

      {/* Capability Plugins Registry List */}
      <div className="bg-white p-6 rounded-xl border border-stone-300 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-orange-600" />
          <span>Registered Engine Capabilities (Self-Describing Plugins)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {capabilities.map((cap) => (
            <div
              key={cap.id}
              className="p-4 rounded-xl border border-stone-200 bg-stone-50/60 space-y-2 hover:border-stone-300 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs font-mono text-slate-900 bg-stone-200 px-2 py-0.5 rounded">
                  {cap.id}
                </span>
                <span className="text-[10px] font-mono text-stone-500">
                  Gate: {Math.round(cap.confidenceGate * 100)}%
                </span>
              </div>
              <h4 className="font-semibold text-xs text-stone-900">{cap.name}</h4>
              <p className="text-xs text-stone-600 leading-relaxed">{cap.description}</p>
              <div className="pt-2 border-t border-stone-200/60 text-[11px] text-stone-500 italic">
                Fallback: {cap.fallback}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
