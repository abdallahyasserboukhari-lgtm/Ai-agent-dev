import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function isProtectedDashboardPath(pathname: string): boolean {
  return (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/student" ||
    pathname.startsWith("/student/") ||
    pathname === "/club" ||
    pathname.startsWith("/club/")
  );
}

function getSupabaseEnv(): { url: string; publishableKey: string } | null {
  const url = process.env.SUPABASE_URL?.trim();
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !publishableKey) return null;
  return { url, publishableKey };
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const env = getSupabaseEnv();
  if (!env) {
    // Env not configured. Do not block public routes; fail closed for protected dashboards.
    if (isProtectedDashboardPath(request.nextUrl.pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = "/sign-in";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  const supabase = createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  // Do not run code between createServerClient and getClaims().
  // getClaims() verifies the JWT signature and refreshes the session when needed.
  const { data } = await supabase.auth.getClaims();
  const hasVerifiedClaims = Boolean(data?.claims?.sub);

  if (!hasVerifiedClaims && isProtectedDashboardPath(request.nextUrl.pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // IMPORTANT: return the supabaseResponse object as-is to preserve refreshed cookies.
  if (isProtectedDashboardPath(request.nextUrl.pathname)) {
    supabaseResponse.headers.set("Cache-Control", "private, no-store, no-cache, must-revalidate");
  }
  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - common static assets
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map)$).*)",
  ],
};
