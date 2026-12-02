import {NextResponse} from "next/server";
import {requireViewer,badRequest} from "@/lib/auth/server-guard";
export const dynamic="force-dynamic";
export async function GET(){
 const r=await requireViewer(["author"]);if(r.error)return r.error;
 const {supabase:s,userId}=r.viewer;
 const [stories,chapters,ratings]=await Promise.all([
 s.from("series").select("id,slug,title,synopsis,format,genres,cover_url,status,updated_at").eq("author_id",userId).order("updated_at",{ascending:false}).limit(100),
 s.from("chapters").select("id,series_id,title,chapter_number,body,status,submission_note,published_at,updated_at,series!inner(title,author_id,format)").eq("series.author_id",userId).order("chapter_number").limit(200),
 s.from("ratings").select("id,series_id,user_id,stars,body,created_at,series!inner(title,author_id)").eq("series.author_id",userId).eq("visibility","published").order("created_at",{ascending:false}).limit(100)
 ]);
 if([stories,chapters,ratings].some(x=>x.error))return badRequest("Unable to load Author Studio",503);
 return NextResponse.json({stories:stories.data??[],chapters:chapters.data??[],ratings:ratings.data??[]},{headers:{"Cache-Control":"private, no-store"}});
}
