import { NextResponse,type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireViewer,requireSameOrigin,readJsonObject,badRequest } from "@/lib/auth/server-guard";
export const dynamic="force-dynamic";
const idPattern=/^[0-9a-f-]{36}$/i;
export async function GET(request:NextRequest) {
 if(!process.env.NEXT_PUBLIC_SUPABASE_URL)return badRequest("Comment service unavailable",503);
 const chapterId=request.nextUrl.searchParams.get("chapterId");
 if(!chapterId||!idPattern.test(chapterId))return badRequest("Invalid chapter",400);
 const supabase=await createClient();
 const {data,error}=await supabase.from("comments")
   .select("id,user_id,parent_id,body,created_at,updated_at")
   .eq("chapter_id",chapterId).eq("visibility","published")
   .order("created_at",{ascending:true}).limit(100);
 if(error)return badRequest("Comments unavailable",503);
 return NextResponse.json({items:data??[]});
}
export async function POST(request:NextRequest){
 const denied=requireSameOrigin(request);
 if(denied)return denied;
 const r=await requireViewer(["reader","author"]);
 if(r.error)return r.error;
 const v=await readJsonObject(request);
 const chapterId=v?.chapterId,parentId=v?.parentId;
 const body=typeof v?.body==="string"?v.body.trim():"";
 if(typeof chapterId!=="string"||!idPattern.test(chapterId)||
    !body||body.length>2000||
    (parentId!==undefined&&parentId!==null&&(typeof parentId!=="string"||!idPattern.test(parentId))))
   return badRequest("Invalid comment");
 if(parentId){
   const {data:parent}=await r.viewer.supabase.from("comments").select("id")
     .eq("id",parentId).eq("chapter_id",chapterId).eq("visibility","published").maybeSingle();
   if(!parent)return badRequest("Reply target not found",404);
 }
 const {data,error}=await r.viewer.supabase.from("comments").insert({
    user_id:r.viewer.userId,chapter_id:chapterId,body,parent_id:parentId??null
 }).select("id,body,created_at").single();
 if(error)return badRequest("Unable to post comment",403);
 return NextResponse.json({comment:data},{status:201});
}
