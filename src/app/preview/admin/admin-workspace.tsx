"use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowDown, ArrowLeftRight, ArrowRight, ArrowUp, BarChart3, Bell,
  BookOpenText, CalendarClock, CalendarDays, Check, CheckCircle2, ChevronRight,
  Clock3, Compass, Eye, FileCheck2, FileText, Filter, Flame, Flag, History,
  Layers3, LayoutDashboard, MessageSquareText, MoreHorizontal, Plus, Search,
  Settings2, ShieldAlert, ShieldCheck, SlidersHorizontal, Sparkles, Star,
  TrendingUp, UsersRound, WandSparkles, X
} from "lucide-react";
import { RolePreviewHeader, RolePreviewFooter, ReturnToYomikura } from "@/components/preview/role-preview-shell";
import { books, genres, type Book } from "@/lib/catalog-preview";
import "../role-preview.css";
import "./admin.css";

type Area = "overview" | "homepage" | "catalog" | "chapters" | "schedule" | "submissions" | "reviews" | "moderation" | "members" | "settings" | "audit";
type HomeTab = "featured" | "categories" | "trending" | "community";
type ModTab = "queue" | "warnings" | "suspended";
type Review = {id:number; user:string;title:string;body:string;rating:number;date:string;status:"Published"|"Flagged"|"Removed"};
type Member = {name:string;role:string;joined:string;warnings:number;status:"Active"|"Restricted"|"Suspended"|"Banned";until?:string};
type Submission = {id:number;title:string;chapter:string;author:string;submitted:string;status:"Pending"|"Approved"|"Changes requested"};
type Release = {id:number;title:string;chapter:string;date:string;time:string;status:"Scheduled"|"Paused"|"Published"};
const navigation: {group:string;items:{id:Area;label:string;Icon:typeof LayoutDashboard}[]}[] = [
  {group:"WORKSPACE",items:[{id:"overview",label:"Overview",Icon:LayoutDashboard},{id:"homepage",label:"Homepage Manager",Icon:Compass},{id:"audit",label:"Activity Log",Icon:History}]},
  {group:"PUBLISHING",items:[{id:"catalog",label:"Titles & Series",Icon:Layers3},{id:"chapters",label:"Chapters",Icon:BookOpenText},{id:"schedule",label:"Publishing Calendar",Icon:CalendarDays},{id:"submissions",label:"Submissions",Icon:FileCheck2}]},
  {group:"COMMUNITY",items:[{id:"reviews",label:"Reviews & Ratings",Icon:Star},{id:"moderation",label:"Moderation",Icon:ShieldCheck},{id:"members",label:"Members",Icon:UsersRound}]},
  {group:"SYSTEM",items:[{id:"settings",label:"Settings",Icon:Settings2}]}
];
const pageMeta:Record<Area,{title:string;subtitle:string;eyebrow:string}> = {
  overview:{title:"Overview",subtitle:"Your publishing platform at a glance.",eyebrow:"CONTROL CENTER"},
  homepage:{title:"Homepage Manager",subtitle:"Curate discovery, featured stories, and community highlights.",eyebrow:"SITE EXPERIENCE"},
  catalog:{title:"Titles & Series",subtitle:"Organize the manga and light novels in your collection.",eyebrow:"CONTENT LIBRARY"},
  chapters:{title:"Chapters",subtitle:"Keep every release organized and easy to find.",eyebrow:"PUBLISHING"},
  schedule:{title:"Publishing Calendar",subtitle:"Plan releases once and let the schedule do the rest.",eyebrow:"AUTOMATED PUBLISHING"},
  submissions:{title:"Submissions",subtitle:"Review new chapters and creator requests in one place.",eyebrow:"EDITORIAL DESK"},
  reviews:{title:"Reviews & Ratings",subtitle:"See how readers are responding to their favorite stories.",eyebrow:"COMMUNITY"},
  moderation:{title:"Moderation",subtitle:"Automatic protection with oversight when it matters.",eyebrow:"TRUST & SAFETY"},
  members:{title:"Members",subtitle:"Find accounts, manage warnings, and handle restrictions.",eyebrow:"PEOPLE"},
  settings:{title:"Settings",subtitle:"Keep the platform comfortable, secure, and consistent.",eyebrow:"PLATFORM"},
  audit:{title:"Activity Log",subtitle:"A clear record of publishing and moderation decisions.",eyebrow:"ACCOUNTABILITY"}
};
const originalReviews:Review[] = [
  {id:1,user:"Reader 014",title:"The Sakura Archive",body:"The quiet library scene was beautifully written. Looking forward to the next chapter.",rating:5,date:"Nov 23, 2026",status:"Published"},
  {id:2,user:"Reader 028",title:"Echoes of the Last Library",body:"A thoughtful opening with wonderful atmosphere and pacing.",rating:4,date:"Nov 22, 2026",status:"Published"},
  {id:3,user:"Reader 006",title:"After School, Still You",body:"Loved the festival chapter and the character development.",rating:5,date:"Nov 21, 2026",status:"Published"},
  {id:4,user:"Reader 039",title:"Nightbound Contract",body:"This discussion needs a closer look before it is shown to readers.",rating:2,date:"Nov 21, 2026",status:"Flagged"}
];
const initialMembers:Member[] = [
  {name:"Reader 014",role:"Reader",joined:"Nov 18, 2026",warnings:0,status:"Active"},
  {name:"Creator 002",role:"Author",joined:"Nov 16, 2026",warnings:0,status:"Active"},
  {name:"Reader 028",role:"Reader",joined:"Nov 14, 2026",warnings:1,status:"Active"},
  {name:"Reader 039",role:"Reader",joined:"Nov 12, 2026",warnings:2,status:"Restricted"},
  {name:"Reader 052",role:"Reader",joined:"Nov 09, 2026",warnings:3,status:"Suspended",until:"Dec 01, 2026"},
  {name:"Moderator 001",role:"Moderator",joined:"Nov 02, 2026",warnings:0,status:"Active"}
];
const initialSubmissions:Submission[] = [
  {id:1,title:"The Sakura Archive",chapter:"Chapter 43 — The Lantern Path",author:"Creator 002",submitted:"Nov 24, 2026",status:"Pending"},
  {id:2,title:"Echoes of the Last Library",chapter:"Volume 2, Chapter 8",author:"Creator 008",submitted:"Nov 23, 2026",status:"Pending"},
  {id:3,title:"Blue Summer Letters",chapter:"Chapter 28 — A New Season",author:"Creator 014",submitted:"Nov 22, 2026",status:"Changes requested"}
];
const initialReleases:Release[] = [
  {id:1,title:"The Sakura Archive",chapter:"Chapter 43 — The Lantern Path",date:"2026-11-27",time:"18:00",status:"Scheduled"},
  {id:2,title:"Echoes of the Last Library",chapter:"Volume 2, Chapter 8",date:"2026-11-29",time:"12:00",status:"Scheduled"},
  {id:3,title:"After School, Still You",chapter:"Chapter 25 — First Snow",date:"2026-12-02",time:"19:30",status:"Scheduled"}
];
const plot = [40,52,48,64,58,77,72];
const heroArt:Record<string,string> = {
  "The Sakura Archive":"/art/yomikura-hero-light.webp",
  "Nightbound Contract":"/art/yomikura-hero-dark.webp",
  "Echoes of the Last Library":"/art/auth-washi.webp"
};
function Cover({book}:{book:Book}) {
  return <span role="img" aria-label={"Cover artwork: "+book.title} className={"rp-cover rp-cover--"+book.art}/>;
}
function Pill({children,tone="neutral"}:{children:React.ReactNode;tone?:"neutral"|"green"|"amber"|"red"|"violet"}) {
  return <span className={"ac-pill ac-pill--"+tone}>{children}</span>;
}
function SectionHead({kicker,title,action}:{kicker?:string;title:string;action?:React.ReactNode}) {
  return <div className="ac-section-head"><div>{kicker&&<span className="ac-kicker">{kicker}</span>}<h2>{title}</h2></div>{action}</div>;
}
function FormattedDate({date}:{date:string}) {
  return <time dateTime={date}>{new Date(date+"T12:00:00").toLocaleDateString("en-PH",{month:"short",day:"numeric",year:"numeric"})}</time>;
}
function Empty({label}:{label:string}) {return <div className="ac-empty"><Search size={24}/><span>{label}</span></div>;}

