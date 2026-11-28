import { NextResponse,type NextRequest } from "next/server";
import { requireViewer,requireSameOrigin,badRequest } from "@/lib/auth/server-guard";
import { createAdminClient } from "@/lib/supabase/admin";
export const dynamic="force-dynamic";
export async function POST(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 const denied=requireSameOrigin(request);
 if(denied)return denied;
 const r=await requireViewer(["author"]);
 if(r.error)return r.error;
 const {id}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(id))return badRequest("Invalid chapter ID",400);
 if(!process.env.SUPABASE_SECRET_KEY)return badRequest("Review service unavailable",503);
 const {data:chapter}=await r.viewer.supabase.from("chapters")
   .select("id,status,series:series_id(author_id)")
   .eq("id",id).maybeSingle();
 if(!chapter)return badRequest("Chapter not found",404);
 const owner=chapter.series as unknown as {author_id:string}|null;
 if(!owner||owner.author_id!==r.viewer.userId)return badRequest("Forbidden",403);
 if(chapter.status!=="draft")return badRequest("Only drafts can be submitted",409);
 const svc=createAdminClient();
 const {data,error}=await svc.from("chapters")
  .update({status:"pending_review",updated_at:new Date().toISOString()})
  .eq("id",id).eq("status","draft")
  .select("id,status").maybeSingle();
 if(error)return badRequest("Unable to submit chapter",503);
 if(!data)return badRequest("Chapter was already submitted",409);
 return NextResponse.json({chapter:data});
}
