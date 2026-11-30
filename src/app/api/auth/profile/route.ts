import {NextResponse,type NextRequest} from "next/server";
import {requireViewer,requireSameOrigin,readJsonObject,badRequest} from "@/lib/auth/server-guard";
export const dynamic="force-dynamic";
export async function PATCH(request:NextRequest){
 const invalid=requireSameOrigin(request);if(invalid)return invalid;
 const r=await requireViewer();if(r.error)return r.error;
 const body=await readJsonObject(request);
 if(!body||typeof body.displayName!=="string"||Object.keys(body).some(k=>k!=="displayName"))return badRequest("Invalid profile data");
 const name=body.displayName.trim();
 if(!name||name.length>100||/[\u0000-\u001f\u007f]/.test(name))return badRequest("Enter a display name between 1 and 100 characters.");
 const {data,error}=await r.viewer.supabase.from("profiles").update({display_name:name}).eq("id",r.viewer.userId).eq("status","active").select("display_name").maybeSingle();
 if(error||!data)return badRequest("Unable to save profile",409);
 return NextResponse.json({displayName:data.display_name},{headers:{"Cache-Control":"private, no-store"}});
}
