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
 if(!/^[0-9a-f-]{36}$/i.test(id))return badRequest("Invalid application",400);
 const input=await readJsonObject(request);
 if(!input || (input.decision!=="approved"&&input.decision!=="rejected"))
  return badRequest("Invalid application decision");
 if(!process.env.SUPABASE_SECRET_KEY)return badRequest("Review service unavailable",503);
 const svc=createAdminClient();
 // The database trigger atomically approves the applicant and audits the actor.
 const {data,error}=await svc.from("author_applications").update({
  status:input.decision,reviewed_by:r.viewer.userId,reviewed_at:new Date().toISOString()
 }).eq("id",id).eq("status","pending").select("id,status,user_id").maybeSingle();
 if(error)return badRequest("Application review failed; no role change was applied",409);
 if(!data)return badRequest("Pending application not found",404);
 return NextResponse.json({application:data});
}
