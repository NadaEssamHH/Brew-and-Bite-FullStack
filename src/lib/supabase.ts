import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const isRealSupabaseUrl = (value?: string): boolean => {
  if (!value || /your-project|example\.com/i.test(value)) return false;
  try {
    const url = new URL(value);
    return (url.protocol === 'https:' || url.protocol === 'http:') && Boolean(url.hostname);
  } catch {
    return false;
  }
};

const isRealPublishableKey = (value?: string): boolean =>
  Boolean(value?.trim()) && !/your-supabase|replace-with|example\.com/i.test(value!);

export const isSupabaseConfigured = isRealSupabaseUrl(supabaseUrl) && isRealPublishableKey(supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true },
    })
  : null;
