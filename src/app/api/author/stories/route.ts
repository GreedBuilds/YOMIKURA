import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { requireViewer, requireSameOrigin, readJsonObject, badRequest } from "@/lib/auth/server-guard";
export const dynamic = "force-dynamic";

export async function GET() {
  const r = await requireViewer(["author"]);
  if (r.error) return r.error;
  const { data, error } = await r.viewer.supabase.from("series")
    .select("id,slug,title,synopsis,format,genres,cover_url,status,created_at,updated_at")
    .eq("author_id",r.viewer.userId).order("updated_at",{ascending:false}).limit(100);
  if (error) return badRequest("Unable to load your stories",503);
  return NextResponse.json({ items:data ?? [] },{headers:{"Cache-Control":"private, no-store"}});
}
export async function POST(request: NextRequest) {
  const denied=requireSameOrigin(request);
  if (denied) return denied;
  const r=await requireViewer(["author"]);
  if (r.error) return r.error;
  const v=await readJsonObject(request);
  const title=typeof v?.title==="string"?v.title.trim():"";
  const synopsis=typeof v?.synopsis==="string"?v.synopsis.trim():"";
  const format=v?.format;
  const genres=v?.genres;
  if (!title || title.length>180 || synopsis.length>12000 ||
     (format!=="manga" && format!=="light_novel") ||
     (genres!==undefined && (!Array.isArray(genres) || genres.length>10 ||
      genres.some(x=>typeof x!=="string" || x.length>35)))) {
    return badRequest("Invalid story fields");
  }
  const slugBase=title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-")
    .replace(/^-|-$/g,"").slice(0,90) || "story";
  const slug=slugBase+"-"+randomUUID().slice(0,8);
  const { data, error } = await r.viewer.supabase.from("series").insert({
    author_id:r.viewer.userId,title,synopsis,slug,format,genres:genres??[],language:"en"
  }).select("id,slug,title,status").single();
  if (error) return badRequest("Unable to create story. Please try again.",403);
  return NextResponse.json({story:data},{status:201});
}
