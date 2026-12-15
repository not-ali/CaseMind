
import "server-only";
import { createClient } from "@supabase/supabase-js";
import {
  createMockAdminClient,
  isSupabaseAdminConfigured,
} from "@/utils/supabase/mock-db";

export function createAdminClient() {
  if (!isSupabaseAdminConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Supabase admin configuration is missing in production. Check NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, and SUPABASE_SECRET_KEY."
      );
    }

    return createMockAdminClient();
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  return createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}
