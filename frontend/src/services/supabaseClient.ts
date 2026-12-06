import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  __APP_SUPABASE_URL__,
  __APP_SUPABASE_PUBLISHABLE_KEY__,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);
