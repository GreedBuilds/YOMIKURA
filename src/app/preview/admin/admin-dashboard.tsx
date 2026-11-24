"use client";

import {useState,type ReactNode} from "react";
import {
 Activity,ArrowRight,BookOpen,BookOpenText,CalendarClock,CheckCircle2,
 ChevronRight,Clock3,FileCheck2,Flame,History,Layers3,MessageSquare,
 ShieldAlert,ShieldCheck,Sparkles,Star,TrendingUp,UsersRound,
 type LucideIcon
} from "lucide-react";
import {books,type Book} from "@/lib/catalog-preview";
import "./admin-dashboard.css";

type DashboardArea="series"|"chapters"|"homepage"|"schedule"|"submissions"|"reviews"|"moderation"|"users"|"analytics"|"settings"|"audit";
type ScheduleRow={id:number;title:string;chapter:string;date:string;time:string;status:"Scheduled"|"Paused"|"Published"};
type SubmissionRow={id:number;title:string;chapter:string;creator:string;date:string;pages:number;assets:boolean;status:"Pending"|"Approved"|"Changes Requested"|"Rejected"};
type AuditRow={kind:string;text:string;at:string};
type Props={
  onNavigate:(page:DashboardArea)=>void;
  releases:ScheduleRow[];
  submissions:SubmissionRow[];
  alerts:number;
  audit:AuditRow[];
  protect:boolean;
  publishing:boolean;
};
const chart7=[34,48,58,53,75,84,97];
const chart30=[36,52,69,89];
const prettyDate=(date:string)=>new Date(date+"T12:00:00").toLocaleDateString("en-PH",{month:"short",day:"numeric"});
function Panel({Icon,title,description,action,children,className=""}:{Icon:LucideIcon;title:string;description?:string;action?:ReactNode;children:ReactNode;className?:string}){
 return <section className={"yd-panel "+className}><header className="yd-panel-header"><div className="yd-panel-heading"><Icon size={25}/><span><h2>{title}</h2>{description&&<p>{description}</p>}</span></div>{action}</header>{children}</section>;
}
function Stat({Icon,label,value,detail,onClick}:{Icon:LucideIcon;label:string;value:string;detail:string;onClick:()=>void}){
 return <button type="button" className="yd-stat" onClick={onClick}><span className="yd-stat-symbol"><Icon size={24}/></span><span className="yd-stat-data"><small>{label}</small><strong>{value}</strong><em>{detail}</em></span><ArrowRight size={16} className="yd-stat-link"/></button>;
}
function Cover({book}:{book:Book}){return <span className={"yd-cover rp-cover rp-cover--"+book.art} role="img" aria-label={book.title+" cover"}/>;}
function Destination({label,action}:{label:string;action:()=>void}){
 return <button type="button" className="yd-header-action" onClick={action}>{label}<ArrowRight size={15}/></button>;
}
export default function AdminDashboard({onNavigate,releases,submissions,alerts,audit,protect,publishing}:Props){
 const [period,setPeriod]=useState<"7"|"30">("7");
 const [queueTab,setQueueTab]=useState<"submissions"|"reports">("submissions");
 const submitted=submissions.filter(s=>s.status==="Pending");
 const upcoming=[...releases].filter(r=>r.status==="Scheduled").sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 const manga=books.filter(b=>b.type==="Manga").length;
 const novels=books.filter(b=>b.type==="Light Novel").length;
 const points=period==="7"?chart7:chart30;
 return <div className="yd-dashboard">
   <div className="yd-stats">
    <Stat Icon={UsersRound} label="Registered Readers" value="2,468" detail="Community accounts" onClick={()=>onNavigate("users")}/>
    <Stat Icon={BookOpenText} label="Published Series" value={String(books.length)} detail={manga+" manga · "+novels+" light novels"} onClick={()=>onNavigate("series")}/>
    <Stat Icon={Layers3} label="Published Chapters" value="122" detail="Available to readers" onClick={()=>onNavigate("chapters")}/>
    <Stat Icon={CalendarClock} label="Upcoming Releases" value={String(upcoming.length)} detail="Automated publishing" onClick={()=>onNavigate("schedule")}/>
   </div>
   <div className="yd-main-grid">
    <Panel Icon={TrendingUp} title="Reading Engagement" description="Reading activity across the platform" className="yd-engagement" action={<div className="yd-period" aria-label="Activity period"><button type="button" className={period==="7"?"active":""} onClick={()=>setPeriod("7")}>7 Days</button><button type="button" className={period==="30"?"active":""} onClick={()=>setPeriod("30")}>30 Days</button></div>}>
     <div className="yd-engagement-summary"><div><strong>{period==="7"?"8,426":"32,184"}</strong><span>Reading sessions</span></div><span className="yd-growth"><TrendingUp size={15}/> +12.8%</span></div>
     <div className="yd-activity-plot">
      <div className="yd-plot-axis"><span>100%</span><span>75%</span><span>50%</span><span>25%</span></div>
      <div className="yd-plot-bars" style={{gridTemplateColumns:`repeat(${points.length},minmax(0,1fr))`}}>{points.map((point,i)=><div className="yd-bar" key={i}><span style={{height:point+"%"}} title={"Activity period "+(i+1)+": "+point+"%"}/></div>)}</div>
     </div>
     <div className="yd-plot-days">{(period==="7"?["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]:["Week 1","Week 2","Week 3","Week 4"]).map(d=><span key={d}>{d}</span>)}</div>
     <div className="yd-engagement-footer"><span><span className="yd-indicator"/> Reader activity</span><Destination label="Explore Analytics" action={()=>onNavigate("analytics")}/></div>
    </Panel>
    <Panel Icon={ShieldCheck} title="Needs Attention" description="Items requiring an administrator decision" className="yd-queue" action={<span className="yd-alert-count">{submitted.length+alerts} pending</span>}>
      <div className="yd-queue-tabs"><button type="button" className={queueTab==="submissions"?"active":""} onClick={()=>setQueueTab("submissions")}><FileCheck2 size={16}/> Submissions <span>{submitted.length}</span></button><button type="button" className={queueTab==="reports"?"active":""} onClick={()=>setQueueTab("reports")}><ShieldAlert size={16}/> Reports <span>{alerts}</span></button></div>
      {queueTab==="submissions"?<div className="yd-queue-list">{submitted.slice(0,3).map(s=>{const book=books.find(b=>b.title===s.title)||books[0];return <button type="button" className="yd-queue-entry" key={s.id} onClick={()=>onNavigate("submissions")}><Cover book={book}/><span><strong>{s.title}</strong><small>{s.chapter}</small><small>{s.creator} · {s.date}</small></span><ChevronRight size={17}/></button>})}{submitted.length===0&&<div className="yd-queue-empty"><CheckCircle2 size={20}/> No submissions pending</div>}</div>:<div className="yd-review-notice"><ShieldAlert size={28}/><strong>{alerts} content reports</strong><p>Flagged content waiting for review or an account action.</p><button type="button" onClick={()=>onNavigate("moderation")}>Open moderation queue <ArrowRight size={15}/></button></div>}
      <div className="yd-queue-footer"><Destination label={queueTab==="submissions"?"Open Submissions":"Review Moderation"} action={()=>onNavigate(queueTab==="submissions"?"submissions":"moderation")}/></div>
    </Panel>
   </div>
   <div className="yd-bottom-grid">
    <Panel Icon={CalendarClock} title="Upcoming Publications" description="Approved chapter releases" action={<Destination label="Calendar" action={()=>onNavigate("schedule")}/>}>
     <div className="yd-release-list">{upcoming.slice(0,4).map(release=><button type="button" key={release.id} className="yd-release" onClick={()=>onNavigate("schedule")}><span className="yd-date"><strong>{release.date.slice(8)}</strong><small>{new Date(release.date+"T12:00").toLocaleDateString("en-PH",{month:"short"})}</small></span><span className="yd-release-body"><strong>{release.title}</strong><small>{release.chapter}</small></span><span className="yd-release-time"><Clock3 size={12}/>{release.time}</span></button>)}{upcoming.length===0&&<div className="yd-queue-empty">No scheduled releases</div>}</div>
     <span className="yd-timezone">All times follow Philippine Standard Time (UTC+8)</span>
    </Panel>
    <Panel Icon={Flame} title="Popular Stories" description="Community discovery and readership" action={<Destination label="View Titles" action={()=>onNavigate("series")}/>}>
      <div className="yd-popular-list">{[...books].sort((a,b)=>parseFloat(b.change)-parseFloat(a.change)).slice(0,4).map((book,i)=><button type="button" className="yd-popular" key={book.title} onClick={()=>onNavigate("series")}><span className={"yd-rank yd-rank-"+(i+1)}>{String(i+1).padStart(2,"0")}</span><Cover book={book}/><span><strong>{book.title}</strong><small>{book.type}</small></span><span className="yd-popular-score"><Star size={13} fill="currentColor"/>{book.rating}</span></button>)}</div>
    </Panel>
    <Panel Icon={Activity} title="Platform Activity" description="Latest publishing and community events" action={<Destination label="Audit Log" action={()=>onNavigate("audit")}/>}>
      <div className="yd-activity-list">{audit.slice(0,4).map((item,i)=><div className="yd-event" key={item.kind+i}><span className="yd-event-symbol">{item.kind==="Publishing"?<BookOpen size={15}/>:item.kind==="Scheduling"?<CalendarClock size={15}/>:item.kind==="Moderation"?<ShieldCheck size={15}/>:<Activity size={15}/>}</span><span><strong>{item.text}</strong><small>{item.kind}</small></span><time>{item.at.split("·").pop()?.trim()}</time></div>)}</div>
    </Panel>
   </div>
   <div className="yd-system-line"><div><ShieldCheck size={18}/><span>Platform Operations</span></div><span className="yd-system"><span className={publishing?"yd-status-on":"yd-status-off"}/> Scheduled publishing {publishing?"active":"paused"}</span><span className="yd-system"><span className={protect?"yd-status-on":"yd-status-off"}/> Content moderation {protect?"active":"paused"}</span><Destination label="Manage Settings" action={()=>onNavigate("settings")}/></div>
 </div>;
}
