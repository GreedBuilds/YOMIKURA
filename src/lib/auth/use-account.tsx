"use client";
import { createContext,useContext,useEffect,useState,useRef,type ReactNode } from "react";
import type { AccountResult,Account } from "./account-types";
const AccountContext=createContext<AccountResult>({kind:"unavailable"});
export function AccountProvider({initial,children}:{initial:AccountResult;children:ReactNode}){
 const [snapshot,setSnapshot]=useState({initial,state:initial});
 const state=snapshot.initial===initial?snapshot.state:initial;
 const setState=(update:(previous:AccountResult)=>AccountResult)=>setSnapshot(previous=>({initial,state:update(previous.initial===initial?previous.state:initial)}));
 const lastChecked=useRef(Date.now());
 useEffect(()=>{
  let alive=true;let latest=0;let active:AbortController|undefined;
  async function refresh(force=false){
   if(!force&&Date.now()-lastChecked.current<15000)return;
   lastChecked.current=Date.now();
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
  const focus=()=>{void refresh();};
  const show=(e:PageTransitionEvent)=>{if(e.persisted)void refresh(true);};
  const visible=()=>{if(document.visibilityState==="visible")void refresh();};
  const interval=window.setInterval(()=>{if(document.visibilityState==="visible")void refresh();},60000);
  if(initial.kind==="unavailable")void refresh(true);
  window.addEventListener("focus",focus);window.addEventListener("pageshow",show);document.addEventListener("visibilitychange",visible);
  return ()=>{alive=false;active?.abort();window.clearInterval(interval);window.removeEventListener("focus",focus);window.removeEventListener("pageshow",show);document.removeEventListener("visibilitychange",visible);};
 },[initial]);
 return <AccountContext.Provider value={state}>{children}</AccountContext.Provider>;
}
export function useAccount(){const a=useContext(AccountContext);return a.kind==="authenticated"?a.account:a.kind==="guest"||a.kind==="denied"?null:undefined;}
export function useAccountStatus(){return useContext(AccountContext).kind;}
