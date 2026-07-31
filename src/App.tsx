import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';

import MarketingPage from './pages/MarketingPage';
import BrandingPage from './pages/BrandingPage';
import DocsPage from './pages/DocsPage';
import AppPage from './pages/AppPage';

import { ThemeProvider } from './lib/themeContext';
import { getSupabase, getLocalDemoUser, UserProfile } from './lib/supabase';

function Shell() {
  const location = useLocation();
  const isAppRoute = location.pathname.startsWith('/app');

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => getLocalDemoUser());

  // Supabase auth listener — lives at the shell level so sign-in state
  // survives navigating between marketing, brand, docs, and app pages.
  useEffect(() => {
    const supabase = getSupabase();
    if (supabase) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session?.user) {
          const user = data.session.user;
          setCurrentUser({
            id: user.id,
            email: user.email || '',
            fullName: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
            provider: 'supabase',
          });
        }
      });

      const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          const user = session.user;
          setCurrentUser({
            id: user.id,
            email: user.email || '',
            fullName: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
            provider: 'supabase',
          });
        } else if (!getLocalDemoUser()) {
          setCurrentUser(null);
        }
      });

      return () => {
        authListener.subscription.unsubscribe();
      };
    }
  }, []);

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      <Header currentUser={currentUser} onOpenAuth={() => setIsAuthOpen(true)} />

      <Routes>
        <Route path="/" element={<MarketingPage />} />
        <Route path="/brand" element={<BrandingPage />} />
        <Route path="/docs" element={<DocsPage />} />
        <Route path="/app" element={<AppPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {!isAppRoute && <Footer />}

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={currentUser}
        onUserChanged={setCurrentUser}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </ThemeProvider>
  );
}
