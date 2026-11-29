import {NextResponse,type NextRequest} from "next/server";
import {requireViewer,requireSameOrigin,readJsonObject,badRequest} from "@/lib/auth/server-guard";
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 const denied=requireSameOrigin(request);if(denied)return denied;const r=await requireViewer(["author"]);if(r.error)return r.error;
 const {id}=await params;if(!/^[0-9a-f-]{36}$/i.test(id))return badRequest("Invalid story",400);
 const v=await readJsonObject(request);const title=typeof v?.title==="string"?v.title.trim():"",synopsis=typeof v?.synopsis==="string"?v.synopsis.trim():"";
 const genres=v?.genres;if(!title||title.length>180||synopsis.length>12000||!Array.isArray(genres)||genres.length>10||genres.some(x=>typeof x!=="string"||x.length>35))return badRequest("Invalid story details");
 const {data,error}=await r.viewer.supabase.from("series").update({title,synopsis,genres,updated_at:new Date().toISOString()}).eq("id",id).eq("author_id",r.viewer.userId).eq("status","draft").select("id,status").maybeSingle();
 if(error||!data)return badRequest("Draft story not available",409);return NextResponse.json({story:data});
}
