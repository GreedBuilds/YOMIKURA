import { NextResponse,type NextRequest } from "next/server";
import { requireViewer,requireSameOrigin,readJsonObject,badRequest } from "@/lib/auth/server-guard";
export const dynamic="force-dynamic";
export async function POST(request:NextRequest){
 const denied=requireSameOrigin(request);
 if(denied)return denied;
 const r=await requireViewer(["reader","author"]);
 if(r.error)return r.error;
 const v=await readJsonObject(request);
 const reason=typeof v?.reason==="string"?v.reason.trim():"";
 const candidates=[v?.seriesId,v?.commentId,v?.ratingId].filter(x=>x!==undefined&&x!==null);
 if(candidates.length!==1||!candidates.every(x=>typeof x==="string"&&/^[0-9a-f-]{36}$/i.test(x))||
    reason.length<5||reason.length>1500)return badRequest("Invalid report");
 const {data,error}=await r.viewer.supabase.from("reports").insert({
   reporter_id:r.viewer.userId,reason,
   series_id: v?.seriesId??null,comment_id:v?.commentId??null,rating_id:v?.ratingId??null
 }).select("id,status").single();
 if(error)return badRequest("Unable to submit report",403);
 return NextResponse.json({report:data},{status:201});
}
