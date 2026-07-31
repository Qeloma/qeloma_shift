import { createClient, SupabaseClient, User, Session } from '@supabase/supabase-js';

const STORAGE_URL_KEY = 'qs_supabase_url';
const STORAGE_KEY_KEY = 'qs_supabase_anon_key';

export function getSupabaseConfig() {
  const envUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
  const envKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

  const storedUrl = localStorage.getItem(STORAGE_URL_KEY) || envUrl;
  const storedKey = localStorage.getItem(STORAGE_KEY_KEY) || envKey;

  const isConfigured = Boolean(
    storedUrl &&
      storedKey &&
      storedUrl !== 'https://your-project-id.supabase.co' &&
      !storedUrl.includes('your-project-id')
  );

  return {
    url: storedUrl,
    key: storedKey,
    isConfigured,
  };
}

export function saveSupabaseConfig(url: string, key: string) {
  localStorage.setItem(STORAGE_URL_KEY, url.trim());
  localStorage.setItem(STORAGE_KEY_KEY, key.trim());
  initSupabaseClient();
}

export function clearSupabaseConfig() {
  localStorage.removeItem(STORAGE_URL_KEY);
  localStorage.removeItem(STORAGE_KEY_KEY);
  initSupabaseClient();
}

let supabaseInstance: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!supabaseInstance) {
    initSupabaseClient();
  }
  return supabaseInstance;
}

function initSupabaseClient(): SupabaseClient | null {
  const { url, key, isConfigured } = getSupabaseConfig();
  if (isConfigured && url && key) {
    try {
      supabaseInstance = createClient(url, key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      });
      return supabaseInstance;
    } catch (e) {
      console.warn('Failed to initialize Supabase client:', e);
      supabaseInstance = null;
      return null;
    }
  }
  supabaseInstance = null;
  return null;
}

// Local mock session for seamless zero-cost demo experience
const DEMO_USER_KEY = 'qs_demo_user_session';

export interface UserProfile {
  id: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
  provider: 'supabase' | 'guest' | 'local';
}

export function getLocalDemoUser(): UserProfile | null {
  const data = localStorage.getItem(DEMO_USER_KEY);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function setLocalDemoUser(user: UserProfile | null) {
  if (!user) {
    localStorage.removeItem(DEMO_USER_KEY);
  } else {
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user));
  }
}
