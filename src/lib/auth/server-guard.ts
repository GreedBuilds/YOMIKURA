import { NextResponse, type NextRequest } from "next/server";
import { createClient as createSupabaseClient } from "@/lib/supabase/server";
import type { AccountRole } from "@/lib/auth/roles";

type Supabase = Awaited<ReturnType<typeof createSupabaseClient>>;
export type AuthorizedViewer = {
  supabase: Supabase;
  userId: string;
  role: AccountRole;
};
export type ViewerResult = { viewer: AuthorizedViewer; error?: never } |
  { viewer?: never; error: NextResponse };

export async function requireViewer(
  allowedRoles?: readonly AccountRole[],
): Promise<ViewerResult> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return { error: NextResponse.json({ error: "Backend unavailable" }, { status: 503 }) };
  }
  const supabase = await createSupabaseClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: NextResponse.json({ error: "Authentication required" }, { status: 401 }) };
  }
  const { data: profile, error: profileError } = await supabase
    .from("profiles").select("role,status").eq("id", user.id).single();
  if (profileError || !profile || profile.status !== "active") {
    return { error: NextResponse.json({ error: "Account access denied" }, { status: 403 }) };
  }
  const role = profile.role as AccountRole;
  if (!["reader","author","admin"].includes(role) ||
      (allowedRoles && !allowedRoles.includes(role))) {
    return { error: NextResponse.json({ error: "Insufficient permissions" }, { status: 403 }) };
  }
  return { viewer: { supabase, userId: user.id, role } };
}

export function requireSameOrigin(request: NextRequest): NextResponse | null {
  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  return null;
}

export async function readJsonObject(request: NextRequest):
  Promise<Record<string, unknown> | null> {
  if (Number(request.headers.get("content-length") || 0) > 100_000) return null;
  try {
    const body: unknown = await request.json();
    return !!body && typeof body === "object" && !Array.isArray(body)
      ? body as Record<string, unknown> : null;
  } catch { return null; }
}

export function badRequest(message: string, status = 422) {
  return NextResponse.json({ error: message }, { status });
}
