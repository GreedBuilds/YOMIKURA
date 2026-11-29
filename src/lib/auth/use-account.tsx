"use client";
import { createContext,useContext,useEffect,useState,type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { AccountResult,Account } from "./account-types";
const AccountContext=createContext<AccountResult>({kind:"unavailable"});
export function AccountProvider({initial,children}:{initial:AccountResult;children:ReactNode}){
 const [state,setState]=useState(initial);
 const pathname=usePathname();
 useEffect(()=>{
  let alive=true;let latest=0;let active:AbortController|undefined;
  async function refresh(){
   const seq=++latest;active?.abort();const controller=new AbortController();active=controller;
   const timeout=window.setTimeout(()=>controller.abort(),8000);
   try{
    const r=await fetch("/api/auth/me",{cache:"no-store",credentials:"same-origin",signal:controller.signal});
    let next:AccountResult;
    if(r.status===401)next={kind:"guest"};
    else if(r.status===403)next={kind:"denied"};
    else if(!r.ok)next={kind:"unavailable"};
    else {const a=await r.json() as Account;next=a?.user?.id&&["reader","author","admin"].includes(a.role)?{kind:"authenticated",account:a}:{kind:"unavailable"};}
    if(alive&&seq===latest)setState(previous=>next.kind==="unavailable"&&previous.kind==="authenticated"?previous:next);
   }catch{if(alive&&seq===latest)setState(previous=>previous.kind==="authenticated"||previous.kind==="guest"?previous:{kind:"unavailable"});}
   finally{window.clearTimeout(timeout);}
  }
  void refresh();
  window.addEventListener("focus",refresh);window.addEventListener("pageshow",refresh);
  return ()=>{alive=false;active?.abort();window.removeEventListener("focus",refresh);window.removeEventListener("pageshow",refresh);};
 },[pathname]);
 return <AccountContext.Provider value={state}>{children}</AccountContext.Provider>;
}
export function useAccount(){const a=useContext(AccountContext);return a.kind==="authenticated"?a.account:a.kind==="guest"||a.kind==="denied"?null:undefined;}
export function useAccountStatus(){return useContext(AccountContext).kind;}
