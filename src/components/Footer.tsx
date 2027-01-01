import React from 'react';
import { Link } from 'react-router-dom';
import { QELOMA_SUITE } from '../lib/qelomaSuite';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5 font-mono">
          <span>© 2026 Qeloma Shift · Built by Qeloma · Powered by Gemini AI</span>
        </div>
        <nav className="flex items-center gap-4 font-semibold">
          <Link to="/brand" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
            Brand
          </Link>
          <Link to="/docs" className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
            Docs
          </Link>
          {QELOMA_SUITE.filter((p) => p.id !== 'shift').map((p) => (
            <a
              key={p.id}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
            >
              {p.variant}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
};
