
import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import {
  applyIframeCookieOptions,
  isHttpsRequest,
} from "@/utils/supabase/cookie-options";
import {
  createMockServerClient,
  isSupabaseConfigured,
} from "@/utils/supabase/mock-db";

export async function createClient() {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const isHttps = isHttpsRequest(headerStore);

  if (!isSupabaseConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Supabase server configuration is missing in production."
      );
    }

    return createMockServerClient({ cookieStore, isHttps });
  }

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(
                name,
                value,
                applyIframeCookieOptions(options, isHttps)
              );
            });
          } catch {
            // Cookie updates may be handled by middleware.
          }
        },
      },
    }
  );
}
