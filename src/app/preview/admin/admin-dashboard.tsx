"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  Activity, ArrowRight, BookOpenText, CalendarClock, CheckCircle2,
  ChevronRight, Clock3, FileCheck2, Flame, Layers3, ShieldAlert,
  ShieldCheck, Star, TrendingUp, UsersRound, type LucideIcon
} from "lucide-react";
import "./admin-dashboard.css";

type DashboardArea="series"|"chapters"|"homepage"|"schedule"|"submissions"|"reviews"|"moderation"|"users"|"analytics"|"settings"|"audit";
type Snapshot={
 metrics:{readers:number;authors:number;publishedSeries:number;publishedChapters:number;pendingAuthorApplications:number;pendingChapters:number;pendingStories:number;pendingReports:number;scheduledReleases:number};
 activity:{date:string;count:number}[];
 submissions:{id:string;title:string;chapter:string;creator:string;updatedAt:string}[];
 releases:{id:string;title:string;chapter:string;publishAt:string}[];
 popular:{id:string;title:string;format:string;rating:number;ratingCount:number}[];
 audit:{id:number;kind:string;createdAt:string}[];
 checkedAt:string;
};
const fmt=(value:number)=>value.toLocaleString("en-PH");
const day=(date:string)=>new Date(date+"T12:00:00+08:00").toLocaleDateString("en-PH",{month:"short",day:"numeric",timeZone:"Asia/Manila"});
const local=(date:string)=>new Date(date).toLocaleString("en-PH",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit",timeZone:"Asia/Manila"});
function Panel({Icon,title,description,action,children,className=""}:{Icon:LucideIcon;title:string;description?:string;action?:ReactNode;children:ReactNode;className?:string}){
 return <section className={"yd-panel "+className}><header className="yd-panel-header"><div className="yd-panel-heading"><Icon size={25}/><span><h2>{title}</h2>{description&&<p>{description}</p>}</span></div>{action}</header>{children}</section>;
}
function Stat({Icon,label,value,detail,onClick}:{Icon:LucideIcon;label:string;value:string;detail:string;onClick:()=>void}){
 return <button type="button" className="yd-stat" onClick={onClick}><span className="yd-stat-symbol"><Icon size={24}/></span><span className="yd-stat-data"><small>{label}</small><strong>{value}</strong><em>{detail}</em></span><ArrowRight size={16} className="yd-stat-link"/></button>;
}
function Destination({label,action}:{label:string;action:()=>void}){
 return <button type="button" className="yd-header-action" onClick={action}>{label}<ArrowRight size={15}/></button>;
}
function Empty({children}:{children:ReactNode}){return <div className="yd-queue-empty"><CheckCircle2 size={20}/>{children}</div>;}
export default function AdminDashboard({onNavigate}:{onNavigate:(page:DashboardArea)=>void}){
 const [period,setPeriod]=useState<"7"|"30">("7");
 const [queueTab,setQueueTab]=useState<"submissions"|"reports">("submissions");
 const [snapshot,setSnapshot]=useState<Snapshot|null>(null);
 const [failure,setFailure]=useState("");
 const [attempt,setAttempt]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();
  fetch("/api/admin/dashboard",{cache:"no-store",signal:controller.signal})
   .then(async response=>{
    if(!response.ok)throw new Error(response.status===401||response.status===403?"Your administrator session is unavailable.":"Unable to load dashboard data.");
    return await response.json() as Snapshot;
   })
   .then(data=>{if(!controller.signal.aborted){setSnapshot(data);setFailure("");}})
   .catch(error=>{if(!controller.signal.aborted){setSnapshot(null);setFailure(error instanceof Error?error.message:"Unable to load dashboard data.");}});
  return ()=>controller.abort();
 },[attempt]);
 const refresh=()=>{setFailure("");setSnapshot(null);setAttempt(value=>value+1);};
 if(!snapshot)return <div className="yd-dashboard"><Panel Icon={Activity} title="Platform Dashboard"><div className="yd-queue-empty" role={failure?"alert":"status"}>{failure||"Loading dashboard data…"}</div>{failure&&<Destination label="Try again" action={refresh}/>}</Panel></div>;
 const m=snapshot.metrics;
 const points=snapshot.activity.slice(-Number(period));
 const max=Math.max(1,...points.map(p=>p.count));
 const total=points.reduce((sum,p)=>sum+p.count,0);
 const pending=m.pendingChapters+m.pendingStories+m.pendingAuthorApplications;
 return <div className="yd-dashboard">
   <div className="yd-stats">
    <Stat Icon={UsersRound} label="Registered Readers" value={fmt(m.readers)} detail={fmt(m.authors)+" authors"} onClick={()=>onNavigate("users")}/>
    <Stat Icon={BookOpenText} label="Published Series" value={fmt(m.publishedSeries)} detail="Available in catalog" onClick={()=>onNavigate("series")}/>
    <Stat Icon={Layers3} label="Published Chapters" value={fmt(m.publishedChapters)} detail="Available to readers" onClick={()=>onNavigate("chapters")}/>
    <Stat Icon={CalendarClock} label="Upcoming Releases" value={fmt(m.scheduledReleases)} detail="Scheduled publications" onClick={()=>onNavigate("schedule")}/>
   </div>
   <div className="yd-main-grid">
    <Panel Icon={TrendingUp} title="Reading Engagement" description="Reading-progress records by last update" className="yd-engagement" action={<div className="yd-period" aria-label="Activity period"><button type="button" className={period==="7"?"active":""} onClick={()=>setPeriod("7")}>7 Days</button><button type="button" className={period==="30"?"active":""} onClick={()=>setPeriod("30")}>30 Days</button></div>}>
     <div className="yd-engagement-summary"><div><strong>{fmt(total)}</strong><span>Reading progress records</span></div></div>
     <div className="yd-activity-plot">
      <div className="yd-plot-axis">{[1,.75,.5,.25].map(v=><span key={v}>{fmt(Math.round(max*v))}</span>)}</div>
      <div className="yd-plot-bars" style={{gridTemplateColumns:"repeat("+points.length+",minmax(0,1fr))"}}>{points.map(point=><div className="yd-bar" key={point.date}><span style={{height:point.count/max*100+"%"}} title={day(point.date)+": "+fmt(point.count)}/></div>)}</div>
     </div>
     <div className="yd-plot-days">{points.filter((_,i)=>period==="7"||i%7===0||i===points.length-1).map(p=><span key={p.date}>{day(p.date)}</span>)}</div>
     <div className="yd-engagement-footer"><span><span className="yd-indicator"/> Recorded reading activity</span><Destination label="Explore Analytics" action={()=>onNavigate("analytics")}/></div>
    </Panel>
    <Panel Icon={ShieldCheck} title="Needs Attention" description="Items requiring an administrator decision" className="yd-queue" action={<span className="yd-alert-count">{fmt(pending+m.pendingReports)} pending</span>}>
     <div className="yd-queue-tabs"><button type="button" className={queueTab==="submissions"?"active":""} onClick={()=>setQueueTab("submissions")}><FileCheck2 size={16}/> Submissions <span>{fmt(pending)}</span></button><button type="button" className={queueTab==="reports"?"active":""} onClick={()=>setQueueTab("reports")}><ShieldAlert size={16}/> Reports <span>{fmt(m.pendingReports)}</span></button></div>
     {queueTab==="submissions"?<div className="yd-queue-list">
      {snapshot.submissions.map(s=><button type="button" className="yd-queue-entry" key={s.id} onClick={()=>onNavigate("submissions")}><span className="yd-cover"><BookOpenText size={18}/></span><span><strong>{s.title}</strong><small>{s.chapter}</small><small>{s.creator} · {local(s.updatedAt)}</small></span><ChevronRight size={17}/></button>)}
      {pending===0?<Empty>No submissions pending</Empty>:<p>{fmt(m.pendingAuthorApplications)} author applications · {fmt(m.pendingStories)} story reviews · {fmt(m.pendingChapters)} chapter reviews</p>}
     </div>:<div className="yd-review-notice"><ShieldAlert size={28}/><strong>{fmt(m.pendingReports)} content reports</strong><p>Flagged content waiting for review or an account action.</p><button type="button" onClick={()=>onNavigate("moderation")}>Open moderation queue <ArrowRight size={15}/></button></div>}
     <div className="yd-queue-footer"><Destination label={queueTab==="submissions"?"Open Submissions":"Review Moderation"} action={()=>onNavigate(queueTab==="submissions"?"submissions":"moderation")}/></div>
    </Panel>
   </div>
   <div className="yd-bottom-grid">
    <Panel Icon={CalendarClock} title="Upcoming Publications" description="Approved chapter releases" action={<Destination label="Calendar" action={()=>onNavigate("schedule")}/>}>
     <div className="yd-release-list">{snapshot.releases.map(release=><button type="button" key={release.id} className="yd-release" onClick={()=>onNavigate("schedule")}><span className="yd-date"><CalendarClock size={18}/></span><span className="yd-release-body"><strong>{release.title}</strong><small>{release.chapter}</small></span><span className="yd-release-time"><Clock3 size={12}/>{local(release.publishAt)}</span></button>)}{snapshot.releases.length===0&&<Empty>No scheduled releases</Empty>}</div>
     <span className="yd-timezone">All times follow Philippine Standard Time (UTC+8)</span>
    </Panel>
    <Panel Icon={Flame} title="Popular Stories" description="Ranked by published rating count" action={<Destination label="View Titles" action={()=>onNavigate("series")}/>}>
      <div className="yd-popular-list">{snapshot.popular.map((book,i)=><button type="button" className="yd-popular" key={book.id} onClick={()=>onNavigate("series")}><span className={"yd-rank yd-rank-"+(i+1)}>{String(i+1).padStart(2,"0")}</span><span className="yd-cover"><BookOpenText size={18}/></span><span><strong>{book.title}</strong><small>{book.format==="manga"?"Manga":"Light Novel"} · {fmt(book.ratingCount)} ratings</small></span><span className="yd-popular-score"><Star size={13} fill="currentColor"/>{book.rating}</span></button>)}{snapshot.popular.length===0&&<Empty>No rated stories yet</Empty>}</div>
    </Panel>
    <Panel Icon={Activity} title="Platform Activity" description="Latest recorded audit events" action={<Destination label="Audit Log" action={()=>onNavigate("audit")}/>}>
      <div className="yd-activity-list">{snapshot.audit.map(item=><div className="yd-event" key={item.id}><span className="yd-event-symbol"><Activity size={15}/></span><span><strong>{item.kind.replaceAll("_"," ")}</strong></span><time>{local(item.createdAt)}</time></div>)}{snapshot.audit.length===0&&<Empty>No recorded events</Empty>}</div>
    </Panel>
   </div>
   <div className="yd-system-line"><div><ShieldCheck size={18}/><span>Last synchronized</span></div><span className="yd-system">{local(snapshot.checkedAt)}</span><Destination label="Refresh" action={refresh}/></div>
 </div>;
}
