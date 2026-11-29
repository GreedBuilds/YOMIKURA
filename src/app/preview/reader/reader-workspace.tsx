"use client";
import {useState,useMemo,useRef} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {ArrowRight,BookOpenText,Bookmark,Clock3,Compass,LibraryBig,Search,Sparkles,Trash2,ChevronLeft,ChevronRight} from "lucide-react";
import type {Account} from "@/lib/auth/account-types";
import type {ReaderData,ReadingEntry} from "@/lib/reader/data";
import {formatLabel,safeCover,type Series} from "@/lib/catalog/live-types";
import {RolePreviewHeader,RolePreviewFooter,ReturnToYomikura} from "@/components/preview/role-preview-shell";
import {RoleMobileBottomNav,useMobileWorkspaceMenu} from "@/components/preview/role-mobile-navigation";
type Area="home"|"library"|"reading"|"history";
const nav=[{id:"home",label:"Overview",Icon:Compass},{id:"library",label:"My Library",Icon:LibraryBig},{id:"reading",label:"Reading Room",Icon:BookOpenText},{id:"history",label:"Reading History",Icon:Clock3}] as const;
function Cover({series}:{series:Series}){const url=safeCover(series.cover_url);return <span className="rp-cover rp-live-cover">{url?<img src={url} alt={"Cover of "+series.title} loading="lazy" referrerPolicy="no-referrer"/>:<BookOpenText size={25} aria-label="No cover available"/>}</span>}
function Empty({title,detail}:{title:string;detail:string}){return <div className="rp-panel rp-live-empty"><BookOpenText size={28}/><h3>{title}</h3><p>{detail}</p><Link href="/explore" className="rp-secondary">Explore stories <ArrowRight size={15}/></Link></div>}
function ProgressRow({entry}:{entry:ReadingEntry}){return <Link className="rp-queue-row" href={"/read/"+entry.chapter_id}><Cover series={entry.chapter.series}/><span><strong>{entry.chapter.series.title}</strong><small>Chapter {entry.chapter.chapter_number} — {entry.chapter.title}</small><small>{new Date(entry.updated_at).toLocaleDateString("en-PH",{timeZone:"Asia/Manila"})}</small><i className="rp-mini-progress"><b style={{width:entry.progress_percent+"%"}}/></i></span><em>{entry.progress_percent}%</em><ArrowRight size={15}/></Link>}
export function ReaderWorkspace({account,initial,initialArea}:{account:Account;initial:ReaderData|null;initialArea:Area}){
 const router=useRouter();
 const [area,setArea]=useState<Area>(initialArea);
 const [data,setData]=useState(initial);
 const [query,setQuery]=useState("");
 const [filter,setFilter]=useState("all");
 const [page,setPage]=useState(1);
 const [busy,setBusy]=useState("");
 const [error,setError]=useState("");
 const {mobileMenuOpen,setMobileMenuOpen,closeMobileMenu}=useMobileWorkspaceMenu();
 const main=useRef<HTMLElement>(null);
 const items=useMemo(()=> (data?.library??[]).filter(x=>(filter==="all"||x.series.format===filter)&&x.series.title.toLowerCase().includes(query.trim().toLowerCase())),[data,filter,query]);
 const pageCount=Math.max(1,Math.ceil(items.length/4));const current=Math.min(page,pageCount);
 function go(next:Area){if(next!==area){setArea(next);setPage(1);main.current?.scrollTo({top:0,behavior:"instant"});window.scrollTo({top:0,behavior:"instant"});}closeMobileMenu();}
 async function remove(id:string){
  if(busy)return;setBusy(id);setError("");
  try{const r=await fetch("/api/reader/library",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({seriesId:id})});if(!r.ok)throw Error("Unable to remove title. Please retry.");setData(v=>v?{...v,library:v.library.filter(x=>x.series_id!==id),savedCount:Math.max(0,v.savedCount-1)}:v);router.refresh();}
  catch(e){setError(e instanceof Error?e.message:"Unable to remove title");}finally{setBusy("");}
 }
 const latest=data?.history[0];
 return <div className="ym-home ym-role-preview rp-reader rp-live-workspace">
 <RolePreviewHeader role="reader" mobileMenuOpen={mobileMenuOpen} onMobileMenuToggle={()=>setMobileMenuOpen(v=>!v)}/>
 <div className="rp-workspace"><button type="button" className={"ym-workspace-scrim"+(mobileMenuOpen?" is-open":"")} onClick={closeMobileMenu} aria-label="Close Reader navigation" tabIndex={mobileMenuOpen?0:-1}/>
 <aside id="reader-mobile-navigation" className={"rp-sidebar"+(mobileMenuOpen?" is-mobile-open":"")} aria-label="Reader navigation"><div className="rp-sidebar-label">READER SPACE <span lang="ja">読書室</span></div><div className="rp-profile"><div className="rp-avatar"><BookOpenText size={22}/></div><div><strong>{account.user.name||account.user.email||"Reader"}</strong><small>Your reading space</small></div><span className="rp-profile-dot"/></div><div className="rp-sidebar-section">YOUR SPACE</div><nav className="rp-side-links">{nav.map(({id,label,Icon})=><button type="button" key={id} title={label} className={area===id?"is-active":""} aria-current={area===id?"page":undefined} onClick={()=>go(id)}><Icon size={18}/><span>{label}</span>{area===id&&<span className="rp-active-pip"/>}</button>)}<ReturnToYomikura/></nav><div className="rp-sidebar-bottom"><span className="rp-sidebar-mini-art" aria-hidden="true"/><strong>Stories stay with you.</strong><small>Your library, a chapter at a time.</small></div></aside>
 <main className="rp-main" ref={main}><div className="live-area-enter" key={area}>
 {error&&<p className="rp-panel" role="alert">{error}</p>}
 {!data?<section className="rp-panel" role="alert"><h2>Unable to load your reading space</h2><p>Your reading data could not be retrieved. Please try again.</p><button type="button" className="rp-secondary" onClick={()=>window.location.reload()}>Try again</button></section>:<>
 {area==="home"&&<><div className="rp-heading"><div><span className="rp-eyebrow">YOUR PERSONAL LIBRARY · 私の本棚</span><h1>A little more story,<br/><em>every day.</em></h1><p>Pick up where you left off, or discover a new story.</p></div><span className="rp-heading-stamp">読</span></div>
 <section className="rp-reader-hero"><div className="rp-reader-hero-copy"><span className="rp-pill rp-pill-rose"><Sparkles size={13}/> {latest?"CONTINUE READING":"YOUR NEXT STORY"}</span><h2>{latest?latest.chapter.series.title:"A world of stories awaits."}</h2><p>{latest?"Chapter "+latest.chapter.chapter_number+" — "+latest.chapter.title:"Start your library with a published story."}</p>{latest&&<div className="rp-progress-rail"><div><span>Reading progress</span><strong>{latest.progress_percent}%</strong></div><i><b style={{width:latest.progress_percent+"%"}}/></i></div>}<Link className="rp-primary" href={latest?"/read/"+latest.chapter_id:"/explore"}>{latest?"Continue chapter":"Explore stories"} <ArrowRight size={17}/></Link></div><div className="rp-reader-hero-art" aria-hidden="true"/></section>
 <div className="rp-stat-row">{[{Icon:BookOpenText,label:"In progress",value:data.inProgressCount},{Icon:Bookmark,label:"Saved titles",value:data.savedCount},{Icon:Clock3,label:"Chapters explored",value:data.historyCount}].map(({Icon,label,value})=><div className="rp-stat" key={label}><Icon size={19}/><div><strong>{value.toLocaleString()}</strong><span>{label}</span></div></div>)}</div>
 <div className="rp-section-title"><div><span className="rp-section-icon"><LibraryBig size={21}/></span><h2>From your shelf</h2></div><button type="button" className="rp-textlink" onClick={()=>go("library")}>View library <ArrowRight size={16}/></button></div>
 {data.library.length?<div className="rp-shelf-grid">{data.library.slice(0,4).map(x=><Link className="rp-shelf-card" key={x.series_id} href={"/series/"+x.series.slug}><Cover series={x.series}/><span className="rp-shelf-meta"><small>{formatLabel(x.series.format)}</small><strong>{x.series.title}</strong></span><ArrowRight size={15}/></Link>)}</div>:<Empty title="Your shelf is empty" detail="Save a story to build your personal library."/>}
 <section className="rp-panel rp-queue"><div className="rp-panel-top"><h3>Currently reading</h3><button type="button" className="rp-textlink" onClick={()=>go("history")}>History <ArrowRight size={15}/></button></div>{data.history.length?data.history.slice(0,3).map(x=><ProgressRow key={x.chapter_id} entry={x}/>):<p>No reading history yet.</p>}</section></>}
 {area==="library"&&<><div className="rp-heading"><div><span className="rp-eyebrow">YOUR COLLECTION · 本棚</span><h1>My Library</h1><p>Manage the stories you have saved.</p></div></div><div className="rp-library-toolbar"><div className="rp-tabgroup">{[["all","All titles"],["manga","Manga"],["light_novel","Light Novels"]].map(([v,label])=><button type="button" key={v} className={v===filter?"is-selected":""} aria-pressed={v===filter} onClick={()=>{setFilter(v);setPage(1)}}>{label}</button>)}</div><label className="rp-search"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}} placeholder="Search your shelf…" aria-label="Search saved stories"/></label></div>
 {items.length?<div className="rp-library-grid">{items.slice((current-1)*4,current*4).map(x=><article className="rp-library-card" key={x.series_id}><Cover series={x.series}/><div className="rp-library-info"><small>{formatLabel(x.series.format)}</small><h3>{x.series.title}</h3><p>{x.series.synopsis||"No synopsis available."}</p><div className="rp-live-actions"><Link className="rp-secondary" href={"/series/"+x.series.slug}>Open story <ArrowRight size={15}/></Link><button type="button" className="rp-secondary" disabled={!!busy} onClick={()=>void remove(x.series_id)}><Trash2 size={15}/> {busy===x.series_id?"Removing…":"Remove"}</button></div></div></article>)}</div>:<Empty title={query||filter!=="all"?"No matching saved titles":"Your library is empty"} detail="Browse the published collection to discover stories."/>}
 {pageCount>1&&<nav className="rp-library-pagination" aria-label="Library pages"><span>Page {current} of {pageCount}</span><div className="rp-library-page-controls"><button type="button" disabled={current<=1} onClick={()=>setPage(current-1)}><ChevronLeft size={15}/> Previous</button><button type="button" disabled={current>=pageCount} onClick={()=>setPage(current+1)}>Next <ChevronRight size={15}/></button></div></nav>}{data.savedCount>data.library.length&&<p>Showing the 100 most recently saved titles.</p>}</>}
 {(area==="reading"||area==="history")&&<><div className="rp-heading"><div><span className="rp-eyebrow">{area==="reading"?"READING ROOM · 閲覧室":"READING HISTORY · 履歴"}</span><h1>{area==="reading"?"Your reading room":"Reading History"}</h1><p>{area==="reading"?"Select a chapter to continue reading.":"Your recorded reading progress."}</p></div></div>{data.history.length?<section className="rp-panel">{data.history.map(x=><ProgressRow key={x.chapter_id} entry={x}/>)}</section>:<Empty title="No chapters started" detail="Open a published story to begin reading."/>}{data.historyCount>data.history.length&&<p>Showing the 100 most recent reading records.</p>}</>}
 </>}
 </div></main></div><RoleMobileBottomNav role="reader" active={area} onSelect={id=>go(id as Area)} onMore={()=>setMobileMenuOpen(true)}/><RolePreviewFooter role="reader"/></div>;
}
