import { NextResponse, type NextRequest } from "next/server";
import { requireViewer, requireSameOrigin, readJsonObject, badRequest } from "@/lib/auth/server-guard";
export const dynamic = "force-dynamic";
export async function GET() {
  const result = await requireViewer(["reader","author"]);
  if (result.error) return result.error;
  const { data, error } = await result.viewer.supabase.from("reading_progress")
    .select("chapter_id,page_number,progress_percent,started_at,updated_at")
    .eq("user_id",result.viewer.userId).order("updated_at",{ascending:false}).limit(100);
  if (error) return badRequest("Reading history unavailable",503);
  return NextResponse.json({ items:data ?? [] },{headers:{"Cache-Control":"private, no-store"}});
}
export async function PUT(request: NextRequest) {
  const invalid = requireSameOrigin(request);
  if (invalid) return invalid;
  const result = await requireViewer(["reader","author"]);
  if (result.error) return result.error;
  const body = await readJsonObject(request);
  const chapterId=body?.chapterId, page=body?.pageNumber, percent=body?.progressPercent;
  if (typeof chapterId!=="string" || !/^[0-9a-f-]{36}$/i.test(chapterId)
    || !Number.isInteger(page) || Number(page)<1 || Number(page)>100000
    || !Number.isInteger(percent) || Number(percent)<0 || Number(percent)>100)
    return badRequest("Invalid reading progress");
  const { data: existing, error: readError } = await result.viewer.supabase
    .from("reading_progress").select("chapter_id")
    .eq("user_id",result.viewer.userId).eq("chapter_id",chapterId).maybeSingle();
  if (readError) return badRequest("Unable to read progress",503);
  const { error } = existing
    ? await result.viewer.supabase.from("reading_progress").update({
        page_number:page,progress_percent:percent,updated_at:new Date().toISOString()
      }).eq("user_id",result.viewer.userId).eq("chapter_id",chapterId)
    : await result.viewer.supabase.from("reading_progress").insert({
        user_id:result.viewer.userId,chapter_id:chapterId,
        page_number:page,progress_percent:percent
      });
  if (error) return badRequest("Unable to save reading progress",403);
  return NextResponse.json({ saved:true });
}
