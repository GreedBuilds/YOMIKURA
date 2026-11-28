import { NextResponse,type NextRequest } from "next/server";
import { requireViewer,requireSameOrigin,readJsonObject,badRequest } from "@/lib/auth/server-guard";
import { createAdminClient } from "@/lib/supabase/admin";
export const dynamic="force-dynamic";
export async function POST(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 const denied=requireSameOrigin(request);
 if(denied)return denied;
 const r=await requireViewer(["admin"]);
 if(r.error)return r.error;
 const {id}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(id))return badRequest("Invalid story",400);
 const input=await readJsonObject(request);
 if(!input || (input.decision!=="published"&&input.decision!=="rejected"))
  return badRequest("Invalid decision");
 if(!process.env.SUPABASE_SECRET_KEY)return badRequest("Review service unavailable",503);
 const svc=createAdminClient();
 const {data,error}=await svc.from("series").update({
   status:input.decision,updated_at:new Date().toISOString()
 }).eq("id",id).eq("status","in_review").select("id,status").maybeSingle();
 if(error)return badRequest("Story review failed",409);
 if(!data)return badRequest("Pending story not found",404);
 const {error:auditError}=await svc.from("audit_events").insert({
   actor_id:r.viewer.userId,event_type:"series_reviewed",
   metadata:{series_id:id,decision:input.decision}
 });
 if(auditError)return NextResponse.json({story:data,warning:"Review saved but audit insertion failed"},{status:207});
 return NextResponse.json({story:data});
}
