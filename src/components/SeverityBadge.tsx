import React from 'react';
import { MaterialityBand } from '../types/qeloma';

interface SeverityBadgeProps {
  band: MaterialityBand;
  score?: number;
  size?: 'sm' | 'md' | 'lg';
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ band, score, size = 'md' }) => {
  let glyph = '○';
  let label = 'LOW';
  let bgClass = 'bg-emerald-50 text-emerald-800 border-emerald-200';
  let dotColor = '#2E7D5B';

  if (band === 'high') {
    glyph = '●';
    label = 'HIGH';
    bgClass = 'bg-red-50 text-red-900 border-red-200';
    dotColor = '#B23B3B';
  } else if (band === 'medium') {
    glyph = '◐';
    label = 'MED';
    bgClass = 'bg-amber-50 text-amber-900 border-amber-200';
    dotColor = '#B08900';
  } else if (band === 'undetermined') {
    glyph = '?';
    label = 'UNDETERMINED';
    bgClass = 'bg-stone-100 text-stone-700 border-stone-300';
    dotColor = '#6B6B6B';
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-semibold',
    lg: 'text-sm px-3 py-1.5 gap-2 font-bold',
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded-md border ${bgClass} ${sizeClasses} tracking-wide shadow-xs`}
    >
      <span style={{ color: dotColor }} className="font-mono leading-none">
        {glyph}
      </span>
      <span>{label}</span>
      {typeof score === 'number' && band !== 'undetermined' && (
        <span className="opacity-70 font-mono text-[10px] ml-0.5">
          ({Math.round(score * 100)}%)
        </span>
      )}
    </span>
  );
};
