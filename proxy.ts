import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env";

/**
 * Runs before every dashboard request (and before website pages while a draft
 * preview is open). It keeps the session cookie fresh and sends visitors without
 * a session to the sign-in page.
 *
 * This is the first check, not the only one: every dashboard page, action and API
 * route verifies the administrator again (lib/admin/auth.ts), and the database
 * enforces the same rule with Row Level Security.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const isLogin = pathname === "/admin/login";

  const toLogin = () => {
    const url = new URL("/admin/login", request.url);
    if (pathname !== "/admin") url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  };
  if (!isSupabaseConfigured) return isAdmin && !isLogin ? toLogin() : NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
      },
    },
  });
  // Checks the signature of the token, and renews an expired one.
  const { data } = await supabase.auth.getClaims();

  if (isAdmin && !isLogin && !data?.claims) return toLogin();
  if (isAdmin) response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    // Website pages, only while the draft preview cookie is present.
    { source: "/:lang(ar|en)/:path*", has: [{ type: "cookie", key: "__prerender_bypass" }] },
  ],
};
