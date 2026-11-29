import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { AccountRole } from "@/lib/auth/roles";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return NextResponse.json({ error: "Authentication unavailable" }, { status: 503 });
  }
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const { data: profile, error: profileError } = await supabase.from("profiles")
    .select("role,status,display_name,onboarding_choice").eq("id", user.id).single();
  if (profileError || !profile) return NextResponse.json({ error: "Account profile unavailable" }, { status: 403 });
  if (profile.status !== "active") return NextResponse.json({ error: "Account suspended" }, { status: 403 });
  return NextResponse.json({
    user: { id: user.id, email: user.email, name: profile.display_name || (typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name.slice(0,100) : null) },
    role: profile.role as AccountRole,
    onboardingChoice: profile.onboarding_choice,
  }, { headers: { "Cache-Control": "private, no-store" } });
}
