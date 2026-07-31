import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, ChevronDown, ExternalLink, Check } from 'lucide-react';
import { QELOMA_SUITE } from '../lib/qelomaSuite';

interface QelomaSuiteMenuProps {
  currentId: 'shift' | 'lens' | 'verdict' | 'cover-studio';
}

export const QelomaSuiteMenu: React.FC<QelomaSuiteMenuProps> = ({ currentId }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
      >
        <Layers className="w-3.5 h-3.5 text-orange-400" />
        <span className="hidden sm:inline">Qeloma Suite</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-72 rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-1 duration-150"
        >
          <div className="px-3 py-2 text-[10px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-500 border-b border-stone-100 dark:border-slate-800">
            The Qeloma Suite
          </div>
          {QELOMA_SUITE.map((product) => {
            const isCurrent = product.id === currentId;
            const isExternal = product.url.startsWith('http');
            const content = (
              <>
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: product.accent }}
                />
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-1.5">
                    <span className="text-sm font-serif font-bold text-slate-900 dark:text-white truncate">
                      {product.name}
                      <span style={{ color: product.accent }}>{product.variant}</span>
                    </span>
                    {isCurrent && <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {product.tagline}
                  </span>
                </span>
                {isExternal && <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
              </>
            );

            const className = `flex items-center gap-2.5 px-3 py-2.5 hover:bg-stone-50 dark:hover:bg-slate-800/70 transition-colors ${
              isCurrent ? 'bg-orange-50/60 dark:bg-orange-950/20' : ''
            }`;

            return isExternal ? (
              <a
                key={product.id}
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                className={className}
                onClick={() => setOpen(false)}
              >
                {content}
              </a>
            ) : (
              <Link
                key={product.id}
                to={product.url}
                role="menuitem"
                className={className}
                onClick={() => setOpen(false)}
              >
                {content}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