export default function AdminWorkspace(){
  const [area,setArea]=useState<Area>("overview");
  const [homeTab,setHomeTab]=useState<HomeTab>("featured");
  const [modTab,setModTab]=useState<ModTab>("queue");
  const [period,setPeriod]=useState<"7d"|"30d">("7d");
  const [query,setQuery]=useState("");
  const [format,setFormat]=useState<"all"|"Manga"|"Light Novel">("all");
  const [featured,setFeatured]=useState<string[]>(["The Sakura Archive","Nightbound Contract","Echoes of the Last Library"]);
  const [selectedFeature,setSelectedFeature]=useState("The Sakura Archive");
  const [selectedTitle,setSelectedTitle]=useState<string|null>(null);
  const [categories,setCategories]=useState(genres.map(g=>({name:g.name,jp:g.jp,visible:true})));
  const [newCategory,setNewCategory]=useState("");
  const [trendWindow,setTrendWindow]=useState<"7d"|"30d">("7d");
  const [excluded,setExcluded]=useState<string[]>([]);
  const [communityVisible,setCommunityVisible]=useState(true);
  const [reviews,setReviews]=useState<Review[]>(originalReviews);
  const [members,setMembers]=useState<Member[]>(initialMembers);
  const [memberAction,setMemberAction]=useState<string|null>(null);
  const [suspendLength,setSuspendLength]=useState("7 days");
  const [suspendReason,setSuspendReason]=useState("Repeated community violations");
  const [submissions,setSubmissions]=useState<Submission[]>(initialSubmissions);
  const [releases,setReleases]=useState<Release[]>(initialReleases);
  const [releaseTitle,setReleaseTitle]=useState("The Sakura Archive");
  const [releaseChapter,setReleaseChapter]=useState("Chapter 44");
  const [releaseDate,setReleaseDate]=useState("2026-12-04");
  const [releaseTime,setReleaseTime]=useState("18:00");
  const [autoReview,setAutoReview]=useState(true);
  const [autoWarnings,setAutoWarnings]=useState(true);
  const [autoRestrictions,setAutoRestrictions]=useState(true);
  const [density,setDensity]=useState<"comfortable"|"compact">("comfortable");
  const [message,setMessage]=useState("");
  const [activity,setActivity]=useState([
    "Publishing schedule updated · Nov 24, 2026",
    "Reader 052 · Account restricted · Nov 23, 2026",
    "The Sakura Archive · Featured title selected · Nov 22, 2026",
    "Reader 028 · Warning issued · Nov 22, 2026"
  ]);
  const filteredBooks=useMemo(()=>books.filter(b=>
    (format==="all"||b.type===format)&&
    (b.title+" "+b.jp+" "+b.tags.join(" ")).toLowerCase().includes(query.toLowerCase())
  ),[format,query]);
  const currentFeature=books.find(b=>b.title===selectedFeature)||books[5];
  const pending=submissions.filter(s=>s.status==="Pending").length;
  const flagged=reviews.filter(r=>r.status==="Flagged").length;
  const suspended=members.filter(m=>m.status==="Suspended"||m.status==="Banned").length;
  const sortedReleases=[...releases].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const trending=[...books].filter(b=>!excluded.includes(b.title)).sort((a,b)=>Number.parseFloat(b.change)-Number.parseFloat(a.change)).slice(0,5);
  const activeMember=members.find(m=>m.name===memberAction);
  const changeArea=(next:Area)=>{setArea(next);setQuery("");setSelectedTitle(null);setMessage("");window.scrollTo({top:0,behavior:"instant" as ScrollBehavior});};
  const record=(action:string)=>{setActivity(prev=>[action+" · Nov 24, 2026",...prev].slice(0,20));setMessage(action);};
  const moveFeature=(title:string,dir:number)=>{
    const index=featured.indexOf(title),target=index+dir;
    if(target<0||target>=featured.length)return;
    const next=[...featured];[next[index],next[target]]=[next[target],next[index]];setFeatured(next);record("Featured order updated");
  };
  const addCategory=()=>{
    const name=newCategory.trim();
    if(!name||categories.some(g=>g.name.toLowerCase()===name.toLowerCase()))return;
    setCategories(prev=>[...prev,{name,jp:"",visible:true}]);setNewCategory("");record(name+" added to categories");
  };
  const toggleReview=(id:number,status:Review["status"])=>{
    setReviews(prev=>prev.map(r=>r.id===id?{...r,status}:r));
    record("Review "+(status==="Published"?"restored":status==="Removed"?"removed":"flagged"));
  };
  const resolveSubmission=(id:number,status:Submission["status"])=>{
    setSubmissions(prev=>prev.map(s=>s.id===id?{...s,status}:s));
    record(status==="Approved"?"Submission approved":"Changes requested");
  };
  const addRelease=()=>{
    if(!releaseTitle||!releaseChapter.trim()||!releaseDate||!releaseTime)return;
    setReleases(prev=>[...prev,{id:Math.max(0,...prev.map(r=>r.id))+1,title:releaseTitle,chapter:releaseChapter.trim(),date:releaseDate,time:releaseTime,status:"Scheduled"}]);
    record("Chapter added to publishing calendar");
  };
  const toggleRelease=(id:number)=>{
    setReleases(prev=>prev.map(r=>r.id===id?{...r,status:r.status==="Paused"?"Scheduled":"Paused"}:r));
    record("Publishing schedule updated");
  };
  const applyRestriction=()=>{
    if(!memberAction)return;
    const nextStatus:Member["status"]=suspendLength==="Permanent"?"Banned":"Suspended";
    setMembers(prev=>prev.map(m=>m.name===memberAction?{...m,status:nextStatus,until:suspendLength==="Permanent"?undefined:suspendLength}:m));
    record(memberAction+" · "+nextStatus.toLowerCase()+" · "+suspendReason);setMemberAction(null);
  };
  const restoreMember=(name:string)=>{
    setMembers(prev=>prev.map(m=>m.name===name?{...m,status:"Active",until:undefined}:m));
    record(name+" · Access restored");setMemberAction(null);
  };
  const metric=(label:string,value:string,detail:string,Icon:typeof LayoutDashboard,go:Area)=>(
    <button type="button" className="ac-metric" onClick={()=>changeArea(go)} key={label}>
      <span className="ac-metric-top">{label}<Icon size={19}/></span>
      <strong>{value}</strong><small>{detail}<ArrowRight size={13}/></small>
    </button>
  );
  const upcoming=(limit:number)=>sortedReleases.filter(r=>r.status!=="Published").slice(0,limit).map(r=>
    <div className="ac-release-row" key={r.id}>
      <span className="ac-release-day"><b>{r.date.slice(8,10)}</b><small>{new Date(r.date+"T12:00:00").toLocaleDateString("en-PH",{month:"short"})}</small></span>
      <div className="ac-release-copy"><strong>{r.title}</strong><small>{r.chapter}</small></div>
      <div className="ac-release-time"><span>{r.time} PHT</span><Pill tone={r.status==="Paused"?"amber":"green"}>{r.status}</Pill></div>
      {area==="schedule"&&<button className="ac-icon-button" type="button" title={r.status==="Paused"?"Resume schedule":"Pause schedule"} aria-label={r.status==="Paused"?"Resume schedule":"Pause schedule"} onClick={()=>toggleRelease(r.id)}><ArrowLeftRight size={16}/></button>}
    </div>
  );
  return <div className={"ym-home ym-role-preview rp-admin ac-root "+(density==="compact"?"ac-compact":"")}>
    <RolePreviewHeader role="admin"/>
    <div className="rp-workspace">
      <aside className="rp-sidebar ac-sidebar" aria-label="Admin navigation">
        <div className="ac-side-intro"><span className="ac-side-symbol"><ShieldCheck size={21}/></span><div><strong>Admin Workspace</strong><small>Yomikura Control Center</small></div></div>
        <nav className="ac-side-nav">
          {navigation.map(group=><div className="ac-nav-group" key={group.group}>
            <span className="ac-nav-title">{group.group}</span>
            {group.items.map(({id,label,Icon})=><button type="button" key={id} className={"ac-nav-link "+(area===id?"is-active":"")} aria-current={area===id?"page":undefined} onClick={()=>changeArea(id)}>
              <Icon size={17}/><span>{label}</span>{id==="submissions"&&pending>0&&<i className="ac-nav-count">{pending}</i>}{id==="moderation"&&flagged>0&&<i className="ac-nav-count">{flagged}</i>}
            </button>)}
          </div>)}
          <ReturnToYomikura/>
        </nav>
        <div className="ac-side-foot"><span className="ac-status-dot"/> Platform management <small>Philippine Standard Time</small></div>
      </aside>
      <main className="rp-main rp-admin-main ac-main" id="main-content">
        <div className="ac-page-top">
          <div><span className="ac-kicker">{pageMeta[area].eyebrow} <span lang="ja">· 管理画面</span></span><h1>{pageMeta[area].title}</h1><p>{pageMeta[area].subtitle}</p></div>
          <div className="ac-page-actions"><span className="ac-date-chip"><CalendarDays size={15}/> Nov 24, 2026</span><span className="ac-time-chip">PHT · UTC+8</span></div>
        </div>
        {message&&<div className="ac-notice" role="status"><CheckCircle2 size={17}/><span>{message}</span><button type="button" onClick={()=>setMessage("")} aria-label="Dismiss notification"><X size={16}/></button></div>}

        {area==="overview"&&<>
          <div className="ac-metrics">
            {metric("Published titles",String(books.length),"Across manga and light novels",Layers3,"catalog")}
            {metric("Upcoming releases",String(releases.filter(r=>r.status==="Scheduled").length),"Ready on publishing calendar",CalendarClock,"schedule")}
            {metric("Pending submissions",String(pending),"Awaiting editorial approval",FileCheck2,"submissions")}
            {metric("Moderation alerts",String(flagged),"Items needing review",ShieldAlert,"moderation")}
          </div>
          <div className="ac-two-column">
            <section className="ac-card ac-chart-card">
              <SectionHead kicker="PLATFORM ENGAGEMENT" title="Reading activity" action={<div className="ac-segment"><button type="button" className={period==="7d"?"is-active":""} onClick={()=>setPeriod("7d")}>7 days</button><button type="button" className={period==="30d"?"is-active":""} onClick={()=>setPeriod("30d")}>30 days</button></div>}/>
              <div className="ac-chart-number"><strong>{period==="7d"?"8,426":"32,184"}</strong><span>Reading sessions</span><Pill tone="green"><TrendingUp size={13}/> +12.8%</Pill></div>
              <div className="ac-bars" role="img" aria-label="Reading activity across seven periods">{plot.map((v,i)=><div className="ac-bar-col" key={i}><span style={{height:(period==="7d"?v:Math.min(100,v+6+(i%3)*5))+"%"}}/><small>{period==="7d"?["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]:"W"+(i+1)}</small></div>)}</div>
            </section>
            <section className="ac-card ac-priority-card">
              <SectionHead kicker="NEEDS ATTENTION" title="Your priority queue" action={<Pill tone="amber">{pending+flagged} items</Pill>}/>
              <button type="button" className="ac-task" onClick={()=>changeArea("submissions")}><span className="ac-task-icon"><FileCheck2 size={19}/></span><span><strong>Publication requests</strong><small>{pending} chapters awaiting approval</small></span><ArrowRight size={17}/></button>
              <button type="button" className="ac-task" onClick={()=>changeArea("moderation")}><span className="ac-task-icon"><ShieldAlert size={19}/></span><span><strong>Community reports</strong><small>{flagged} item requiring a decision</small></span><ArrowRight size={17}/></button>
              <button type="button" className="ac-task" onClick={()=>changeArea("members")}><span className="ac-task-icon"><UsersRound size={19}/></span><span><strong>Account restrictions</strong><small>{suspended} accounts currently suspended</small></span><ArrowRight size={17}/></button>
              <div className="ac-automation-note"><ShieldCheck size={17}/><div><strong>Automatic moderation</strong><small>Warnings and content screening enabled</small></div><Pill tone="green">Active</Pill></div>
            </section>
          </div>
          <div className="ac-two-column">
            <section className="ac-card"><SectionHead kicker="EDITORIAL CALENDAR" title="Upcoming chapters" action={<button type="button" className="ac-link" onClick={()=>changeArea("schedule")}>View calendar <ArrowRight size={15}/></button>}/>{upcoming(3)}</section>
            <section className="ac-card"><SectionHead kicker="HOMEPAGE HIGHLIGHTS" title="Featured collection" action={<button type="button" className="ac-link" onClick={()=>{changeArea("homepage");setHomeTab("featured")}}>Manage homepage <ArrowRight size={15}/></button>}/>
              {featured.slice(0,3).map((title,i)=>{const book=books.find(b=>b.title===title)||books[0];return <div className="ac-feature-mini" key={title}><Cover book={book}/><span><strong>{title}</strong><small>Position {String(i+1).padStart(2,"0")} · Featured</small></span><Pill tone="violet">#{i+1}</Pill></div>;})}
            </section>
          </div>
        </>}

        {area==="homepage"&&<>
          <div className="ac-section-tabs" role="tablist" aria-label="Homepage sections">
            {([["featured","Featured Stories"],["categories","Categories"],["trending","Trending"],["community","Community & Ratings"]] as const).map(([id,label])=><button type="button" role="tab" aria-selected={homeTab===id} className={homeTab===id?"is-active":""} key={id} onClick={()=>setHomeTab(id)}>{label}</button>)}
          </div>
          {homeTab==="featured"&&<div className="ac-manager-grid">
            <section className="ac-card"><SectionHead kicker="FRONT PAGE" title="Featured carousel" action={<Pill tone="green">{featured.length} active</Pill>}/>
              <p className="ac-muted">Choose which stories readers see first. Arrange the carousel using the controls below.</p>
              <div className="ac-feature-stack">{featured.map((title,i)=>{const book=books.find(b=>b.title===title)||books[0];return <div className={"ac-feature-item "+(selectedFeature===title?"is-selected":"")} key={title}>
                <button type="button" className="ac-feature-pick" onClick={()=>setSelectedFeature(title)}><span className="ac-order">{String(i+1).padStart(2,"0")}</span><Cover book={book}/><span><strong>{title}</strong><small>{book.type} · {book.tags.slice(0,2).join(" / ")}</small></span></button>
                <div className="ac-order-actions"><button type="button" title="Move up" aria-label={"Move "+title+" up"} disabled={i===0} onClick={()=>moveFeature(title,-1)}><ArrowUp size={15}/></button><button type="button" title="Move down" aria-label={"Move "+title+" down"} disabled={i===featured.length-1} onClick={()=>moveFeature(title,1)}><ArrowDown size={15}/></button><button type="button" title="Remove from featured" aria-label={"Remove "+title+" from featured"} onClick={()=>{setFeatured(prev=>prev.filter(t=>t!==title));record("Featured collection updated")}}><X size={15}/></button></div>
              </div>})}</div>
              <label className="ac-field"><span>Add a story to featured</span><select value="" onChange={e=>{if(e.target.value){setFeatured(prev=>[...prev,e.target.value]);setSelectedFeature(e.target.value);record("Featured collection updated")}}}><option value="">Choose a title</option>{books.filter(b=>!featured.includes(b.title)).map(b=><option key={b.title} value={b.title}>{b.title}</option>)}</select></label>
            </section>
            <section className="ac-card ac-feature-inspector"><SectionHead kicker="LIVE LAYOUT" title="Featured appearance"/>
              <div className="ac-hero-look" style={{backgroundImage:"linear-gradient(90deg,rgba(20,14,31,.90) 0%,rgba(28,18,40,.55) 65%,rgba(27,18,38,.15)),url('"+(heroArt[currentFeature.title]||"/art/home-hero-dark.webp")+"')"}}>
                <span>FEATURED · 注目作品</span><h3>{currentFeature.title}</h3><p>{currentFeature.jp}</p><small>{currentFeature.type} · {currentFeature.tags.join(" / ")}</small><div className="ac-hero-button">Start Reading <ArrowRight size={13}/></div>
              </div>
              <div className="ac-detail-row"><span>Homepage placement</span><strong>Featured carousel</strong></div><div className="ac-detail-row"><span>Order</span><strong>{Math.max(1,featured.indexOf(selectedFeature)+1)} / {featured.length}</strong></div><div className="ac-detail-row"><span>Story format</span><strong>{currentFeature.type}</strong></div>
            </section>
          </div>}
          {homeTab==="categories"&&<div className="ac-manager-grid">
            <section className="ac-card"><SectionHead kicker="DISCOVERY" title="Categories & genres" action={<Pill>{categories.filter(c=>c.visible).length} visible</Pill>}/>
              <div className="ac-category-list">{categories.map(g=><div className="ac-category-row" key={g.name}><span className="ac-cat-mark"><Layers3 size={17}/></span><div><strong>{g.name}</strong><small lang="ja">{g.jp||"ジャンル"}</small></div><button type="button" className={"ac-toggle "+(g.visible?"is-on":"")} role="switch" aria-checked={g.visible} aria-label={"Show "+g.name} onClick={()=>{setCategories(prev=>prev.map(c=>c.name===g.name?{...c,visible:!c.visible}:c));record(g.name+" visibility updated")}}><span/></button></div>)}</div>
              <div className="ac-inline-field"><input aria-label="New category name" placeholder="New category name" value={newCategory} onChange={e=>setNewCategory(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")addCategory()}}/><button type="button" className="ac-primary" disabled={!newCategory.trim()} onClick={addCategory}><Plus size={15}/> Add category</button></div>
            </section>
            <section className="ac-card"><SectionHead kicker="HOMEPAGE GRID" title="Category visibility"/><p className="ac-muted">Visible genres appear in the homepage category section and discovery filters.</p><div className="ac-category-preview">{categories.filter(c=>c.visible).map(c=><span key={c.name}><Layers3 size={20}/><strong>{c.name}</strong><small lang="ja">{c.jp}</small></span>)}</div></section>
          </div>}
          {homeTab==="trending"&&<div className="ac-manager-grid">
            <section className="ac-card"><SectionHead kicker="READER DISCOVERY" title="Trending rankings" action={<Pill tone="green"><Activity size={13}/> Automatic</Pill>}/>
              <div className="ac-segment ac-window-switch"><button type="button" className={trendWindow==="7d"?"is-active":""} onClick={()=>setTrendWindow("7d")}>Past 7 days</button><button type="button" className={trendWindow==="30d"?"is-active":""} onClick={()=>setTrendWindow("30d")}>Past 30 days</button></div>
              <div className="ac-ranking">{trending.map((b,i)=><div className="ac-ranking-row" key={b.title}><span className={"ac-rank ac-rank-"+(i+1)}>{String(i+1).padStart(2,"0")}</span><Cover book={b}/><div><strong>{b.title}</strong><small>{b.type} · {b.tags.join(" / ")}</small></div><span className="ac-trend-rise"><TrendingUp size={14}/> {b.change}</span></div>)}</div>
            </section>
            <section className="ac-card"><SectionHead kicker="RANKING RULES" title="Automated discovery"/><p className="ac-muted">Trending is based on readership, completion, new follows, ratings, and recent activity. Administrators can exclude individual titles from promotion.</p>
              <div className="ac-info-strip"><Flame size={18}/><span><strong>Engagement-based ranking</strong><small>Refreshed automatically</small></span></div>
              <label className="ac-field"><span>Exclude a title from trending</span><select value="" onChange={e=>{if(e.target.value){setExcluded(prev=>[...prev,e.target.value]);record("Trending exclusions updated")}}}><option value="">Choose a title</option>{books.filter(b=>!excluded.includes(b.title)).map(b=><option value={b.title} key={b.title}>{b.title}</option>)}</select></label>
              {excluded.map(title=><div className="ac-exclusion" key={title}><span>{title}</span><button type="button" aria-label={"Remove trending exclusion for "+title} onClick={()=>{setExcluded(prev=>prev.filter(t=>t!==title));record("Trending exclusions updated")}}><X size={15}/></button></div>)}
            </section>
          </div>}
          {homeTab==="community"&&<div className="ac-manager-grid">
            <section className="ac-card"><SectionHead kicker="READER VOICES" title="Community & Ratings" action={<Pill tone="green">Aggregated ratings</Pill>}/>
              <div className="ac-community-score"><Star size={28} fill="currentColor"/><strong>4.8</strong><span>out of 5 · Story ratings</span></div>
              <div className="ac-info-strip"><ShieldCheck size={19}/><span><strong>Ratings come from readers</strong><small>Community scores are not manually edited by administrators</small></span></div>
              <div className="ac-section-head ac-subheading"><h3>Featured reviews</h3><button type="button" className="ac-link" onClick={()=>changeArea("reviews")}>All reviews <ArrowRight size={14}/></button></div>
              {reviews.filter(r=>r.status==="Published").slice(0,2).map(r=><div className="ac-quote" key={r.id}><span>{"★".repeat(r.rating)}</span><p>{r.body}</p><small>{r.user} · {r.title}</small></div>)}
            </section>
            <section className="ac-card"><SectionHead kicker="SECTION SETTINGS" title="Homepage visibility"/><div className="ac-setting-line"><div><strong>Community & Ratings section</strong><small>Show aggregated scores and community participation.</small></div><button type="button" className={"ac-toggle "+(communityVisible?"is-on":"")} role="switch" aria-checked={communityVisible} aria-label="Show community section" onClick={()=>{setCommunityVisible(!communityVisible);record("Community section visibility updated")}}><span/></button></div><div className="ac-detail-row"><span>Section status</span><Pill tone={communityVisible?"green":"amber"}>{communityVisible?"Visible":"Hidden"}</Pill></div><div className="ac-detail-row"><span>Rating source</span><strong>Reader reviews</strong></div><div className="ac-detail-row"><span>Protection</span><strong>Automatic moderation</strong></div></section>
          </div>}
        </>}

        {(area==="catalog"||area==="chapters")&&<>
          <div className="ac-toolbar"><div className="ac-segment"><button type="button" className={format==="all"?"is-active":""} onClick={()=>setFormat("all")}>All titles</button><button type="button" className={format==="Manga"?"is-active":""} onClick={()=>setFormat("Manga")}>Manga</button><button type="button" className={format==="Light Novel"?"is-active":""} onClick={()=>setFormat("Light Novel")}>Light Novel</button></div><label className="ac-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search titles or genres" aria-label="Search titles or genres"/></label></div>
          <section className="ac-card"><SectionHead kicker="COLLECTION" title={area==="catalog"?"All series":"Chapter library"} action={<Pill>{filteredBooks.length} titles</Pill>}/>
            <div className="ac-table-scroll"><table className="ac-table"><thead><tr><th>Series</th><th>Format</th><th>{area==="catalog"?"Genres":"Latest chapter"}</th><th>Rating</th><th>Action</th></tr></thead><tbody>{filteredBooks.map(book=><tr key={book.title}><td><span className="ac-table-title"><Cover book={book}/><span><strong>{book.title}</strong><small lang="ja">{book.jp}</small></span></span></td><td>{book.type}</td><td>{area==="catalog"?book.tags.join(" · "):book.chapter}</td><td><span className="ac-stars"><Star size={14} fill="currentColor"/> {book.rating}</span></td><td><button type="button" className="ac-link" onClick={()=>setSelectedTitle(selectedTitle===book.title?null:book.title)}>Details <ArrowRight size={14}/></button></td></tr>)}</tbody></table></div>
            {filteredBooks.length===0&&<Empty label="No matching titles found."/>}
          </section>
          {selectedTitle&&<section className="ac-card ac-selection"><div><span className="ac-kicker">CONTENT DETAILS</span><h2>{selectedTitle}</h2><p>{books.find(b=>b.title===selectedTitle)?.chapter} · {books.find(b=>b.title===selectedTitle)?.tags.join(" / ")}</p></div><div className="ac-selection-actions"><button type="button" className="ac-outline" onClick={()=>{setReleaseTitle(selectedTitle);changeArea("schedule")}}><CalendarClock size={16}/> Schedule chapter</button><button type="button" className="ac-icon-button" aria-label="Close details" onClick={()=>setSelectedTitle(null)}><X size={16}/></button></div></section>}
        </>}

        {area==="schedule"&&<div className="ac-manager-grid">
          <section className="ac-card"><SectionHead kicker="RELEASE QUEUE" title="Upcoming publications" action={<Pill tone="green"><CalendarClock size={13}/> Automated</Pill>}/>{upcoming(50)}{releases.length===0&&<Empty label="No upcoming releases."/>}</section>
          <section className="ac-card"><SectionHead kicker="NEW RELEASE" title="Schedule a chapter"/>
            <div className="ac-form">
              <label className="ac-field"><span>Series</span><select value={releaseTitle} onChange={e=>setReleaseTitle(e.target.value)}>{books.map(b=><option key={b.title} value={b.title}>{b.title}</option>)}</select></label>
              <label className="ac-field"><span>Chapter</span><input value={releaseChapter} onChange={e=>setReleaseChapter(e.target.value)} placeholder="Chapter title"/></label>
              <div className="ac-form-split"><label className="ac-field"><span>Release date</span><input type="date" value={releaseDate} onChange={e=>setReleaseDate(e.target.value)}/></label><label className="ac-field"><span>Release time</span><input type="time" value={releaseTime} onChange={e=>setReleaseTime(e.target.value)}/></label></div>
              <div className="ac-info-strip"><Clock3 size={19}/><span><strong>Philippine Standard Time</strong><small>All releases follow Asia/Manila (UTC+8)</small></span></div>
              <button type="button" className="ac-primary ac-wide" disabled={!releaseTitle||!releaseChapter.trim()||!releaseDate||!releaseTime} onClick={addRelease}><CalendarClock size={17}/> Add to schedule</button>
            </div>
          </section>
        </div>}

        {area==="submissions"&&<section className="ac-card"><SectionHead kicker="EDITORIAL REVIEW" title="Creator submissions" action={<Pill tone="amber">{pending} pending</Pill>}/>
          <div className="ac-submission-list">{submissions.map(s=><div className="ac-submission" key={s.id}><span className="ac-submission-icon"><FileText size={21}/></span><div className="ac-submission-main"><strong>{s.title}</strong><span>{s.chapter}</span><small>{s.author} · Submitted {s.submitted}</small></div><div className="ac-submission-actions"><Pill tone={s.status==="Pending"?"amber":s.status==="Approved"?"green":"violet"}>{s.status}</Pill>{s.status==="Pending"&&<><button type="button" className="ac-outline" onClick={()=>resolveSubmission(s.id,"Changes requested")}>Request changes</button><button type="button" className="ac-primary" onClick={()=>resolveSubmission(s.id,"Approved")}><Check size={15}/> Approve</button></>}{s.status==="Approved"&&<button type="button" className="ac-outline" onClick={()=>{setReleaseTitle(s.title);setReleaseChapter(s.chapter);changeArea("schedule")}}><CalendarClock size={15}/> Schedule</button>}</div></div>)}</div>
        </section>}

        {area==="reviews"&&<div className="ac-review-layout">
          <div className="ac-card ac-rating-summary"><span className="ac-kicker">READER SENTIMENT</span><h2>Community rating</h2><div className="ac-large-rating"><Star size={29} fill="currentColor"/> 4.8 <small>/ 5</small></div><p>Reader ratings and reviews help the community discover stories worth reading.</p><div className="ac-detail-row"><span>Published reviews</span><strong>{reviews.filter(r=>r.status==="Published").length}</strong></div><div className="ac-detail-row"><span>Awaiting moderation</span><strong>{flagged}</strong></div></div>
          <section className="ac-card"><SectionHead kicker="COMMUNITY FEEDBACK" title="Reader reviews" action={<Pill>{reviews.length} total</Pill>}/>
            {reviews.filter(r=>r.status!=="Removed").map(r=><article className="ac-review" key={r.id}><div className="ac-review-head"><span className="ac-user-circle"><UsersRound size={18}/></span><div><strong>{r.user}</strong><small>{r.title} · {r.date}</small></div><Pill tone={r.status==="Published"?"green":"amber"}>{r.status}</Pill></div><div className="ac-review-stars">{"★".repeat(r.rating)}{"☆".repeat(5-r.rating)}</div><p>{r.body}</p><div className="ac-review-actions">{r.status==="Flagged"?<><button type="button" className="ac-outline" onClick={()=>toggleReview(r.id,"Published")}>Allow review</button><button type="button" className="ac-danger-outline" onClick={()=>toggleReview(r.id,"Removed")}>Remove</button></>:<button type="button" className="ac-link" onClick={()=>toggleReview(r.id,"Flagged")}><Flag size={14}/> Flag for review</button>}</div></article>)}
          </section>
        </div>}

        {area==="moderation"&&<>
          <div className="ac-guard-banner"><span className="ac-guard-icon"><ShieldCheck size={25}/></span><div><strong>Community protection</strong><small>Offensive language screening, automatic warnings, and repeat-offender restrictions.</small></div><Pill tone="green"><span className="ac-status-dot"/> Automated</Pill></div>
          <div className="ac-section-tabs" role="tablist" aria-label="Moderation categories">{([["queue","Review queue"],["warnings","Warnings"],["suspended","Suspended users"]] as const).map(([id,label])=><button type="button" role="tab" aria-selected={modTab===id} className={modTab===id?"is-active":""} key={id} onClick={()=>setModTab(id)}>{label}{id==="queue"&&flagged>0&&<span className="ac-mini-count">{flagged}</span>}</button>)}</div>
          {modTab==="queue"&&<section className="ac-card"><SectionHead kicker="NEEDS A DECISION" title="Reported content"/>{reviews.filter(r=>r.status==="Flagged").map(r=><article className="ac-review" key={r.id}><div className="ac-review-head"><span className="ac-user-circle"><Flag size={17}/></span><div><strong>{r.user}</strong><small>{r.title} · {r.date}</small></div><Pill tone="amber">Under review</Pill></div><p>{r.body}</p><div className="ac-review-actions"><button type="button" className="ac-outline" onClick={()=>toggleReview(r.id,"Published")}><Check size={15}/> Allow content</button><button type="button" className="ac-danger-outline" onClick={()=>toggleReview(r.id,"Removed")}><X size={15}/> Remove content</button></div></article>)}{flagged===0&&<Empty label="All caught up. No content needs review."/>}</section>}
          {modTab==="warnings"&&<section className="ac-card"><SectionHead kicker="REPEAT VIOLATIONS" title="Warning history"/><div className="ac-table-scroll"><table className="ac-table"><thead><tr><th>Member</th><th>Warnings</th><th>Account status</th><th>Action</th></tr></thead><tbody>{members.filter(m=>m.warnings>0).map(m=><tr key={m.name}><td><strong>{m.name}</strong></td><td><Pill tone={m.warnings>=3?"red":"amber"}>{m.warnings} / 3</Pill></td><td><Pill tone={m.status==="Active"?"green":"amber"}>{m.status}</Pill></td><td><button type="button" className="ac-link" onClick={()=>{setMemberAction(m.name);changeArea("members");setMemberAction(m.name)}}>Manage <ArrowRight size={14}/></button></td></tr>)}</tbody></table></div></section>}
          {modTab==="suspended"&&<section className="ac-card"><SectionHead kicker="ACCOUNT RESTRICTIONS" title="Suspended users"/>{members.filter(m=>m.status==="Suspended"||m.status==="Banned").map(m=><div className="ac-suspended-row" key={m.name}><span className="ac-user-circle"><UsersRound size={19}/></span><span><strong>{m.name}</strong><small>{m.until?"Until "+m.until:"Permanent restriction"}</small></span><Pill tone="red">{m.status}</Pill><button type="button" className="ac-outline" onClick={()=>restoreMember(m.name)}>Restore access</button></div>)}{suspended===0&&<Empty label="There are no suspended users."/>}</section>}
        </>}

        {area==="members"&&<>
          <div className="ac-toolbar"><SectionHead kicker="COMMUNITY ACCOUNTS" title="Members directory" action={<Pill>{members.length} accounts</Pill>}/><label className="ac-search"><Search size={17}/><input placeholder="Search members" aria-label="Search members" value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
          <section className="ac-card"><div className="ac-table-scroll"><table className="ac-table"><thead><tr><th>Account</th><th>Role</th><th>Joined</th><th>Warnings</th><th>Status</th><th>Actions</th></tr></thead><tbody>{members.filter(m=>m.name.toLowerCase().includes(query.toLowerCase())).map(m=><tr key={m.name}><td><span className="ac-member-cell"><span className="ac-user-circle"><UsersRound size={16}/></span><strong>{m.name}</strong></span></td><td>{m.role}</td><td>{m.joined}</td><td>{m.warnings}</td><td><Pill tone={m.status==="Active"?"green":m.status==="Banned"?"red":"amber"}>{m.status}</Pill></td><td>{m.status==="Suspended"||m.status==="Banned"?<button type="button" className="ac-link" onClick={()=>restoreMember(m.name)}>Restore</button>:<button type="button" className="ac-link" onClick={()=>setMemberAction(m.name)}>Manage <ArrowRight size={14}/></button>}</td></tr>)}</tbody></table></div></section>
          {activeMember&&<section className="ac-card ac-member-manager"><div className="ac-section-head"><div><span className="ac-kicker">ACCOUNT ACTIONS</span><h2>{activeMember.name}</h2><p className="ac-muted">{activeMember.role} · {activeMember.warnings} warnings</p></div><button type="button" className="ac-icon-button" aria-label="Close account actions" onClick={()=>setMemberAction(null)}><X size={18}/></button></div><div className="ac-form-split"><label className="ac-field"><span>Restriction duration</span><select value={suspendLength} onChange={e=>setSuspendLength(e.target.value)}><option>24 hours</option><option>7 days</option><option>30 days</option><option>Permanent</option></select></label><label className="ac-field"><span>Reason</span><select value={suspendReason} onChange={e=>setSuspendReason(e.target.value)}><option>Repeated community violations</option><option>Offensive comments</option><option>Harassment</option><option>Spam or abuse</option><option>Other policy violation</option></select></label></div><div className="ac-action-row"><button type="button" className="ac-danger-outline" onClick={applyRestriction}><ShieldAlert size={16}/> {suspendLength==="Permanent"?"Ban account":"Suspend account"}</button><button type="button" className="ac-outline" onClick={()=>restoreMember(activeMember.name)}>Restore access</button></div></section>}
        </>}

        {area==="settings"&&<div className="ac-settings-grid">
          <section className="ac-card"><SectionHead kicker="AUTOMATION" title="Moderation controls"/>{[["Offensive content screening","Detect inappropriate comments and reviews",autoReview,setAutoReview],["Automatic warnings","Notify users after confirmed violations",autoWarnings,setAutoWarnings],["Repeat offender restrictions","Apply temporary restrictions after repeated violations",autoRestrictions,setAutoRestrictions]].map(([title,desc,enabled,setEnabled])=><div className="ac-setting-line" key={String(title)}><div><strong>{String(title)}</strong><small>{String(desc)}</small></div><button type="button" role="switch" aria-label={String(title)} aria-checked={Boolean(enabled)} className={"ac-toggle "+(enabled?"is-on":"")} onClick={()=>{(setEnabled as (next:boolean)=>void)(!enabled);record(String(title)+" updated")}}><span/></button></div>)}
            <div className="ac-info-strip"><ShieldCheck size={18}/><span><strong>Safety by default</strong><small>Uncertain cases go to the moderation queue</small></span></div>
          </section>
          <section className="ac-card"><SectionHead kicker="APPEARANCE" title="Workspace preferences"/><div className="ac-setting-line"><div><strong>Dashboard density</strong><small>Choose the spacing that works for your screen.</small></div></div><div className="ac-segment"><button type="button" className={density==="comfortable"?"is-active":""} onClick={()=>setDensity("comfortable")}>Comfortable</button><button type="button" className={density==="compact"?"is-active":""} onClick={()=>setDensity("compact")}>Compact</button></div><div className="ac-info-strip"><Clock3 size={18}/><span><strong>Platform timezone</strong><small>Asia/Manila · UTC+8</small></span></div></section>
          <section className="ac-card"><SectionHead kicker="PUBLISHING" title="Release automation"/><div className="ac-setting-line"><div><strong>Scheduled publishing</strong><small>Approved chapters follow their assigned release date and time.</small></div><Pill tone="green">Enabled</Pill></div><div className="ac-setting-line"><div><strong>Latest chapters</strong><small>Ordered by publication time, newest first.</small></div><Pill tone="green">Automatic</Pill></div><button type="button" className="ac-link" onClick={()=>changeArea("schedule")}>Open publishing calendar <ArrowRight size={15}/></button></section>
        </div>}

        {area==="audit"&&<section className="ac-card"><SectionHead kicker="PLATFORM HISTORY" title="Recent activity"/><div className="ac-audit-list">{activity.map((item,i)=><div className="ac-audit-row" key={item+i}><span className="ac-audit-icon"><History size={16}/></span><span>{item}</span></div>)}</div></section>}
      </main>
    </div>
    <RolePreviewFooter role="admin"/>
  </div>;
}
