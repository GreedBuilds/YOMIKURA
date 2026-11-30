import {NextResponse,type NextRequest} from "next/server";
import {createClient} from "@/lib/supabase/server";
import {requireSameOrigin,readJsonObject} from "@/lib/auth/server-guard";
export const dynamic="force-dynamic";
const ADMIN_USERNAME="YOMIKURA 読み蔵 (Admin)";
const ADMIN_IDENTIFIER=process.env.YOMIKURA_ADMIN_IDENTIFIER;
const ADMIN_USER_ID=process.env.YOMIKURA_ADMIN_USER_ID;
const headers={"Cache-Control":"private, no-store"};
const invalid=()=>NextResponse.json({error:"Invalid administrator credentials."},{status:401,headers});
export async function POST(request:NextRequest){
 const originError=requireSameOrigin(request);if(originError)return originError;
 const body=await readJsonObject(request);
 if(!body||typeof body.username!=="string"||typeof body.password!=="string"||body.username.trim()!==ADMIN_USERNAME||!body.password||body.password.length>1024)return invalid();
 if(!ADMIN_IDENTIFIER||!ADMIN_USER_ID)return NextResponse.json({error:"Administrator login is not configured."},{status:503,headers});
 try {
  const supabase=await createClient();
  const {data,error}=await supabase.auth.signInWithPassword({email:ADMIN_IDENTIFIER,password:body.password});
  if(error||!data.user||!data.session){
   if(error?.status===429)return NextResponse.json({error:"Too many sign-in attempts. Try again later."},{status:429,headers});
   return invalid();
  }
  const {data:profile,error:profileError}=await supabase.from("profiles").select("role,status").eq("id",data.user.id).maybeSingle();
  if(data.user.id!==ADMIN_USER_ID||profileError||profile?.role!=="admin"||profile?.status!=="active"){
    await supabase.auth.signOut({scope:"local"});
    return invalid();
  }
  return NextResponse.json({signedIn:true},{headers});
 }catch{return NextResponse.json({error:"Authentication temporarily unavailable."},{status:503,headers});}
}
