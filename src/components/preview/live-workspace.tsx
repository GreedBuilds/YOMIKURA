"use client";
import {useState,useRef,type ReactNode} from "react";
import {LayoutDashboard,LibraryBig,BookOpenText,FileCheck2,MessageSquareText,BarChart3,UsersRound,History,CalendarDays,ShieldCheck,Settings,Home} from "lucide-react";
import {RolePreviewHeader,RolePreviewFooter} from "@/components/preview/role-preview-shell";
import {SidebarIdentity,SidebarAccountActions,SidebarSession,WorkspaceProfileSettings} from "@/components/preview/workspace-account";
import {RoleMobileBottomNav,useMobileWorkspaceMenu} from "@/components/preview/role-mobile-navigation";
import type {Account} from "@/lib/auth/account-types";
const adminGroups=[{label:"",ids:["dashboard"]},{label:"CONTENT MANAGEMENT",ids:["series","chapters","homepage"]},{label:"PUBLISHING",ids:["schedule","submissions"]},{label:"COMMUNITY",ids:["reviews","moderation","users"]},{label:"SYSTEM",ids:["analytics","audit","settings"]}];
const icons={dashboard:LayoutDashboard,overview:LayoutDashboard,stories:LibraryBig,series:LibraryBig,editor:BookOpenText,chapters:BookOpenText,submissions:FileCheck2,feedback:MessageSquareText,reviews:MessageSquareText,insights:BarChart3,analytics:BarChart3,users:UsersRound,audit:History,schedule:CalendarDays,moderation:ShieldCheck,settings:Settings,homepage:Home};
export type Area=keyof typeof icons;
export function LiveWorkspace({account,role,sections,active,onSelect,children}:{account:Account;role:"creator"|"admin";sections:{id:Area;label:string}[];active:Area;onSelect:(area:Area)=>void;children:ReactNode}){
 const {mobileMenuOpen,setMobileMenuOpen,closeMobileMenu}=useMobileWorkspaceMenu();
 const main=useRef<HTMLElement>(null);
 const [profileOpen,setProfileOpen]=useState(false);
 const [savedName,setSavedName]=useState<string|null>(null);
 const name=savedName??account.user.name;
 function openProfile(){setProfileOpen(true);closeMobileMenu();main.current?.scrollTo({top:0,behavior:"instant"});window.scrollTo({top:0,behavior:"instant"});}
 function select(id:Area){if(profileOpen)setProfileOpen(false);if(id!==active||profileOpen){onSelect(id);main.current?.scrollTo({top:0,behavior:"instant"});window.scrollTo({top:0,behavior:"instant"});}closeMobileMenu();}
 const groups=role==="admin"?adminGroups:[{label:"YOUR STUDIO",ids:sections.map(s=>s.id)}];
 return <div className={"ym-home ym-role-preview rp-"+role+" rp-live-workspace"+(role==="admin"?" ya-app ya-"+active+"-active":"")}><RolePreviewHeader role={role} mobileMenuOpen={mobileMenuOpen} onMobileMenuToggle={()=>setMobileMenuOpen(v=>!v)}/><div className="rp-workspace">
 <button type="button" className={"ym-workspace-scrim"+(mobileMenuOpen?" is-open":"")} onClick={closeMobileMenu} tabIndex={mobileMenuOpen?0:-1} aria-label="Close navigation"/>
 <aside id={role+"-mobile-navigation"} className={"rp-sidebar"+(mobileMenuOpen?" is-mobile-open":"")}><div className="rp-sidebar-label">{role==="admin"?"ADMIN CONSOLE":"AUTHOR STUDIO"}</div><SidebarIdentity account={account} name={name} role={role}/><nav className="rp-side-links live-side-nav" aria-label="Workspace navigation">{groups.map(group=><div className="live-nav-group" key={group.label}>{group.label&&<span className="live-nav-label">{group.label}</span>}{sections.filter(s=>group.ids.includes(s.id)).map(({id,label})=>{const Icon=icons[id];return <button key={id} title={label} type="button" className={!profileOpen&&active===id?"is-active":""} aria-current={!profileOpen&&active===id?"page":undefined} onClick={()=>select(id)}><Icon size={18}/><span>{label}</span>{!profileOpen&&active===id&&<span className="rp-active-pip"/>}</button>})}</div>)}<SidebarAccountActions role={role} account={account} profileActive={profileOpen} onProfile={openProfile}/></nav>{role==="creator"&&<div className="rp-sidebar-bottom rp-author-sidebar-card"><span className="rp-sidebar-mini-art" aria-hidden="true"/><strong>Stories stay with you.</strong><small>Your library, a chapter at a time.</small></div>}<SidebarSession/></aside>
 <main className="rp-main" ref={main}><div className="live-area-enter" key={profileOpen?"profile":active}>{profileOpen?<WorkspaceProfileSettings account={account} name={name} onNameSaved={setSavedName}/>:children}</div></main></div><RoleMobileBottomNav role={role} active={profileOpen?"profile":active} onSelect={id=>{if(sections.some(x=>x.id===id))select(id as Area)}} onMore={()=>setMobileMenuOpen(true)}/><RolePreviewFooter role={role}/></div>;
}
export function WorkspaceHeading({title,detail}:{title:string;detail:string}){return <div className="rp-heading"><div><h1>{title}</h1><p>{detail}</p></div></div>}
export function EmptyPanel({text}:{text:string}){return <div className="rp-panel live-empty" role={text.startsWith("Loading")?"status":undefined}>{text.startsWith("Loading")&&<span className="ym-loading-mark" aria-hidden="true"/>}{text}</div>}
export function Status({value}:{value:string}){return <span className={"live-status live-"+value}>{value.replaceAll("_"," ")}</span>}
export function useOperation(){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[failed,setFailed]=useState(false);const lock=useRef(false);
 async function run(task:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(true);setMessage("Saving changes…");setFailed(false);try{await task();setMessage("Changes saved.");}catch(e){setFailed(true);setMessage(e instanceof Error?e.message:"Operation failed.");}finally{lock.current=false;setBusy(false)}}
 return {busy,message,failed,run,clear:()=>{if(!lock.current){setMessage("");setFailed(false)}}};
}
export async function requestJSON<T=unknown>(url:string,method="GET",body?:unknown):Promise<T>{
 const controller=new AbortController();const timer=window.setTimeout(()=>controller.abort(),20000);
 try{const r=await fetch(url,{method,cache:"no-store",signal:controller.signal,headers:body===undefined?undefined:{"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body)});
 const d=await r.json().catch(()=>null);if(!r.ok)throw Error(d?.error||"Request failed ("+r.status+").");return d as T;}catch(e){if(controller.signal.aborted)throw Error(method==="GET"?"Request timed out. Please retry.":"The request timed out. Refresh to check whether your changes were saved.");throw e;}finally{window.clearTimeout(timer);}
}
