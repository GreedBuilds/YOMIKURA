import { NextResponse, type NextRequest } from "next/server";
import { requireViewer, requireSameOrigin, badRequest } from "@/lib/auth/server-guard";
export const dynamic = "force-dynamic";
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const denied = requireSameOrigin(request);
  if (denied) return denied;
  const r = await requireViewer(["author"]);
  if (r.error) return r.error;
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return badRequest("Invalid ID", 400);
  const { data, error } = await r.viewer.supabase.rpc("workflow_transition", {
    p_action: "submit_chapter", p_id: id, p_decision: null, p_note: null
  });
  if (error) return badRequest("Workflow transition failed", error.code === "42501" ? 403 : error.code === "22023" ? 422 : 409);
  if (!data) return badRequest("Item not found or no longer in the required state", 404);
  return NextResponse.json({ chapter: data });
}
