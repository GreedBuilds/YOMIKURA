import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    "/preview/reader/:path*",
    "/preview/creator/:path*",
    "/preview/admin/:path*",
    "/api/auth/:path*",
    "/api/author/:path*",
    "/auth/:path*",
    "/account-unavailable", "/account",
    "/login", "/register", "/onboarding", "/author/apply",
    "/", "/explore/:path*", "/library/:path*", "/latest/:path*", "/genres/:path*",
  ],
};
