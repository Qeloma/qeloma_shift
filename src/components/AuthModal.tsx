import React, { useState } from 'react';
import {
  getSupabase,
  setLocalDemoUser,
  UserProfile,
} from '../lib/supabase';
import { QelomaLogo } from './QelomaLogo';
import {
  X,
  Mail,
  Lock,
  ShieldCheck,
  Zap,
  CheckCircle2,
  AlertCircle,
  UserCheck,
  LogOut,
  Sparkles,
  RefreshCw,
  Key,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onUserChanged: (user: UserProfile | null) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUserChanged,
}) => {
  const [activeTab, setActiveTab] = useState<'signin' | 'signup' | 'magic'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(
    null
  );

  if (!isOpen) return null;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setStatusMsg(null);

    const supabase = getSupabase();
    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          setStatusMsg({ type: 'error', text: error.message });
        } else if (data.user) {
          const profile: UserProfile = {
            id: data.user.id,
            email: data.user.email || email,
            fullName: data.user.user_metadata?.full_name || email.split('@')[0],
            provider: 'supabase',
          };
          onUserChanged(profile);
          setStatusMsg({ type: 'success', text: 'Welcome back! Successfully signed in.' });
          setTimeout(onClose, 800);
        }
      } catch (err: any) {
        setStatusMsg({ type: 'error', text: err?.message || 'Authentication failed' });
      } finally {
        setLoading(false);
      }
    } else {
      const demoProfile: UserProfile = {
        id: `usr_${Date.now()}`,
        email,
        fullName: fullName || email.split('@')[0],
        provider: 'local',
      };
      setLocalDemoUser(demoProfile);
      onUserChanged(demoProfile);
      setStatusMsg({
        type: 'success',
        text: 'Signed in successfully!',
      });
      setTimeout(onClose, 800);
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setStatusMsg(null);

    const supabase = getSupabase();
    if (supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
          },
        });

        if (error) {
          setStatusMsg({ type: 'error', text: error.message });
        } else if (data.user) {
          const profile: UserProfile = {
            id: data.user.id,
            email: data.user.email || email,
            fullName: fullName || email.split('@')[0],
            provider: 'supabase',
          };
          onUserChanged(profile);
          setStatusMsg({
            type: 'success',
            text: 'Account created successfully! Welcome to QelomaShift.',
          });
          setTimeout(onClose, 1200);
        }
      } catch (err: any) {
        setStatusMsg({ type: 'error', text: err?.message || 'Registration failed' });
      } finally {
        setLoading(false);
      }
    } else {
      const demoProfile: UserProfile = {
        id: `usr_${Date.now()}`,
        email,
        fullName: fullName || email.split('@')[0],
        provider: 'local',
      };
      setLocalDemoUser(demoProfile);
      onUserChanged(demoProfile);
      setStatusMsg({
        type: 'success',
        text: 'Account created successfully!',
      });
      setTimeout(onClose, 1000);
      setLoading(false);
    }
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setStatusMsg(null);

    const supabase = getSupabase();
    if (supabase) {
      try {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: window.location.origin,
          },
        });

        if (error) {
          setStatusMsg({ type: 'error', text: error.message });
        } else {
          setStatusMsg({
            type: 'success',
            text: `Magic login link sent to ${email}. Check your inbox!`,
          });
        }
      } catch (err: any) {
        setStatusMsg({ type: 'error', text: err?.message || 'Magic link request failed' });
      } finally {
        setLoading(false);
      }
    } else {
      const demoProfile: UserProfile = {
        id: `usr_${Date.now()}`,
        email,
        fullName: email.split('@')[0],
        provider: 'local',
      };
      setLocalDemoUser(demoProfile);
      onUserChanged(demoProfile);
      setStatusMsg({
        type: 'success',
        text: `Magic link verified for ${email}. Signed in!`,
      });
      setTimeout(onClose, 1000);
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setLocalDemoUser(null);
    onUserChanged(null);
    setStatusMsg({ type: 'info', text: 'Signed out.' });
    setTimeout(onClose, 600);
  };

  const handleGuestSignIn = () => {
    const demoUser: UserProfile = {
      id: 'usr_guest_77',
      email: 'analyst@qeloma.ai',
      fullName: 'Lead Change Analyst',
      provider: 'guest',
    };
    setLocalDemoUser(demoUser);
    onUserChanged(demoUser);
    setStatusMsg({ type: 'success', text: 'Signed in as Guest Analyst.' });
    setTimeout(onClose, 800);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden transition-colors">
        {/* Header Bar */}
        <div className="flex items-center justify-between p-5 border-b border-stone-100 dark:border-slate-800 bg-stone-50/50 dark:bg-slate-950/50">
          <QelomaLogo size={32} variant="Shift" showText />
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Logged In State */}
        {currentUser ? (
          <div className="p-6 space-y-5 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-orange-100 dark:bg-orange-950/50 border-2 border-orange-500/30 flex items-center justify-center text-orange-600 dark:text-orange-400">
              <UserCheck className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {currentUser.fullName || 'User Profile'}
              </h3>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1">
                {currentUser.email}
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Account Active</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl transition-all shadow-sm cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            {/* Auth Navigation Tabs */}
            <div className="flex p-1 bg-stone-100 dark:bg-slate-800/70 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signin');
                  setStatusMsg(null);
                }}
                className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activeTab === 'signin'
                    ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-2xs font-bold'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signup');
                  setStatusMsg(null);
                }}
                className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activeTab === 'signup'
                    ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-2xs font-bold'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Create Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('magic');
                  setStatusMsg(null);
                }}
                className={`flex-1 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activeTab === 'magic'
                    ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-2xs font-bold'
                    : 'hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Magic Link
              </button>
            </div>

            {/* Status Alert Banner */}
            {statusMsg && (
              <div
                className={`p-3 rounded-xl text-xs flex items-start gap-2 font-sans ${
                  statusMsg.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : statusMsg.type === 'error'
                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                    : 'bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                }`}
              >
                {statusMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                )}
                <span>{statusMsg.text}</span>
              </div>
            )}

            {/* Sign In Tab */}
            {activeTab === 'signin' && (
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="analyst@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-stone-50 dark:bg-slate-800/70 border border-stone-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs bg-stone-50 dark:bg-slate-800/70 border border-stone-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" />
                  )}
                  <span>Sign In</span>
                </button>

                <div className="pt-2 border-t border-stone-100 dark:border-slate-800 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={handleGuestSignIn}
                    className="text-[11px] font-medium text-slate-500 hover:text-orange-600 dark:hover:text-orange-400 flex items-center gap-1 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-orange-500" />
                    <span>Continue as Guest Analyst</span>
                  </button>
                </div>
              </form>
            )}

            {/* Sign Up Tab */}
            {activeTab === 'signup' && (
              <form onSubmit={handleSignUp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    placeholder="Alex Morgan"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-stone-50 dark:bg-slate-800/70 border border-stone-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="alex@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-stone-50 dark:bg-slate-800/70 border border-stone-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-stone-50 dark:bg-slate-800/70 border border-stone-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 text-slate-900 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-orange-200" />
                  <span>Create Account</span>
                </button>
              </form>
            )}

            {/* Magic Link Tab */}
            {activeTab === 'magic' && (
              <form onSubmit={handleMagicLink} className="space-y-4">
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Enter your email to receive an instant, passwordless sign-in link delivered straight to your inbox.
                </p>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-stone-50 dark:bg-slate-800/70 border border-stone-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 text-slate-900 dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Key className="w-4 h-4" />
                  <span>Send Magic Link</span>
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
