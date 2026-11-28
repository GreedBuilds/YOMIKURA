import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { homeForRole, mayEnterWorkspace, type AccountRole } from "@/lib/auth/roles";

const routes = {
  "/preview/admin": "admin",
  "/preview/creator": "author",
  "/preview/reader": "reader",
} as const;

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const needed = Object.entries(routes).find(([path]) => pathname === path || pathname.startsWith(path + "/"))?.[1] as AccountRole | undefined;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // Fail closed if the deployment was not configured.
  if (!url || !key) {
    if (needed) return NextResponse.redirect(new URL("/login?error=unavailable", request.url));
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() { return request.cookies.getAll(); },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([name, value]) => response.headers.set(name, value));
      },
    },
  });

  // Verified server-side JWT; never authorize using localStorage or user_metadata.
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!needed) return response;

  if (error || !claims?.sub) {
    const target = new URL("/login", request.url);
    target.searchParams.set("next", pathname);
    const redirect = NextResponse.redirect(target);
    response.cookies.getAll().forEach(cookie => redirect.cookies.set(cookie));
    return redirect;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles").select("role,status").eq("id", claims.sub).single();
  if (profileError || !profile || profile.status !== "active") {
    const redirect = NextResponse.redirect(new URL("/account-unavailable", request.url));
    response.cookies.getAll().forEach(cookie => redirect.cookies.set(cookie));
    return redirect;
  }

  if (!mayEnterWorkspace(profile.role as AccountRole, needed)) {
    const redirect = NextResponse.redirect(new URL(homeForRole(profile.role as AccountRole), request.url));
    response.cookies.getAll().forEach(cookie => redirect.cookies.set(cookie));
    return redirect;
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
