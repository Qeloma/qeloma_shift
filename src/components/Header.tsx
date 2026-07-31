import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Home, Sparkles, BookOpen, LayoutDashboard, UserCheck, User } from 'lucide-react';
import { QelomaLogo } from './QelomaLogo';
import { useTheme } from '../lib/themeContext';
import { UserProfile } from '../lib/supabase';
import { ThemeSwitcher } from './ThemeSwitcher';
import { QelomaSuiteMenu } from './QelomaSuiteMenu';

interface HeaderProps {
  currentUser: UserProfile | null;
  onOpenAuth: () => void;
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
    isActive
      ? 'bg-orange-600 text-white shadow-xs'
      : 'text-slate-300 hover:text-white hover:bg-slate-800'
  }`;

export const Header: React.FC<HeaderProps> = ({ currentUser, onOpenAuth }) => {
  const { isDark } = useTheme();

  return (
    <header className="bg-slate-900 dark:bg-slate-950 text-white border-b border-slate-800 sticky top-0 z-50 shadow-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Wordmark — links home, no longer opens a modal */}
          <Link to="/" className="group flex items-center gap-2.5 shrink-0">
            <QelomaLogo size={38} animated dark={isDark} variant="Shift" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold text-lg tracking-tight text-white group-hover:text-orange-400 transition-colors">
                  Qeloma<span className="text-orange-400">Shift</span>
                </span>
                <span className="text-[10px] uppercase font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
                  v1.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden xl:block leading-tight">
                Semantic Change-Intelligence Engine
              </p>
            </div>
          </Link>

          {/* Site navigation */}
          <nav className="hidden lg:flex items-center gap-1 sm:gap-2">
            <NavLink to="/" end className={navLinkClass}>
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </NavLink>
            <NavLink to="/brand" className={navLinkClass}>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Brand</span>
            </NavLink>
            <NavLink to="/docs" className={navLinkClass}>
              <BookOpen className="w-3.5 h-3.5" />
              <span>Docs</span>
            </NavLink>
            <NavLink to="/app" className={navLinkClass}>
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Launch App</span>
            </NavLink>
          </nav>

          {/* Action tools & user bar */}
          <div className="flex items-center gap-2">
            <QelomaSuiteMenu currentId="shift" />
            <ThemeSwitcher />

            <button
              type="button"
              onClick={onOpenAuth}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currentUser
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-600/30'
                  : 'bg-orange-600 hover:bg-orange-700 text-white shadow-xs'
              }`}
            >
              {currentUser ? (
                <>
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="max-w-[100px] truncate">{currentUser.fullName || 'Account'}</span>
                </>
              ) : (
                <>
                  <User className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile site nav */}
        <div className="flex lg:hidden items-center justify-around py-2 border-t border-slate-800/80 text-xs font-semibold overflow-x-auto">
          <NavLink to="/" end className={({ isActive }) => `px-2 py-1 rounded ${isActive ? 'text-orange-400 font-bold' : 'text-slate-300'}`}>
            Home
          </NavLink>
          <NavLink to="/brand" className={({ isActive }) => `px-2 py-1 rounded ${isActive ? 'text-orange-400 font-bold' : 'text-slate-300'}`}>
            Brand
          </NavLink>
          <NavLink to="/docs" className={({ isActive }) => `px-2 py-1 rounded ${isActive ? 'text-orange-400 font-bold' : 'text-slate-300'}`}>
            Docs
          </NavLink>
          <NavLink to="/app" className={({ isActive }) => `px-2 py-1 rounded ${isActive ? 'text-orange-400 font-bold' : 'text-slate-300'}`}>
            App
          </NavLink>
        </div>
      </div>
    </header>
  );
};
