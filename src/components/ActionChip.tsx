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
          ? 'bg-stone-100 text-stone-500 border-stone-200 line-through opacity-70'
          : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100 hover:border-amber-400 active:scale-98'
      }`}
      title={handled ? 'Action completed' : 'Click to execute or acknowledge action'}
    >
      {handled ? (
        <CheckCircle2 className="w-3.5 h-3.5 text-stone-400" />
      ) : (
        <ArrowRight className="w-3.5 h-3.5 text-amber-700" />
      )}
      <span>{label}</span>
    </button>
  );
};
