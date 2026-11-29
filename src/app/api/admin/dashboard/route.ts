import { NextResponse } from "next/server";
import { requireViewer, badRequest } from "@/lib/auth/server-guard";
export const dynamic = "force-dynamic";
export async function GET() {
  const r = await requireViewer(["admin"]);
  if (r.error) return r.error;
  const { data, error } = await r.viewer.supabase.rpc("admin_dashboard_snapshot");
  if (error || !data) return badRequest("Admin metrics unavailable", error?.code === "42501" ? 403 : 503);
  return NextResponse.json(data, { headers: { "Cache-Control": "private, no-store" } });
}
