import React from 'react';

interface DeltaViewerProps {
  oldContent?: string;
  newContent?: string;
  delta?: string;
}

export const DeltaViewer: React.FC<DeltaViewerProps> = ({ oldContent, newContent, delta }) => {
  return (
    <div className="mt-3 bg-stone-900 text-stone-100 rounded-lg p-3 text-xs font-mono overflow-x-auto shadow-inner border border-stone-800">
      {delta && (
        <div className="text-amber-300 border-b border-stone-800 pb-2 mb-2 font-sans font-medium">
          <span className="text-stone-400 font-mono text-[10px] uppercase tracking-wider block mb-0.5">Semantic Delta</span>
          {delta}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        {oldContent !== undefined && (
          <div className="bg-red-950/40 border border-red-900/40 rounded p-2.5">
            <div className="text-red-400 text-[10px] uppercase tracking-wider font-semibold mb-1 flex items-center justify-between">
              <span>Prior Version (A)</span>
              <span className="text-red-400/60">– Removed</span>
            </div>
            <pre className="whitespace-pre-wrap break-words text-red-200 leading-relaxed">
              {oldContent || '(empty unit)'}
            </pre>
          </div>
        )}

        {newContent !== undefined && (
          <div className="bg-emerald-950/40 border border-emerald-900/40 rounded p-2.5">
            <div className="text-emerald-400 text-[10px] uppercase tracking-wider font-semibold mb-1 flex items-center justify-between">
              <span>Current Version (B)</span>
              <span className="text-emerald-400/60">+ Added / Modified</span>
            </div>
            <pre className="whitespace-pre-wrap break-words text-emerald-200 leading-relaxed">
              {newContent || '(empty unit)'}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
