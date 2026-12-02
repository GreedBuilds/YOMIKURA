"use client";
import { useState, type FormEvent } from "react";
import { BookOpenText,PenLine,ArrowRight } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { SakugaAction } from "@/components/sakuga-action";
export default function Onboarding(){
 const [choice,setChoice]=useState<"reader"|"author">("reader");
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy)return;setBusy(true);setError("");
  try{
   const r=await fetch("/api/auth/onboarding",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({choice})});
   const data=await r.json();
   if(!r.ok)throw new Error(data.error||"Unable to save your choice");
   window.location.assign(data.destination);
  }catch(e){setError(e instanceof Error?e.message:"Unable to save your choice");setBusy(false);}
 }
 return <AuthShell mode="register" label="ようこそ · WELCOME" title="Choose your account type" subtitle="How would you like to begin your Yomikura journey?">
 <form className="auth-form" onSubmit={submit}>
 <fieldset style={{border:0,padding:0,margin:0,display:"grid",gap:12}}>
 <legend style={{marginBottom:12,fontWeight:600}}>I want to join as</legend>
 {([{id:"reader",title:"Reader",detail:"Discover stories, save your favorites and build your reading library.",Icon:BookOpenText},{id:"author",title:"Author",detail:"Apply to publish your original manga or light novels. Author access begins after approval.",Icon:PenLine}] as const).map(({id,title,detail,Icon})=><label key={id} style={{display:"flex",alignItems:"center",gap:14,padding:16,border:"1px solid currentColor",borderRadius:10,cursor:"pointer",opacity:choice===id?1:.75}}>
 <input type="radio" name="role" value={id} checked={choice===id} onChange={()=>setChoice(id)} disabled={busy}/><Icon size={25}/><span><strong>{title}</strong><span style={{display:"block",fontSize:13,marginTop:4}}>{detail}</span></span></label>)}
 </fieldset>
 {error&&<p className="form-notice error" role="alert">{error}</p>}
 <div className="form-action"><SakugaAction type="submit" disabled={busy}>{busy?"Saving…":"Continue"} <ArrowRight size={18}/></SakugaAction></div>
 </form>
 </AuthShell>;
}
