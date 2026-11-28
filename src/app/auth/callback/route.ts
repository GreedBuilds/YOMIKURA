import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const nextParam = url.searchParams.get("next");
  // Local absolute paths only. No open redirects to attacker-controlled origins.
  const next = nextParam?.startsWith("/") && !nextParam.startsWith("//") && !nextParam.includes("\\")
    ? nextParam : "/preview/reader";
  if (!code || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.redirect(new URL("/login?error=invalid-link", request.url));
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL("/login?error=invalid-link", request.url));
  return NextResponse.redirect(new URL(next, request.url));
}
