import {NextResponse,type NextRequest} from "next/server";
import {requireViewer,requireSameOrigin,readJsonObject,badRequest} from "@/lib/auth/server-guard";
export const dynamic="force-dynamic";
export async function POST(request:NextRequest){
 const denied=requireSameOrigin(request);if(denied)return denied;
 const v=await readJsonObject(request),action=v?.action,id=v?.id;
 if(typeof id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)||typeof action!=="string"||!["reopen_series","reopen_chapter","publish_chapter"].includes(action))return badRequest("Invalid workflow request");
 const r=await requireViewer(action==="publish_chapter"?["admin"]:["author"]);if(r.error)return r.error;
 const {data,error}=await r.viewer.supabase.rpc("workflow_transition",{p_action:action,p_id:id,p_decision:null,p_note:null});
 if(error||!data)return badRequest("Action unavailable. Check the current status and required content.",error?.code==="42501"?403:409);
 return NextResponse.json({item:data});
}
