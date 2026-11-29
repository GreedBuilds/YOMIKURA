"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { AccountRole } from "@/lib/auth/roles";
type Account = { user:{id:string;email?:string;name:string|null};role:AccountRole;onboardingChoice:"reader"|"author"|null };
export function useAccount(){
  const pathname=usePathname();
  const [account,setAccount]=useState<Account|null|undefined>(undefined);
  useEffect(()=>{
    let alive=true;
    async function refresh(){
      try {
        const r=await fetch("/api/auth/me",{cache:"no-store",credentials:"same-origin"});
        const data=r.ok?await r.json() as Account:null;
        if(alive)setAccount(data);
      } catch {if(alive)setAccount(null);}
    }
    void refresh();
    window.addEventListener("focus",refresh);
    window.addEventListener("pageshow",refresh);
    return ()=>{alive=false;window.removeEventListener("focus",refresh);window.removeEventListener("pageshow",refresh);};
  },[pathname]);
  return account;
}
