import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { homeForRole, type AccountRole } from "@/lib/auth/roles";
import {safeAccountDestination,LOGIN_DESTINATION_COOKIE} from "@/lib/auth/account-navigation";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const go = (path: string) => {const response=NextResponse.redirect(new URL(path, request.url), { headers: { "Cache-Control": "private, no-store" } });response.cookies.set(LOGIN_DESTINATION_COOKIE,"",{path:"/auth/callback",maxAge:0,sameSite:"lax",secure:url.protocol==="https:"});return response;};
  if (!code || !process.env.NEXT_PUBLIC_SUPABASE_URL) return go("/login?error=invalid-link");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return go("/login?error=invalid-link");
  if (url.searchParams.get("next") === "/reset-password") return go("/reset-password");
  const { data: profile, error: profileError } = await supabase.from("profiles").select("role,status,onboarding_choice").eq("id",data.user.id).single();
  if (profileError || !profile || profile.status !== "active") return go("/account-unavailable");
  if (profile.role === "reader" && !profile.onboarding_choice) return go("/onboarding");
  const next=request.cookies.get(LOGIN_DESTINATION_COOKIE)?.value;
  return go(safeAccountDestination(next,profile.role as AccountRole)??homeForRole(profile.role as AccountRole));
}
