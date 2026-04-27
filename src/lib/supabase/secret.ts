import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import { getSupabaseEnv, getSupabaseSecretKey } from "@/lib/env";
import type { Database } from "@/lib/supabase/database.types";

export function createSecretKeyClient() {
  const { url } = getSupabaseEnv();

  return createSupabaseClient<Database>(url, getSupabaseSecretKey(), {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}