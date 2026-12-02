import { NextResponse,type NextRequest } from "next/server";
import { requireViewer,requireSameOrigin,readJsonObject,badRequest } from "@/lib/auth/server-guard";
export const dynamic="force-dynamic";
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}) {
 const denied=requireSameOrigin(request);
 if(denied)return denied;
 const r=await requireViewer(["author"]);
 if(r.error)return r.error;
 const {id}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(id))return badRequest("Invalid chapter",400);
 const v=await readJsonObject(request);
 if(!v || (v.title===undefined&&v.body===undefined))return badRequest("No changes provided");
 const updates:Record<string,string>={updated_at:new Date().toISOString()};
 if(v.title!==undefined){
   if(typeof v.title!=="string"||!v.title.trim()||v.title.length>180)return badRequest("Invalid title");
   updates.title=v.title.trim();
 }
 if(v.body!==undefined){
   if(typeof v.body!=="string"||v.body.length>75000)return badRequest("Invalid chapter body");
   updates.body=v.body;
 }
 const {data,error}=await r.viewer.supabase.from("chapters").update(updates)
   .eq("id",id).eq("status","draft").select("id,title,status,updated_at").maybeSingle();
 if(error)return badRequest("Unable to update chapter",403);
 if(!data)return badRequest("Draft chapter not found",404);
 return NextResponse.json({chapter:data});
}
