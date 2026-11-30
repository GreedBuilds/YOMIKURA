import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { AccountResult } from "./account-types";
// Provider metadata is a display-only fallback, never a source of authorization.
function cleanDisplayName(value:unknown):string|null {
 if(typeof value!=="string")return null;
 const name=value.replace(/[\u0000-\u001f\u007f]/g," ").trim();
 return name?name.slice(0,100):null;
}
export const readAccount=cache(async ():Promise<AccountResult>=>{
  try {
    const supabase=await createClient();
    const {data:{user},error}=await supabase.auth.getUser();
    if(error) return error.name==="AuthSessionMissingError"||error.status===401||error.code==="session_not_found"?{kind:"guest"}:{kind:"unavailable"};
    if(!user)return {kind:"guest"};
    const {data:p,error:profileError}=await supabase.from("profiles").select("role,status,display_name,onboarding_choice").eq("id",user.id).maybeSingle();
    if(profileError)return {kind:"unavailable"};
    if(!p||p.status!=="active"||(p.role!=="reader"&&p.role!=="author"&&p.role!=="admin"))return {kind:"denied"};
    const googleLinked=user.app_metadata?.provider==="google"||(Array.isArray(user.app_metadata?.providers)&&user.app_metadata.providers.includes("google"));
    const name=cleanDisplayName(p.display_name)??(googleLinked?(cleanDisplayName(user.user_metadata?.full_name)??cleanDisplayName(user.user_metadata?.name)):null);
    return {kind:"authenticated",account:{user:{id:user.id,email:user.email,name},role:p.role,onboardingChoice:p.onboarding_choice==="reader"||p.onboarding_choice==="author"?p.onboarding_choice:null}};
  }catch{return {kind:"unavailable"};}
});
