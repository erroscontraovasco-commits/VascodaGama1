import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const DEFAULT_SUPABASE_URL = 'https://czjkkxsejmdmdlfhbvul.supabase.co';

const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const envAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
)?.trim();

export const SUPABASE_URL =
  envUrl && envUrl.startsWith('http') ? envUrl : DEFAULT_SUPABASE_URL;

const hasValidAnonKey =
  Boolean(envAnonKey) && envAnonKey !== 'SUA_PUBLISHABLE_KEY';

export const supabase: SupabaseClient | null = hasValidAnonKey
  ? createClient(SUPABASE_URL, envAnonKey!, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      db: {
        schema: 'public',
      },
      global: {
        headers: {
          'x-application-name': 'radar-cruzmaltino',
        },
      },
    })
  : null;

export const isSupabaseConfigured = (): boolean => supabase !== null;
