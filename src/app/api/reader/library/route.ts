import { NextResponse, type NextRequest } from "next/server";
import { requireViewer, requireSameOrigin, readJsonObject, badRequest } from "@/lib/auth/server-guard";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await requireViewer(["reader","author"]);
  if (result.error) return result.error;
  const { supabase, userId } = result.viewer;
  const { data, error } = await supabase.from("user_library")
    .select("series_id,added_at,series:series_id(id,slug,title,format,cover_url)")
    .eq("user_id",userId).order("added_at", { ascending:false }).limit(100);
  if (error) return NextResponse.json({ error: "Library unavailable" }, { status: 503 });
  return NextResponse.json({ items: data ?? [] }, { headers: { "Cache-Control":"private, no-store" } });
}
export async function POST(request: NextRequest) {
  const invalid = requireSameOrigin(request);
  if (invalid) return invalid;
  const result = await requireViewer(["reader","author"]);
  if (result.error) return result.error;
  const body = await readJsonObject(request);
  if (!body || typeof body.seriesId !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(body.seriesId)) return badRequest("Invalid series");
  const { error } = await result.viewer.supabase.from("user_library")
    .upsert({ user_id: result.viewer.userId, series_id: body.seriesId }, { onConflict:"user_id,series_id" });
  if (error) return badRequest("Unable to save title", 403);
  return NextResponse.json({ saved:true });
}
export async function DELETE(request: NextRequest) {
  const invalid = requireSameOrigin(request);
  if (invalid) return invalid;
  const result = await requireViewer(["reader","author"]);
  if (result.error) return result.error;
  const body = await readJsonObject(request);
  if (!body || typeof body.seriesId !== "string" ||
      !/^[0-9a-f-]{36}$/i.test(body.seriesId)) return badRequest("Invalid series");
  const { error } = await result.viewer.supabase.from("user_library").delete()
    .eq("user_id",result.viewer.userId).eq("series_id",body.seriesId);
  if (error) return badRequest("Unable to remove title", 503);
  return NextResponse.json({ saved:false });
}
