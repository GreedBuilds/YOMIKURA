"use client";
import {useState,useTransition,type FormEvent} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {ArrowLeft,BookOpenText,PenLine,Settings,ShieldCheck,KeyRound,UserRound,ArrowLeftRight,LoaderCircle} from "lucide-react";
import type {Account} from "@/lib/auth/account-types";
import {SignOutButton} from "@/components/auth/sign-out-button";
import {createClient} from "@/lib/supabase/client";

type Role="reader"|"creator"|"admin";
const labels={reader:"Reader",author:"Author",admin:"Administrator"};
function workspaceDestination(role:Role){return role==="creator"?{href:"/preview/reader",label:"Switch to Reader Space"}:{href:"/preview/creator",label:"Switch to Author Studio"}}
function WorkspaceSwitch({role,compact=false}:{role:Role;compact?:boolean}){
 const router=useRouter();
 const [pending,startTransition]=useTransition();
 const destination=workspaceDestination(role);
 const pendingLabel=role==="creator"?"Switching to Reader Space…":"Switching to Author Studio…";
 const label=pending?pendingLabel:destination.label;
 return <><button type="button" className={compact?"rp-return-link rp-workspace-switch-compact":"rp-workspace-switch"} aria-label={label} aria-busy={pending} disabled={pending} title={compact?label:undefined} onClick={()=>{if(!pending)startTransition(()=>router.push(destination.href))}}>
 {pending?<LoaderCircle className="rp-workspace-switch-spinner" size={18} aria-hidden="true"/>:<ArrowLeftRight size={18} aria-hidden="true"/>}
 {compact?<span>{label}</span>:<span className={"rp-workspace-switch-tip"+(pending?" is-pending":"")} aria-hidden="true">{label}</span>}
 </button><span className="rp-workspace-switch-announcement" role="status" aria-live="polite">{pending?pendingLabel:""}</span></>
}
export function SidebarIdentity({account,name,role}:{account:Account;name:string|null;role:Role}){
 const display=name?.trim()||"Yomikura member";
 const canSwitch=account.role==="author"&&role!=="admin";
 return <div className="rp-profile rp-profile-identity"><div className="rp-avatar">{role==="creator"?<PenLine size={22} aria-hidden="true"/>:<BookOpenText size={22} aria-hidden="true"/>}</div><div className="rp-profile-copy"><strong title={display}>{display}</strong><small>{role==="reader"?"Reader account":role==="creator"?"Author account":labels[account.role]+" account"}</small></div>{canSwitch?<WorkspaceSwitch role={role}/>:<span className="rp-profile-dot" aria-hidden="true"/>}</div>
}
export function SidebarAccountActions({role,account,profileActive,onProfile}:{role:Role;account:Account;profileActive:boolean;onProfile:()=>void}){
 return <div className="rp-account-group">
 <span className="rp-account-label">ACCOUNT</span>
 <button type="button" title="Profile Settings" aria-label="Profile Settings" aria-current={profileActive?"page":undefined} className={"rp-return-link"+(profileActive?" is-active":"")} onClick={onProfile}><Settings size={18} aria-hidden="true"/><span>Profile Settings</span>{profileActive&&<span className="rp-active-pip"/>}</button>
 {account.role==="reader"&&<Link href="/author/apply" className="rp-return-link" title="Apply as Author" aria-label="Apply as Author"><PenLine size={18} aria-hidden="true"/><span>Apply as Author</span></Link>}
 {account.role==="author"&&role!=="admin"&&<WorkspaceSwitch role={role} compact/>}
 <div className="rp-account-return"><Link href="/" className="rp-return-link" title="Return to Yomikura" aria-label="Return to Yomikura"><ArrowLeft size={18} aria-hidden="true"/><span>Return to Yomikura</span></Link></div></div>
}
export function SidebarSession(){return <div className="rp-session-footer"><SignOutButton/></div>}
export function WorkspaceProfileSettings({account,name,onNameSaved}:{account:Account;name:string|null;onNameSaved:(name:string)=>void}){
 const router=useRouter();
 const [draft,setDraft]=useState(name??"");
 const [saved,setSaved]=useState(name??"");
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState<{error:boolean;message:string}|null>(null);
 const [sending,setSending]=useState(false);
 const [recovery,setRecovery]=useState<{error:boolean;message:string}|null>(null);
 async function save(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy||!draft.trim()||draft.trim()===saved)return;
  setBusy(true);setNotice(null);
  try{const r=await fetch("/api/auth/profile",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({displayName:draft.trim()})});const result=await r.json().catch(()=>null);
   if(!r.ok||typeof result?.displayName!=="string")throw Error(result?.error||"Unable to save profile. Please try again.");
   setSaved(result.displayName);setDraft(result.displayName);onNameSaved(result.displayName);setNotice({error:false,message:"Display name saved."});router.refresh();
  }catch(e){setNotice({error:true,message:e instanceof Error?e.message:"Unable to save profile."})}finally{setBusy(false)}
 }
 async function sendRecovery(){
  if(sending||!account.user.email)return;setSending(true);setRecovery(null);
  try{const {error}=await createClient().auth.resetPasswordForEmail(account.user.email,{redirectTo:window.location.origin+"/auth/callback?next=/reset-password"});
   if(error)throw error;setRecovery({error:false,message:"Check your sign-in email for the password link. Open it in this browser."});
  }catch{setRecovery({error:true,message:"Unable to request a password link. Please try again later."})}finally{setSending(false)}
 }
 return <><div className="rp-heading"><div><span className="rp-eyebrow">YOUR ACCOUNT · アカウント</span><h1>Profile Settings</h1><p>Manage your display name and account security.</p></div></div>
 <div className="rp-settings-grid"><section className="rp-panel rp-settings-panel"><h2><UserRound size={21} aria-hidden="true"/> Personal profile</h2>
 <form className="live-form" onSubmit={save}><label>Display name<input autoComplete="nickname" maxLength={100} required value={draft} onChange={e=>{setDraft(e.target.value);setNotice(null)}} placeholder="Choose a display name"/></label><p className="live-detail">Use a name you are comfortable sharing. You do not need to use your real name.</p>
 {account.role!=="admin"&&<label>Sign-in email (private)<input readOnly value={account.user.email??"Not available"}/></label>}<label>Assigned role<input readOnly value={labels[account.role]}/></label>
 <div><button type="submit" className="rp-primary" disabled={busy||!draft.trim()||draft.trim()===saved}>{busy?"Saving…":"Save changes"}</button></div>
 {notice&&<p className="live-notice" role={notice.error?"alert":"status"}>{notice.message}</p>}</form></section>
 <section className="rp-panel rp-settings-panel"><h2><ShieldCheck size={21} aria-hidden="true"/> Account security</h2><h3>Change or set password</h3>{account.role==="admin"?<p>Administrator credentials are managed through the project’s authorized authentication console. Email recovery is not available for the dedicated administrator identity.</p>:<><p>For your security, a verification link is sent to your registered email before you choose a new password. This also supports accounts created with Google.</p><button type="button" className="rp-secondary" disabled={sending||!account.user.email} onClick={()=>void sendRecovery()}><KeyRound size={17} aria-hidden="true"/>{sending?"Requesting link…":"Send password link"}</button></>}{recovery&&<p className="live-notice" role={recovery.error?"alert":"status"}>{recovery.message}</p>}</section></div></>
}
