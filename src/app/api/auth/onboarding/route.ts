import { NextResponse, type NextRequest } from "next/server";
import { requireViewer,requireSameOrigin,readJsonObject,badRequest } from "@/lib/auth/server-guard";
export const dynamic="force-dynamic";
export async function POST(request:NextRequest){
 const denied=requireSameOrigin(request);if(denied)return denied;
 const r=await requireViewer(["reader"]);if(r.error)return r.error;
 const body=await readJsonObject(request);
 const choice=body?.choice;
 if(choice!=="reader"&&choice!=="author")return badRequest("Choose Reader or Author");
 const {data,error}=await r.viewer.supabase.from("profiles").update({onboarding_choice:choice}).eq("id",r.viewer.userId).is("onboarding_choice",null).select("onboarding_choice").maybeSingle();
 if(error)return badRequest("Unable to save account preference",409);
 if(!data)return badRequest("Account preference already saved",409);
 return NextResponse.json({destination:choice==="author"?"/author/apply":"/preview/reader"});
}
