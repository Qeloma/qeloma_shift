import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

interface ActionChipProps {
  label: string;
  handled?: boolean;
  onClick?: () => void;
}

export const ActionChip: React.FC<ActionChipProps> = ({ label, handled, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all duration-150 cursor-pointer shadow-2xs border ${
        handled
          ? 'bg-stone-100 dark:bg-slate-800 text-stone-500 dark:text-slate-400 border-stone-200 dark:border-slate-700 line-through opacity-70'
          : 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/40 hover:border-amber-400 dark:hover:border-amber-700 active:scale-98'
      }`}
      title={handled ? 'Action completed' : 'Click to execute or acknowledge action'}
    >
      {handled ? (
        <CheckCircle2 className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500" />
      ) : (
        <ArrowRight className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
      )}
      <span>{label}</span>
    </button>
  );
};
