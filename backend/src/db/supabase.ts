import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL?.trim();
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

const isRealSupabaseUrl = (value?: string): boolean => {
  if (!value || /your-project|example\.com/i.test(value)) return false;
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && Boolean(parsed.hostname);
  } catch {
    return false;
  }
};

const isRealServiceRoleKey = (value?: string): boolean =>
  Boolean(value?.trim()) && !/your-secret|replace-with|example\.com/i.test(value!);

export const isSupabaseConfigured = isRealSupabaseUrl(url) && isRealServiceRoleKey(serviceRoleKey);

export const supabaseAdmin = isSupabaseConfigured
  ? createClient(url!, serviceRoleKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  : null;
