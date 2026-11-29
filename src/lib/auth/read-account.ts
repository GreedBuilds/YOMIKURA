import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { AccountResult } from "./account-types";
export const readAccount=cache(async ():Promise<AccountResult>=>{
  try {
    const supabase=await createClient();
    const {data:{user},error}=await supabase.auth.getUser();
    if(error) return error.name==="AuthSessionMissingError"||error.status===401||error.code==="session_not_found"?{kind:"guest"}:{kind:"unavailable"};
    if(!user)return {kind:"guest"};
    const {data:p,error:profileError}=await supabase.from("profiles").select("role,status,display_name,onboarding_choice").eq("id",user.id).maybeSingle();
    if(profileError)return {kind:"unavailable"};
    if(!p||p.status!=="active"||(p.role!=="reader"&&p.role!=="author"&&p.role!=="admin"))return {kind:"denied"};
    return {kind:"authenticated",account:{user:{id:user.id,email:user.email,name:p.display_name||(typeof user.user_metadata?.full_name==="string"?user.user_metadata.full_name.slice(0,100):null)},role:p.role,onboardingChoice:p.onboarding_choice==="reader"||p.onboarding_choice==="author"?p.onboarding_choice:null}};
  }catch{return {kind:"unavailable"};}
});
