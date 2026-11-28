import { NextResponse, type NextRequest } from "next/server";
import { requireViewer, requireSameOrigin, readJsonObject, badRequest } from "@/lib/auth/server-guard";
export const dynamic = "force-dynamic";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export async function GET(_request:NextRequest,context:{params:Promise<{id:string}>}) {
 const r=await requireViewer(["author"]);
 if(r.error)return r.error;
 const {id}=await context.params;
 if(!uuid.test(id))return badRequest("Invalid series",400);
 const {data:series}=await r.viewer.supabase.from("series").select("id")
   .eq("id",id).eq("author_id",r.viewer.userId).maybeSingle();
 if(!series)return badRequest("Story not found",404);
 const {data,error}=await r.viewer.supabase.from("chapters")
   .select("id,chapter_number,title,status,published_at,created_at,updated_at")
   .eq("series_id",id).order("chapter_number",{ascending:true}).limit(200);
 if(error)return badRequest("Unable to read chapters",503);
 return NextResponse.json({items:data??[]},{headers:{"Cache-Control":"private, no-store"}});
}
export async function POST(request:NextRequest,context:{params:Promise<{id:string}>}) {
 const denied=requireSameOrigin(request);
 if(denied)return denied;
 const r=await requireViewer(["author"]);
 if(r.error)return r.error;
 const {id}=await context.params;
 if(!uuid.test(id))return badRequest("Invalid series",400);
 const v=await readJsonObject(request);
 const title=typeof v?.title==="string"?v.title.trim():"";
 const body=typeof v?.body==="string"?v.body:"";
 const number=Number(v?.chapterNumber);
 if(!title||title.length>180||body.length>75000||!Number.isFinite(number)||
    number<=0||number>=10000000||Math.round(number*100)!==number*100)
    return badRequest("Invalid chapter data");
 const {data:series}=await r.viewer.supabase.from("series")
   .select("id").eq("id",id).eq("author_id",r.viewer.userId).maybeSingle();
 if(!series)return badRequest("Story not found",404);
 const {data,error}=await r.viewer.supabase.from("chapters").insert({
   series_id:id,chapter_number:number,title,body
 }).select("id,chapter_number,title,status").single();
 if(error)return badRequest(error.code==="23505"?"Chapter number already exists":"Unable to create chapter",error.code==="23505"?409:403);
 return NextResponse.json({chapter:data},{status:201});
}
