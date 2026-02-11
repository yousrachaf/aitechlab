import { createClient } from "@supabase/supabase-js";
import { getAdminSupabaseEnv } from "@/lib/env";

export function createSupabaseAdminClient() {
  const env = getAdminSupabaseEnv();
  return createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}
