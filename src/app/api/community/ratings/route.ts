import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireViewer,requireSameOrigin,readJsonObject,badRequest } from "@/lib/auth/server-guard";
export const dynamic="force-dynamic";
const idPattern=/^[0-9a-f-]{36}$/i;
export async function GET(request:NextRequest) {
 if(!process.env.NEXT_PUBLIC_SUPABASE_URL)return badRequest("Rating service unavailable",503);
 const seriesId=request.nextUrl.searchParams.get("seriesId");
 if(!seriesId||!idPattern.test(seriesId))return badRequest("Invalid series",400);
 const supabase=await createClient();
 const {data,error}=await supabase.from("ratings")
  .select("id,user_id,stars,body,created_at,updated_at")
  .eq("series_id",seriesId).eq("visibility","published")
  .order("created_at",{ascending:false}).limit(50);
 if(error)return badRequest("Ratings unavailable",503);
 return NextResponse.json({items:data??[]});
}
export async function POST(request:NextRequest) {
 const denied=requireSameOrigin(request);
 if(denied)return denied;
 const r=await requireViewer(["reader","author"]);
 if(r.error)return r.error;
 const v=await readJsonObject(request);
 const seriesId=v?.seriesId, stars=v?.stars, body=v?.body;
 if(typeof seriesId!=="string"||!idPattern.test(seriesId)||
   !Number.isInteger(stars)||Number(stars)<1||Number(stars)>5||
   (body!==undefined&&(typeof body!=="string"||body.length>4000)))
  return badRequest("Invalid rating");
 const {data:existing}=await r.viewer.supabase.from("ratings")
  .select("id").eq("user_id",r.viewer.userId).eq("series_id",seriesId).maybeSingle();
 const result=existing
  ? await r.viewer.supabase.from("ratings").update({
      stars,body:body??null,updated_at:new Date().toISOString()
    }).eq("id",existing.id).eq("user_id",r.viewer.userId).select("id,stars").single()
  : await r.viewer.supabase.from("ratings").insert({
      user_id:r.viewer.userId,series_id:seriesId,stars,body:body??null
    }).select("id,stars").single();
 if(result.error)return badRequest("Unable to save rating",403);
 return NextResponse.json({rating:result.data},{status:existing?200:201});
}
