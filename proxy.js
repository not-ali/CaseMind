
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import {
  applyIframeCookieOptions,
  isHttpsRequest,
} from "@/utils/supabase/cookie-options";
import {
  decodeMockSession,
  isSupabaseConfigured,
  MOCK_SESSION_COOKIE,
} from "@/utils/supabase/mock-db";

export async function proxy(request) {
  let response = NextResponse.next({ request });
  let user = null;

  if (!isSupabaseConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "Supabase configuration is missing in production. Authentication cannot continue."
      );
    }

    user = decodeMockSession(request.cookies.get(MOCK_SESSION_COOKIE)?.value);
  } else {
    const isHttps =
      isHttpsRequest(request.headers) || request.nextUrl.protocol === "https:";

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => {
              request.cookies.set(name, value);
            });

            response = NextResponse.next({ request });

            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(
                name,
                value,
                applyIframeCookieOptions(options, isHttps)
              );
            });
          },
        },
      }
    );

    const {
      data: { user: supabaseUser },
    } = await supabase.auth.getUser();
    user = supabaseUser;
  }

  const pathname = request.nextUrl.pathname;

  const protectedRoute =
    pathname === "/cases" ||
    pathname.startsWith("/cases/") ||
    pathname === "/investigate" ||
    pathname.startsWith("/investigate/");

  if (!user && protectedRoute) {
    const signInUrl = new URL("/signin", request.url);
    signInUrl.searchParams.set("next", pathname + request.nextUrl.search);
    return NextResponse.redirect(signInUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
