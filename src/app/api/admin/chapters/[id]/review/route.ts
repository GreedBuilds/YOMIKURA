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
 if(!/^[0-9a-f-]{36}$/i.test(id))return badRequest("Invalid chapter",400);
 const input=await readJsonObject(request);
 if(!input || !["approved","changes_requested","rejected"].includes(String(input.decision)))
  return badRequest("Invalid decision");
 if(!process.env.SUPABASE_SECRET_KEY)return badRequest("Review service unavailable",503);
 const note=typeof input.note==="string"?input.note.trim():"";
 if(note.length>2000)return badRequest("Review notes too long");
 const svc=createAdminClient();
 const {data,error}=await svc.from("chapters").update({
   status:input.decision,submission_note:note,updated_at:new Date().toISOString()
 }).eq("id",id).eq("status","pending_review").select("id,status").maybeSingle();
 if(error)return badRequest("Chapter review failed",409);
 if(!data)return badRequest("Pending chapter not found",404);
 const {error:auditError}=await svc.from("audit_events").insert({
   actor_id:r.viewer.userId,event_type:"chapter_reviewed",
   metadata:{chapter_id:id,decision:input.decision}
 });
 if(auditError)return NextResponse.json({chapter:data,warning:"Review saved but audit insertion failed"},{status:207});
 return NextResponse.json({chapter:data});
}
