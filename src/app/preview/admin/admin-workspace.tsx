"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {LiveSubmissions,type SubmissionRow} from "./live-submissions";
import AdminDashboard,{type DashboardSnapshot} from "./admin-dashboard";
import {LiveCatalog,LiveScheduling,LiveReviews,LiveHomepage,LiveSystem} from "./live-admin-restored";
import "./live-admin-restored.css";
import "./live-admin-theme.css";
import type {Account} from "@/lib/auth/account-types";
import {LiveWorkspace,EmptyPanel,Status,useOperation,requestJSON,type Area} from "@/components/preview/live-workspace";
export type AdminRow=SubmissionRow & {author_id?:string;external_creator?:string;import_source_url?:string;import_rights?:string;genres?:string[];updated_at?:string;id:string;series_id?:string;title?:string;slug?:string;status?:string;format?:string;body?:string;series?:{title:string;format?:string;status?:string};chapter_number?:number;pen_name?:string;bio?:string;statement?:string;portfolio_url?:string;synopsis?:string;display_name?:string;role?:string;created_at?:string;event_type?:string;actor_id?:string;target_user_id?:string;user_id?:string;stars?:number;visibility?:string;reason?:string;publish_at?:string;published_at?:string;chapter_id?:string;display_order?:number;active?:boolean};
type Row=AdminRow;
export type AdminData={snapshot:DashboardSnapshot;applications:Row[]|null;stories:Row[]|null;chapters:Row[]|null;users:Row[]|null;ratings:Row[]|null;comments:Row[]|null;reports:Row[]|null;schedules:Row[]|null;audit:Row[]|null;features:Row[]|null;failed:string[]};
type Data=AdminData;
const sections=[{id:"dashboard",label:"Dashboard"},{id:"series",label:"Titles & Series"},{id:"chapters",label:"Chapters"},{id:"homepage",label:"Homepage Manager"},{id:"schedule",label:"Scheduling"},{id:"submissions",label:"Submissions"},{id:"reviews",label:"Comments & Ratings"},{id:"moderation",label:"Moderation"},{id:"users",label:"Users"},{id:"analytics",label:"Analytics"},{id:"audit",label:"Audit Logs"},{id:"settings",label:"Settings"}] as const;
const descriptions:Partial<Record<Area,string>>={dashboard:"Manage content, users, and platform activity.",series:"Organize and manage manga and light novels.",chapters:"Manage chapter releases and organization across all series.",homepage:"Curate discovery and front-page content.",schedule:"Review chapter releases in Philippine time.",reviews:"Monitor community feedback, ratings, and reviews.",moderation:"Review reported content and safety concerns.",users:"Manage reader and creator accounts.",analytics:"Understand reading trends and publishing performance.",audit:"Review publishing, account, and moderation actions.",settings:"Keep the platform secure and consistent."};
export function AdminWorkspace({account}:{account:Account}){
 const [area,setArea]=useState<Area>("dashboard"),[data,setData]=useState<Data|null>(null),[loading,setLoading]=useState(true),[error,setError]=useState(""),[notes,setNotes]=useState<Record<string,string>>({});
 const op=useOperation();
 const [refreshing,setRefreshing]=useState(false);
 async function refresh(){if(refreshing)return;setRefreshing(true);try{await reload();setError("")}catch(e){setError(e instanceof Error?e.message:"Unable to refresh")}finally{setRefreshing(false)}}
 function navigate(v:Area){setArea(v);op.clear();}
 async function reload(){setData(await requestJSON<Data>("/api/admin/workspace"))}
 async function load(){setLoading(true);setError("");try{await reload()}catch(e){setError(e instanceof Error?e.message:"Unable to load Admin")}finally{setLoading(false)}}
 useEffect(()=>{let live=true;requestJSON<Data>("/api/admin/workspace").then(d=>{if(live)setData(d)}).catch(e=>{if(live)setError(e.message)}).finally(()=>{if(live)setLoading(false)});return()=>{live=false}},[]);
 function action(path:string,body:unknown){void op.run(async()=>{await requestJSON(path,"POST",body);await reload()})}
 const storyRow=(s:Row)=><article className="live-row" key={s.id}><div><h3>{s.title}</h3><p>{s.format==="manga"?"Manga":s.external_creator?"Classic Novel":"Light Novel"}</p>{s.external_creator&&<p>Original author: {s.external_creator}</p>}{s.import_rights&&<p>{s.import_rights}</p>}{s.import_source_url?.startsWith("https://")&&<a href={s.import_source_url} target="_blank" rel="noopener noreferrer">Source edition</a>}<p>{s.synopsis}</p><Status value={s.status||"unknown"}/></div><div className="live-actions">{s.status==="in_review"&&<><button className="rp-primary" disabled={op.busy} onClick={()=>action("/api/admin/stories/"+s.id+"/review",{decision:"published"})}>Publish story</button><button className="rp-secondary" disabled={op.busy} onClick={()=>action("/api/admin/stories/"+s.id+"/review",{decision:"rejected"})}>Reject</button></>}{s.status==="published"&&<Link href={"/series/"+s.slug} className="rp-secondary">View story</Link>}</div></article>;
 const chapterRow=(c:Row)=><article className="live-row" key={c.id}><div><h3>{c.series?.title} · Chapter {c.chapter_number} — {c.title}</h3><Status value={c.status||"unknown"}/><details><summary>Review chapter content</summary><p className="live-review-body">{c.body||"No text content."}</p></details>{c.status==="pending_review"&&<label>Review note<input className="live-select" maxLength={2000} value={notes[c.id]||""} onChange={e=>setNotes(v=>({...v,[c.id]:e.target.value}))}/></label>}</div><div className="live-actions">{c.status==="pending_review"&&["approved","changes_requested","rejected"].map(decision=><button className={decision==="approved"?"rp-primary":"rp-secondary"} disabled={op.busy||(decision==="approved"&&(c.series?.format!=="light_novel"||!c.body?.trim()))} key={decision} onClick={()=>action("/api/admin/chapters/"+c.id+"/review",{decision,note:notes[c.id]||""})}>{decision.replaceAll("_"," ")}</button>)}{c.status==="approved"&&<button className="rp-primary" disabled={op.busy||c.series?.status!=="published"||c.series?.format!=="light_novel"||!c.body?.trim()} onClick={()=>action("/api/workflow",{action:"publish_chapter",id:c.id})}>Publish chapter now</button>}{c.status==="published"&&data?.stories?.some(s=>s.id===c.series_id&&s.slug)&&<Link href={"/series/"+data.stories.find(s=>s.id===c.series_id)?.slug} className="rp-secondary">View title</Link>}</div></article>;
 return <LiveWorkspace account={account} role="admin" sections={[...sections]} active={area} onSelect={navigate}>{area!=="submissions"&&<header className="ya-page-heading"><div><h1>{sections.find(s=>s.id===area)?.label||"Dashboard"}</h1><p>{descriptions[area]||"Manage platform records."}</p></div></header>}
 {op.message&&<p className={"live-notice"+(op.failed?" live-error":"")} role={op.failed?"alert":"status"}>{op.message}</p>}
 {loading?<EmptyPanel text="Loading Admin Console…"/>:error||!data?<div className="rp-panel" role="alert">{error||"Data unavailable"} <button className="rp-secondary" onClick={()=>void load()}>Try again</button></div>:<>
 {data.failed.length>0&&<p className="live-notice" role="alert">Unavailable data: {data.failed.join(", ")}. <button className="rp-secondary" onClick={()=>void load()}>Retry</button></p>}
 {(area==="dashboard"||area==="analytics")&&<AdminDashboard snapshot={data.snapshot} onNavigate={navigate} onRefresh={()=>void refresh()} refreshing={refreshing} analyticsOnly={area==="analytics"}/>}
 {area==="series"&&<LiveCatalog kind="series" data={data} render={storyRow} onNavigate={navigate}/>}
 {area==="chapters"&&<LiveCatalog kind="chapters" data={data} render={chapterRow} onNavigate={navigate}/>}
 {area==="submissions"&&<LiveSubmissions applications={data.applications} stories={data.stories} chapters={data.chapters} busy={op.busy} onDecision={(id,decision)=>action("/api/admin/author-applications/"+id+"/review",{decision})} renderStory={storyRow} renderChapter={chapterRow}/> }
 {area==="reviews"&&<LiveReviews data={data}/>}
 {area==="schedule"&&<LiveScheduling data={data}/>}
 {area==="homepage"&&<LiveHomepage data={data}/>}
 {(area==="users"||area==="moderation"||area==="audit"||area==="settings")&&<LiveSystem area={area} data={data}/>}
 </>}</LiveWorkspace>
}
