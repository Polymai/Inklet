import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.8';

export const SUPABASE_URL = 'https://pfnlebwkbhblytpvaokd.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_O8CemBWuZAjQDC6gSkNq9Q_wAmDtHiv';
export const APP_SCHEMA = "app628_inklet";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },

      db: {
        schema: APP_SCHEMA,
      },});

export function getAppClient() {
  return supabase.schema(APP_SCHEMA);
}