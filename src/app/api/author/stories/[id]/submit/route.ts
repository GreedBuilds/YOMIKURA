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
 if(!/^[0-9a-f-]{36}$/i.test(id))return badRequest("Invalid story ID",400);
 if(!process.env.SUPABASE_SECRET_KEY)return badRequest("Review service unavailable",503);
 const {data:story}=await r.viewer.supabase.from("series").select("id,status")
   .eq("id",id).eq("author_id",r.viewer.userId).maybeSingle();
 if(!story)return badRequest("Story not found",404);
 if(story.status!=="draft")return badRequest("Only drafts can be submitted",409);
 const svc=createAdminClient();
 const {data,error}=await svc.from("series").update({status:"in_review",updated_at:new Date().toISOString()})
   .eq("id",id).eq("author_id",r.viewer.userId).eq("status","draft")
   .select("id,status").maybeSingle();
 if(error)return badRequest("Unable to submit story",503);
 if(!data)return badRequest("Story was already submitted",409);
 return NextResponse.json({story:data});
}
