import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { homeForRole, mayEnterWorkspace, type AccountRole } from "@/lib/auth/roles";
import {safeAccountDestination} from "@/lib/auth/account-navigation";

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
  const authEntry = pathname === "/login" || pathname === "/register";
  const onboarding = pathname === "/onboarding";
  const application = pathname === "/author/apply";
  if (!needed && !authEntry && !onboarding && !application) return response;

  if (error || !claims?.sub) {
    if (authEntry) return response;
    const target = new URL("/login", request.url);
    target.searchParams.set("next", pathname);
    const redirect = NextResponse.redirect(target);
    response.cookies.getAll().forEach(cookie => redirect.cookies.set(cookie));
    return redirect;
  }

  if (needed && Object.prototype.hasOwnProperty.call(routes, pathname)) {
    response.headers.set("Cache-Control", "private, no-store");
    return response; // Exact workspace pages perform readAccount() and enforce their roles server-side.
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles").select("role,status,onboarding_choice").eq("id", claims.sub).single();
  if (profileError || !profile || profile.status !== "active") {
    const redirect = NextResponse.redirect(new URL("/account-unavailable", request.url));
    response.cookies.getAll().forEach(cookie => redirect.cookies.set(cookie));
    return redirect;
  }

  const role = profile.role as AccountRole;
  function go(path: string) {
    const redirect = NextResponse.redirect(new URL(path, request.url));
    response.cookies.getAll().forEach(cookie => redirect.cookies.set(cookie));
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }
  if (role === "reader" && !profile.onboarding_choice && !onboarding) return go("/onboarding");
  if (authEntry) return go(safeAccountDestination(request.nextUrl.searchParams.get("next"),role)??homeForRole(role));
  if (onboarding && (role !== "reader" || profile.onboarding_choice)) return go(homeForRole(role));
  if (application && role !== "reader") return go(homeForRole(role));
  if (needed && !mayEnterWorkspace(role, needed)) {
    const redirect = NextResponse.redirect(new URL(homeForRole(profile.role as AccountRole), request.url));
    response.cookies.getAll().forEach(cookie => redirect.cookies.set(cookie));
    return redirect;
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
