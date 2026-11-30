"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {UserRound,ArrowRight,BookOpen,ShieldCheck,PenLine,LayoutDashboard,KeyRound,Palette,CheckCircle2} from "lucide-react";
import {CatalogHeader,CatalogFooter} from "@/components/catalog-navigation";
import {SignOutButton} from "@/components/auth/sign-out-button";
import {SakugaThemeToggle} from "@/components/sakuga-theme-toggle";
import {useTheme} from "@/components/theme-provider";
import {homeForRole} from "@/lib/auth/roles";
import type {Account} from "@/lib/auth/account-types";
import "@/app/home-experience.css";
import "@/app/qa-readability.css";
import "@/app/qa-clean-art-and-sakuga.css";
import "@/app/qa-header-carousel.css";
import "@/app/qa-sakuga-hero-nav.css";
import "@/app/qa-interaction-coverage.css";
import "@/app/account-page.css";

const roles={reader:{label:"Reader",workspace:"Reader Space",detail:"Open your reading overview and continue reading.",Icon:BookOpen},author:{label:"Author",workspace:"Author Studio",detail:"Manage your original stories and chapter submissions.",Icon:PenLine},admin:{label:"Administrator",workspace:"Admin Dashboard",detail:"Manage platform content and review submissions.",Icon:LayoutDashboard}};
export function AccountPage({account}:{account:Account}){
 const router=useRouter();
 const [name,setName]=useState(account.user.name??"");
 const [savedName,setSavedName]=useState(account.user.name??"");
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState<{error:boolean;text:string}|null>(null);
 const {theme}=useTheme();
 const role=roles[account.role];
 async function save(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy||name.trim()===savedName)return;
  setBusy(true);setNotice(null);
  try{
   const r=await fetch("/api/auth/profile",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({displayName:name.trim()})});
   const data=await r.json().catch(()=>null);
   if(!r.ok||typeof data?.displayName!=="string")throw Error(data?.error||"Unable to save profile. Please try again.");
   setSavedName(data.displayName);setName(data.displayName);setNotice({error:false,text:"Your profile has been saved."});router.refresh();
  }catch(e){setNotice({error:true,text:e instanceof Error?e.message:"Unable to save profile."})}finally{setBusy(false)}
 }
 return <div className="ym-home ym-account-page"><CatalogHeader hideSearch/>
 <main className="ym-account-main live-area-enter">
 <header className="ym-account-intro"><span className="ym-account-eyebrow">YOUR ACCOUNT · アカウント</span><h1>My Account</h1><p>Manage your profile, preferences, and workspace access.</p><span className="ym-account-stamp" aria-hidden="true">私</span></header>
 <div className="ym-account-grid">
 <section className="ym-account-panel"><div className="ym-account-section-title"><UserRound size={21}/><h2>Personal profile</h2></div>
 <div className="ym-account-identity"><div className="ym-account-avatar" aria-hidden="true"><UserRound size={28}/></div><div><strong>{savedName||account.user.email||"Yomikura member"}</strong><small>{role.label}</small></div><span className="ym-account-role"><ShieldCheck size={14}/> Active</span></div>
 <form className="ym-account-form" onSubmit={save}><label htmlFor="account-display-name">Display name</label><input id="account-display-name" value={name} autoComplete="nickname" maxLength={100} required onChange={e=>{setName(e.target.value);setNotice(null)}}/>
 <label htmlFor="account-email">Email address</label><input id="account-email" value={account.user.email??"Not available"} readOnly/><small>Your sign-in email and account role are managed securely.</small>
 <button data-sakuga-ink="compact" className="ym-btn ym-btn-primary" disabled={busy||!name.trim()||name.trim()===savedName} type="submit">{busy?"Saving…":"Save changes"}<CheckCircle2 size={16}/></button>
 {notice&&<p role={notice.error?"alert":"status"} className="ym-account-notice">{notice.text}</p>}</form></section>
 <section className="ym-account-panel"><div className="ym-account-section-title"><role.Icon size={21}/><h2>Your workspace</h2></div><p className="ym-account-description">Assigned account role: <strong>{role.label}</strong></p><div className="ym-account-destination"><h3>{role.workspace}</h3><p>{role.detail}</p><Link data-sakuga-ink="compact" className="ym-btn ym-btn-primary" href={homeForRole(account.role)}>Open {role.workspace}<ArrowRight size={16}/></Link></div>
 {account.role!=="admin"&&<div className="ym-account-destination"><h3>Personal library</h3><p>Find your saved titles and reading history in a separate reading space.</p><Link className="ym-btn ym-btn-secondary" href="/library">Go to My Library <ArrowRight size={16}/></Link></div>}
 {account.role==="reader"&&<div className="ym-account-destination"><h3>Become an Author</h3><p>Apply for publishing access. Author privileges require approval.</p><Link className="ym-btn ym-btn-secondary" href="/author/apply">Author application <ArrowRight size={16}/></Link></div>}</section>
 <section className="ym-account-panel"><div className="ym-account-section-title"><Palette size={21}/><h2>Appearance</h2></div><p className="ym-account-description">Your preferred theme on this browser.</p><div className="ym-account-theme"><span>{theme==="dark"?"Sumi Dark":"Washi Light"}</span><SakugaThemeToggle placement="catalog"/></div></section>
 <section className="ym-account-panel"><div className="ym-account-section-title"><ShieldCheck size={21}/><h2>Security &amp; session</h2></div><p className="ym-account-description">Manage access to your account.</p><div className="ym-account-actions"><Link className="ym-btn ym-btn-secondary" href="/forgot-password"><KeyRound size={16}/>Password recovery</Link><SignOutButton/></div></section>
 </div></main><CatalogFooter/></div>
}
