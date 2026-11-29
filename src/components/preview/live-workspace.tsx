"use client";
import {useState,type ReactNode} from "react";
import {LayoutDashboard,LibraryBig,BookOpenText,FileCheck2,MessageSquareText,BarChart3,UsersRound,History,CalendarDays,ShieldCheck,Settings,Home} from "lucide-react";
import {RolePreviewHeader,RolePreviewFooter,ReturnToYomikura} from "@/components/preview/role-preview-shell";
import {RoleMobileBottomNav,useMobileWorkspaceMenu} from "@/components/preview/role-mobile-navigation";
import type {Account} from "@/lib/auth/account-types";
const icons={dashboard:LayoutDashboard,overview:LayoutDashboard,stories:LibraryBig,series:LibraryBig,editor:BookOpenText,chapters:BookOpenText,submissions:FileCheck2,feedback:MessageSquareText,reviews:MessageSquareText,insights:BarChart3,analytics:BarChart3,users:UsersRound,audit:History,schedule:CalendarDays,moderation:ShieldCheck,settings:Settings,homepage:Home};
export type Area=keyof typeof icons;
export function LiveWorkspace({account,role,sections,active,onSelect,children}:{account:Account;role:"creator"|"admin";sections:{id:Area;label:string}[];active:Area;onSelect:(area:Area)=>void;children:ReactNode}){
 const {mobileMenuOpen,setMobileMenuOpen,closeMobileMenu}=useMobileWorkspaceMenu();
 function select(id:Area){onSelect(id);closeMobileMenu();window.scrollTo({top:0});}
 return <div className={"ym-home ym-role-preview rp-"+role}><RolePreviewHeader role={role} mobileMenuOpen={mobileMenuOpen} onMobileMenuToggle={()=>setMobileMenuOpen(v=>!v)}/><div className="rp-workspace">
 <button type="button" className={"ym-workspace-scrim"+(mobileMenuOpen?" is-open":"")} onClick={closeMobileMenu} tabIndex={mobileMenuOpen?0:-1} aria-label="Close navigation"/>
 <aside id={role+"-mobile-navigation"} className={"rp-sidebar"+(mobileMenuOpen?" is-mobile-open":"")}><div className="rp-sidebar-label">{role==="admin"?"ADMIN CONSOLE":"AUTHOR STUDIO"}</div><div className="rp-profile"><div className="rp-avatar"><BookOpenText size={22}/></div><div><strong>{account.user.name||account.user.email||account.role}</strong><small>{account.role==="admin"?"Administrator":"Author"}</small></div></div><div className="rp-sidebar-section">WORKSPACE</div><nav className="rp-side-links" aria-label="Workspace navigation">{sections.map(({id,label})=>{const Icon=icons[id];return <button key={id} type="button" className={active===id?"is-active":""} aria-current={active===id?"page":undefined} onClick={()=>select(id)}><Icon size={18}/><span>{label}</span>{active===id&&<span className="rp-active-pip"/>}</button>})}<ReturnToYomikura/></nav></aside>
 <main className="rp-main">{children}</main></div><RoleMobileBottomNav role={role} active={active} onSelect={id=>{if(sections.some(x=>x.id===id))select(id as Area)}} onMore={()=>setMobileMenuOpen(true)}/><RolePreviewFooter role={role}/></div>;
}
export function WorkspaceHeading({title,detail}:{title:string;detail:string}){return <div className="rp-heading"><div><h1>{title}</h1><p>{detail}</p></div></div>}
export function EmptyPanel({text}:{text:string}){return <div className="rp-panel live-empty">{text}</div>}
export function Status({value}:{value:string}){return <span className={"live-status live-"+value}>{value.replaceAll("_"," ")}</span>}
export function useOperation(){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[failed,setFailed]=useState(false);
 async function run(task:()=>Promise<void>){if(busy)return;setBusy(true);setMessage("");setFailed(false);try{await task();setMessage("Changes saved.");}catch(e){setFailed(true);setMessage(e instanceof Error?e.message:"Operation failed.");}finally{setBusy(false)}}
 return {busy,message,failed,run};
}
export async function requestJSON<T=unknown>(url:string,method="GET",body?:unknown):Promise<T>{
 const r=await fetch(url,{method,cache:"no-store",headers:body===undefined?undefined:{"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body)});
 const d=await r.json().catch(()=>null);if(!r.ok)throw Error(d?.error||"Request failed ("+r.status+").");return d as T;
}
