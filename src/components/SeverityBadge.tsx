import React from 'react';
import { MaterialityBand } from '../types/qeloma';

interface SeverityBadgeProps {
  band: MaterialityBand;
  score?: number;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Single source of truth for severity → color mapping. Mirrors the CSS
 * custom properties defined in src/index.css (--qs-high / --qs-medium /
 * --qs-added / --qs-muted and their `.dark` overrides) so Tailwind classes
 * and any raw hex consumers (e.g. inline SVG/canvas in ImpactTrendChart)
 * stay in sync across light and dark mode.
 *
 * Reused by SeverityBadge (badge), ChangeCard (icon / cardBorder) and
 * MaterialityBoardView (columnAccent) instead of each re-deriving its own
 * ad-hoc severity color logic.
 */
export interface SeverityStyle {
  glyph: string;
  label: string;
  /** Full pill classes (bg/text/border) for the badge itself, incl. dark:. */
  badge: string;
  /** Icon/accent text color classes, incl. dark:. */
  icon: string;
  /** Subtle card border + hover accent classes, incl. dark:. */
  cardBorder: string;
  /** Kanban column top-border + wash background classes, incl. dark:. */
  columnAccent: string;
  /** Raw hex swatch for inline SVG/canvas rendering in light mode (matches --qs-* light value). */
  dot: string;
  /** Raw hex swatch for inline SVG/canvas rendering in dark mode (matches --qs-* .dark value). */
  dotDark: string;
}

export const severityStyles: Record<MaterialityBand, SeverityStyle> = {
  high: {
    glyph: '●',
    label: 'HIGH',
    badge: 'bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-300 border-red-200 dark:border-red-800',
    icon: 'text-red-600 dark:text-red-400',
    cardBorder: 'border-red-200 dark:border-red-900/60 hover:border-red-300 dark:hover:border-red-700',
    columnAccent: 'border-red-500 dark:border-red-700 bg-red-50/30 dark:bg-red-950/20',
    dot: '#B23B3B',
    dotDark: '#EF4444',
  },
  medium: {
    glyph: '◐',
    label: 'MED',
    badge: 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    icon: 'text-amber-600 dark:text-amber-400',
    cardBorder: 'border-amber-200 dark:border-amber-900/60 hover:border-amber-300 dark:hover:border-amber-700',
    columnAccent: 'border-amber-500 dark:border-amber-700 bg-amber-50/30 dark:bg-amber-950/20',
    dot: '#B08900',
    dotDark: '#F59E0B',
  },
  low: {
    glyph: '○',
    label: 'LOW',
    badge: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    icon: 'text-emerald-600 dark:text-emerald-400',
    cardBorder: 'border-stone-200 dark:border-slate-800',
    columnAccent: 'border-emerald-500 dark:border-emerald-700 bg-emerald-50/30 dark:bg-emerald-950/20',
    dot: '#2E7D5B',
    dotDark: '#10B981',
  },
  undetermined: {
    glyph: '?',
    label: 'UNDETERMINED',
    badge: 'bg-stone-100 dark:bg-slate-800 text-stone-700 dark:text-slate-300 border-stone-300 dark:border-slate-700',
    icon: 'text-stone-500 dark:text-slate-400',
    cardBorder: 'border-stone-200 dark:border-slate-800',
    columnAccent: 'border-stone-400 dark:border-slate-600 bg-stone-100/50 dark:bg-slate-800/30',
    dot: '#6B6B6B',
    dotDark: '#94A3B8',
  },
};

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ band, score, size = 'md' }) => {
  const style = severityStyles[band];

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-semibold',
    lg: 'text-sm px-3 py-1.5 gap-2 font-bold',
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded-md border ${style.badge} ${sizeClasses} tracking-wide shadow-xs`}
    >
      <span style={{ color: style.dot }} className="font-mono leading-none dark:hidden">
        {style.glyph}
      </span>
      <span style={{ color: style.dotDark }} className="font-mono leading-none hidden dark:inline">
        {style.glyph}
      </span>
      <span>{style.label}</span>
      {typeof score === 'number' && band !== 'undetermined' && (
        <span className="opacity-70 font-mono text-[10px] ml-0.5">
          ({Math.round(score * 100)}%)
        </span>
      )}
    </span>
  );
};
