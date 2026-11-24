"use client";

import Link from "next/link";
import {useState,type ReactNode} from "react";
import {
  Activity,ArrowDown,ArrowLeft,ArrowRight,ArrowUp,Ban,Bell,BookOpen,BookOpenText,
  Calendar,CalendarCheck,CalendarClock,CalendarDays,Check,CheckCircle2,
  ChevronDown,ChevronLeft,ChevronRight,Clock3,Edit3,Eye,EyeOff,
  FileCheck2,FileClock,FileText,Filter,Flag,Flame,FolderOpen,
  GripVertical,History,Home,Layers3,LayoutDashboard,ListChecks,
  LockKeyhole,MessageSquare,MoreHorizontal,PauseCircle,PenLine,Plus,
  Search,Settings,Shield,ShieldAlert,ShieldCheck,SlidersHorizontal,
  Sparkles,Star,TrendingUp,UserRound,UserRoundCheck,UsersRound,
  X, type LucideIcon
} from "lucide-react";
import {books,genres,type Book} from "@/lib/catalog-preview";
import HomepageManager from "./homepage-manager";
import AdminSeries from "./admin-series";
import AdminChapters from "./admin-chapters";
import AdminScheduling from "./admin-scheduling";
import AdminSubmissions from "./admin-submissions";
import AdminReviews from "./admin-reviews";
import AdminDashboard from "./admin-dashboard";
import "../role-preview.css";
import "./admin-redesign.css";
import "./admin-dashboard.css";
import "./admin-system.css";
import "./admin-sidebar.css";

type Page="dashboard"|"series"|"chapters"|"homepage"|"schedule"|"submissions"|"reviews"|"moderation"|"users"|"analytics"|"settings"|"audit";
type Tab="queue"|"warnings"|"suspended";
type Member={name:string;handle:string;role:"Reader"|"Creator"|"Administrator";joined:string;warnings:number;status:"Active"|"Restricted"|"Suspended"|"Banned";until?:string};
type Review={id:number;user:string;title:string;body:string;rating:number;date:string;status:"Published"|"Flagged"|"Hidden"};
type Submission={id:number;title:string;chapter:string;creator:string;date:string;pages:number;assets:boolean;status:"Pending"|"Approved"|"Changes Requested"|"Rejected"};
type Release={id:number;title:string;chapter:string;date:string;time:string;status:"Scheduled"|"Paused"|"Published"};
type Alert={id:number;user:string;title:string;kind:string;confidence:number;time:string;body:string;status:"Flagged"|"Removed"|"Restored"|"Escalated"};
const groups:{title:string;items:{page:Page;label:string;Icon:LucideIcon}[]}[]=[
 {title:"",items:[{page:"dashboard",label:"Dashboard",Icon:LayoutDashboard}]},
 {title:"CONTENT MANAGEMENT",items:[{page:"series",label:"Titles & Series",Icon:BookOpen},{page:"chapters",label:"Chapters",Icon:Layers3},{page:"homepage",label:"Homepage Manager",Icon:LayoutDashboard}]},
 {title:"PUBLISHING",items:[{page:"schedule",label:"Scheduling",Icon:CalendarDays},{page:"submissions",label:"Submissions",Icon:FileCheck2}]},
 {title:"COMMUNITY",items:[{page:"reviews",label:"Comments & Ratings",Icon:MessageSquare},{page:"moderation",label:"Moderation",Icon:ShieldCheck},{page:"users",label:"Users",Icon:UsersRound}]},
 {title:"SYSTEM",items:[{page:"analytics",label:"Analytics",Icon:Activity},{page:"settings",label:"Settings",Icon:Settings},{page:"audit",label:"Audit Logs",Icon:History}]}
];
const headings:Record<Page,[string,string]>={
 dashboard:["Dashboard","Manage content, users, and platform activity."],
 series:["Titles & Series","Organize and manage manga and light novels."],
 chapters:["Chapters","Manage chapter releases and organization across all series."],
 homepage:["Homepage Manager","Curate discovery and front-page content."],
 schedule:["Publishing Calendar","Schedule automatic chapter releases in Philippine time."],
 submissions:["Submissions","Review creator uploads and publication requests."],
 reviews:["Reviews & Ratings","Monitor community feedback, ratings, and reviews."],
 moderation:["Moderation","Automatic safety protection with human oversight."],
 users:["Users","Manage reader and creator accounts."],
 analytics:["Analytics","Understand reading trends and publishing performance."],
 settings:["Settings","Keep the platform secure, comfortable, and consistent."],
 audit:["Audit Logs","Review publishing, account, and moderation actions."]
};
const initMembers:Member[]=[
 {name:"SakuraReader",handle:"@sakurareader",role:"Reader",joined:"Mar 14, 2023",warnings:2,status:"Active"},
 {name:"CrimsonLeaf",handle:"@crimsonleaf",role:"Creator",joined:"Apr 02, 2023",warnings:0,status:"Restricted"},
 {name:"NightNova",handle:"@nightnova",role:"Reader",joined:"Jun 18, 2023",warnings:4,status:"Suspended",until:"Dec 1, 2026"},
 {name:"MangaForge",handle:"@mangaforge",role:"Creator",joined:"Aug 29, 2022",warnings:1,status:"Active"},
 {name:"RainyEcho",handle:"@rainyecho",role:"Reader",joined:"Jan 10, 2024",warnings:3,status:"Banned"},
 {name:"AzureCartoonist",handle:"@azurecartoonist",role:"Creator",joined:"Feb 27, 2023",warnings:0,status:"Active"}
];
const initReviews:Review[]=[
 {id:1,user:"SakuraNoir",title:"The Daughter of the Crimson Clan",body:"Absolutely captivating! The worldbuilding is rich and every chapter leaves me wanting more.",rating:5,date:"Nov 23, 2026",status:"Published"},
 {id:2,user:"KazeReader",title:"Re:World Craftsman",body:"A perfect blend of craft, strategy, and adventure. The pacing is fantastic.",rating:5,date:"Nov 22, 2026",status:"Published"},
 {id:3,user:"MomoByte",title:"Nightbound Contract",body:"Great art and a unique premise. A few parts felt rushed, but overall it is enjoyable.",rating:4,date:"Nov 22, 2026",status:"Published"},
 {id:4,user:"LumenFlux",title:"The Violet Blade Chronicle",body:"Beautiful writing and stunning character development.",rating:5,date:"Nov 21, 2026",status:"Published"},
 {id:5,user:"HikariAoi",title:"Echoes of the Last Library",body:"An atmospheric story. The mystery keeps getting deeper.",rating:4,date:"Nov 21, 2026",status:"Published"},
 {id:6,user:"SkyReader97",title:"Re:World Craftsman",body:"Repeated promotional links in this review.",rating:2,date:"Nov 23, 2026",status:"Flagged"},
 {id:7,user:"NovelDrop",title:"Nightbound Contract",body:"This submission was hidden after a community report.",rating:1,date:"Nov 20, 2026",status:"Hidden"}
];
const initSubmissions:Submission[]=[
 {id:1,title:"Re:World Craftsman",chapter:"Ch. 42 — The City of Artisans",creator:"Kazanui",date:"Nov 23, 2026",pages:28,assets:true,status:"Pending"},
 {id:2,title:"The Daughter of the Crimson Clan",chapter:"Ch. 68 — A Choice in the Rain",creator:"Mizuki Ao",date:"Nov 23, 2026",pages:32,assets:true,status:"Pending"},
 {id:3,title:"Nightbound Contract",chapter:"Ch. 57 — Oath",creator:"Rin Kurose",date:"Nov 22, 2026",pages:26,assets:true,status:"Pending"},
 {id:4,title:"Echoes of the Last Library",chapter:"Ch. 25 — The Worn Archive",creator:"Sora Minase",date:"Nov 22, 2026",pages:30,assets:false,status:"Pending"},
 {id:5,title:"After School, Still You",chapter:"Ch. 25 — The Festival Again",creator:"Haruka Seto",date:"Nov 21, 2026",pages:24,assets:true,status:"Pending"},
 {id:6,title:"The Sakura Archive",chapter:"Ch. 43 — Lantern Path",creator:"Hana Mori",date:"Nov 20, 2026",pages:38,assets:true,status:"Changes Requested"}
];
const initReleases:Release[]=[
 {id:1,title:"Re:World Craftsman",chapter:"Ch. 42 — The City of Artisans",date:"2026-11-25",time:"20:00",status:"Scheduled"},
 {id:2,title:"The Daughter of the Crimson Clan",chapter:"Ch. 68 — A Choice in the Rain",date:"2026-11-25",time:"22:00",status:"Scheduled"},
 {id:3,title:"Nightbound Contract",chapter:"Ch. 58 — Oath",date:"2026-11-27",time:"20:00",status:"Scheduled"},
 {id:4,title:"The Violet Blade Chronicle",chapter:"Ch. 12 — Training Grounds",date:"2026-11-28",time:"21:00",status:"Scheduled"},
 {id:5,title:"Echoes of the Last Library",chapter:"Ch. 26 — Morning Light",date:"2026-12-02",time:"18:30",status:"Paused"}
];
const initAlerts:Alert[]=[
 {id:1,user:"SkyReader97",title:"Re:World Craftsman",kind:"Profanity / Harassment",confidence:98,time:"Nov 23 · 7:52 PM",body:"A comment was flagged for offensive language.",status:"Flagged"},
 {id:2,user:"LumiVerse",title:"The Daughter of the Crimson Clan",kind:"Spam",confidence:95,time:"Nov 23 · 7:34 PM",body:"Repeated unsolicited links detected.",status:"Flagged"},
 {id:3,user:"CrimsonFable",title:"Nightbound Contract",kind:"Personal Attack",confidence:76,time:"Nov 23 · 7:13 PM",body:"A reader reported a personal insult.",status:"Flagged"},
 {id:4,user:"NovelDrop",title:"The Violet Blade Chronicle",kind:"Duplicate Content",confidence:72,time:"Nov 23 · 6:45 PM",body:"Repeated copied comments detected.",status:"Flagged"},
 {id:5,user:"MangaLoverX",title:"Echoes of the Last Library",kind:"Harassment",confidence:68,time:"Nov 23 · 6:31 PM",body:"A review requires a closer look.",status:"Flagged"}
];
const chapterRows=[
 {book:books[3],chapter:"Ch. 42 — The City of Artisans",status:"Scheduled",when:"Nov 25 · 8:00 PM",updated:"Nov 23 · 7:41 PM",pages:28},
 {book:books[4],chapter:"Ch. 68 — A Choice in the Rain",status:"Published",when:"Nov 22 · 6:00 PM",updated:"Nov 22 · 10:16 PM",pages:32},
 {book:books[0],chapter:"Ch. 56 — Oath",status:"Published",when:"Nov 22 · 8:00 PM",updated:"Nov 22 · 8:03 PM",pages:26},
 {book:books[1],chapter:"Ch. 8 — The Silent Stacks",status:"Draft",when:"—",updated:"Nov 23 · 6:27 PM",pages:30},
 {book:books[2],chapter:"Ch. 25 — The Festival Again",status:"Scheduled",when:"Nov 28 · 6:30 PM",updated:"Nov 23 · 4:55 PM",pages:24},
 {book:books[5],chapter:"Ch. 43 — Lantern Path",status:"Draft",when:"—",updated:"Nov 21 · 11:40 AM",pages:38}
];
const defaultLog=[
 {kind:"Publishing",text:"Chapter published · Re:World Craftsman",at:"Nov 24 · 7:48 PM"},
 {kind:"Users",text:"New user registered · SakuraReader",at:"Nov 24 · 7:21 PM"},
 {kind:"Moderation",text:"Offensive comment removed automatically",at:"Nov 24 · 6:37 PM"},
 {kind:"Scheduling",text:"Release date updated · Crimson Clan",at:"Nov 24 · 6:40 PM"},
 {kind:"Moderation",text:"Warning issued · RainyEcho",at:"Nov 24 · 6:12 PM"}
];
function Img({book,wide=false}:{book:Book;wide?:boolean}){return <span className={"ya-cover rp-cover rp-cover--"+book.art+(wide?" ya-cover-wide":"")} role="img" aria-label={book.title+" cover"}/>;}
function Badge({children,tone="purple"}:{children:ReactNode;tone?:"purple"|"green"|"yellow"|"red"|"grey"}){return <span className={"ya-badge ya-badge-"+tone}>{children}</span>;}
function Section({title,Icon,action,children,cls=""}:{title:string;Icon?:LucideIcon;action?:ReactNode;children:ReactNode;cls?:string}){return <section className={"ya-card "+cls}><header className="ya-card-head"><h2>{Icon&&<Icon size={20}/>} {title}</h2>{action}</header>{children}</section>;}
function Switch({checked,onChange,name}:{checked:boolean;onChange:(v:boolean)=>void;name:string}){return <button type="button" role="switch" aria-checked={checked} aria-label={name} className={"ya-switch"+(checked?" on":"")} onClick={()=>onChange(!checked)}><span/></button>;}
function Metric({Icon,name,value,detail,go}:{Icon:LucideIcon;name:string;value:string;detail?:string;go?:()=>void}){return <button type="button" className="ya-metric" onClick={go}><span className="ya-metric-symbol"><Icon size={23}/></span><span><small>{name}</small><strong>{value}</strong>{detail&&<em>{detail}</em>}</span></button>;}
function Graph({points=[25,40,39,55,66,60,83],compact=false}:{points?:number[];compact?:boolean}){const coords=points.map((v,i)=>(18+i*(624/(points.length-1)))+","+(150-v*1.42)).join(" ");return <div className={"ya-graph"+(compact?" compact":"")}><svg viewBox="0 0 666 184" preserveAspectRatio="none" role="img" aria-label="Engagement activity over seven days"><defs><linearGradient id="ya-graph-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#d985e7" stopOpacity=".5"/><stop offset="1" stopColor="#d985e7" stopOpacity="0"/></linearGradient></defs>{[30,70,110,150].map(y=><line key={y} x1="18" y1={y} x2="645" y2={y} stroke="rgba(195,145,210,.16)"/>)}<polygon points={"18,157 "+coords+" 642,157"} fill="url(#ya-graph-fill)"/><polyline points={coords} fill="none" stroke="#e6a2f4" strokeWidth="3" vectorEffect="non-scaling-stroke"/>{points.map((v,i)=><circle key={i} cx={18+i*624/(points.length-1)} cy={150-v*1.42} r="4" fill="#ffe5ff"/>)}</svg><div className="ya-chart-labels">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(s=><span key={s}>{s}</span>)}</div></div>;}
function Finder({value,onChange,placeholder}:{value:string;onChange:(v:string)=>void;placeholder:string}){return <label className="ya-finder"><Search size={15}/><input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder}/></label>;}
function CoverTitle({book,subtitle}:{book:Book;subtitle?:string}){return <span className="ya-cover-title"><Img book={book}/><span><strong>{book.title}</strong><small>{subtitle??book.jp}</small></span></span>;}
function Status({value}:{value:string}){return <Badge tone={["Active","Published","Ongoing","Approved","Restored","Scheduled"].includes(value)?"green":value==="Banned"||value==="Suspended"||value==="Rejected"?"red":value==="Flagged"||value==="Pending"||value==="Restricted"?"yellow":"purple"}>{value}</Badge>;}

export default function AdminRedesign(){
 const [page,setPage]=useState<Page>("dashboard");
 const [search,setSearch]=useState("");
 const [globalSearch,setGlobalSearch]=useState("");
 const [showSearch,setShowSearch]=useState(false);
 const [showBell,setShowBell]=useState(false);
 const [showProfile,setShowProfile]=useState(false);
 const [message,setMessage]=useState("");
 const [featured,setFeatured]=useState<string[]>(["Re:World Craftsman","The Daughter of the Crimson Clan","Nightbound Contract","Echoes of the Last Library"]);
 const [categories,setCategories]=useState(genres.map(g=>({name:g.name,jp:g.jp,visible:true})));
 const [excluded,setExcluded]=useState<string[]>([]);
 const [communityVisible,setCommunityVisible]=useState(true);
 const [chosenSeries,setChosenSeries]=useState(books[3].title);
 const [releases,setReleases]=useState<Release[]>(initReleases);
     const [releaseBook,setReleaseBook]=useState(books[3].title);
 const [releaseChapter,setReleaseChapter]=useState("");
   const [submissions,setSubmissions]=useState<Submission[]>(initSubmissions);
 const [submissionIndex,setSubmissionIndex]=useState(1);
 const [reviews,setReviews]=useState<Review[]>(initReviews);
 const [alerts,setAlerts]=useState<Alert[]>(initAlerts);
 const [modTab,setModTab]=useState<Tab>("queue");
 const [modKind,setModKind]=useState("All");
 const [modSearch,setModSearch]=useState("");
 const [modSort,setModSort]=useState<"newest"|"confidence">("newest");
 const [modPage,setModPage]=useState(1);
 const [issuedWarnings,setIssuedWarnings]=useState<{name:string;reason:string;at:string}[]>([]);
 const [memberPage,setMemberPage]=useState(1);
 const [auditPage,setAuditPage]=useState(1);
 const [selectedAudit,setSelectedAudit]=useState<number|null>(null);
 const [accessOpen,setAccessOpen]=useState(false);
 const [members,setMembers]=useState<Member[]>(initMembers);
 const [selectedMember,setSelectedMember]=useState("SakuraReader");
 const [roleFilter,setRoleFilter]=useState("All");
 const [statusFilter,setStatusFilter]=useState("All");
 const [duration,setDuration]=useState("7 days");
 const [reason,setReason]=useState("Repeated community violations");
 const [density,setDensity]=useState("Comfortable");
 const [protect,setProtect]=useState([true,true,true]);
 const [notices,setNotices]=useState([true,true,true,true]);
 const [publishing,setPublishing]=useState(true);
 const [latest,setLatest]=useState(true);
 const [chartPeriod,setChartPeriod]=useState("7");
 const [auditKind,setAuditKind]=useState("All");
 const [audit,setAudit]=useState(defaultLog);
 const [expandedSearch,setExpandedSearch]=useState(false);
 const modVisible=alerts.filter(a=>a.status==="Flagged"&&(modKind==="All"||a.kind===modKind)&&(a.user+" "+a.title+" "+a.body+" "+a.kind).toLowerCase().includes(modSearch.toLowerCase())).sort((a,b)=>modSort==="confidence"?b.confidence-a.confidence:a.id-b.id);
 const auditFiltered=audit.filter(a=>(auditKind==="All"||a.kind===auditKind)&&a.text.toLowerCase().includes(search.toLowerCase()));


 const go=(p:Page)=>{setPage(p);setSearch("");setMessage("");setShowSearch(false);setShowProfile(false);window.scrollTo({top:0,behavior:"instant"});};
 const act=(text:string,kind="Admin")=>{setMessage(text);setAudit(prev=>[{kind,text,at:"Nov 24 · PHT"},...prev].slice(0,32));};
 const countSub=submissions.filter(s=>s.status==="Pending").length;
 const countAlerts=alerts.filter(a=>a.status==="Flagged").length;
 const selected=members.find(m=>m.name===selectedMember)||members[0];
 const filteredMembers=members.filter(m=>(roleFilter==="All"||m.role===roleFilter)&&(statusFilter==="All"||m.status===statusFilter)&&(m.name+" "+m.handle).toLowerCase().includes(search.toLowerCase()));
 const matchingGlobal=[...books.map(b=>({label:b.title,page:"series" as Page})),...members.map(m=>({label:m.name,page:"users" as Page}))].filter(v=>v.label.toLowerCase().includes(globalSearch.toLowerCase())).slice(0,6);
     const setReleaseState=(id:number,status:Release["status"])=>{setReleases(prev=>prev.map(r=>r.id===id?{...r,status}:r));act("Release status updated","Scheduling");};
  const changeReview=(id:number,status:Review["status"])=>{setReviews(prev=>prev.map(r=>r.id===id?{...r,status}:r));act("Review "+status.toLowerCase(),"Moderation");};
 const changeAlert=(id:number,status:Alert["status"])=>{setAlerts(prev=>prev.map(a=>a.id===id?{...a,status}:a));act("Flagged content "+status.toLowerCase(),"Moderation");};
 const issueWarning=(a:Alert)=>{
   setIssuedWarnings(prev=>[{name:a.user,reason:a.kind,at:a.time},...prev]);
   setMembers(prev=>prev.map(m=>m.name===a.user?{...m,warnings:m.warnings+1}:m));
   act("Warning issued · "+a.user+" · "+a.kind,"Moderation");
 };

 const applyRestriction=()=>{setMembers(prev=>prev.map(m=>m.name===selectedMember?{...m,status:duration==="Permanent"?"Banned":"Suspended",until:duration==="Permanent"?undefined:duration}:m));act(selectedMember+" account restricted · "+reason,"Users");};
 const restoreAccount=()=>{setMembers(prev=>prev.map(m=>m.name===selectedMember?{...m,status:"Active",until:undefined}:m));act(selectedMember+" access restored","Users");};
 const focused=(p:Page,term?:string)=>{go(p);if(term)setSearch(term)};
 const findSeries=(title:string)=>{setChosenSeries(title);focused("series",title)};
 const openSchedule=(title:string,chapter?:string)=>{setReleaseBook(title);if(chapter)setReleaseChapter(chapter);go("schedule")};
 const onKeyGlobal=(e:React.KeyboardEvent<HTMLInputElement>)=>{if(e.key==="Enter"&&matchingGlobal.length){const first=matchingGlobal[0];setGlobalSearch("");go(first.page);setSearch(first.label);}};

 return <div className={"ym-home ym-role-preview rp-admin ya-app "+(density==="Compact"?"ya-compact ":"")+((page==="dashboard"||page==="homepage"||page==="series"||page==="reviews")?"ya-dashboard-active ":"")+(page==="series"?"ya-series-active":page==="chapters"?"ya-chapters-active":page==="schedule"?"ya-scheduling-active":page==="submissions"?"ya-submissions-active":page==="reviews"?"ya-reviews-active":page==="moderation"?"ya-moderation-active":page==="users"?"ya-users-active":page==="analytics"?"ya-analytics-active":page==="settings"?"ya-settings-active":page==="audit"?"ya-audit-active":"")}>
  <header className="ya-top">
   <button type="button" className="ya-brand" onClick={()=>go("dashboard")} aria-label="Yomikura dashboard"><BookOpen size={36}/><span><strong>Yomikura</strong><small>ADMIN CONTROL CENTER</small></span></button>
   <div className="ya-top-tools">
    <div className="ya-global-wrap"><label className="ya-global-search"><Search size={19}/><input value={globalSearch} placeholder="Search titles, users, chapters, or reports..." aria-label="Search platform" onFocus={()=>setShowSearch(true)} onKeyDown={onKeyGlobal} onChange={e=>{setGlobalSearch(e.target.value);setShowSearch(true);}}/></label>
    {showSearch&&globalSearch.trim()&&<div className="ya-global-results">{matchingGlobal.length?matchingGlobal.map(item=><button key={item.page+item.label} type="button" onClick={()=>{setGlobalSearch("");focused(item.page,item.label);setShowSearch(false);}}><Search size={14}/>{item.label}<ArrowRight size={13}/></button>):<p>No results found.</p>}<button type="button" onClick={()=>setShowSearch(false)}>Close results</button></div>}</div>
    <div className="ya-pop-anchor"><button type="button" className="ya-bell" aria-label="Notifications" aria-expanded={showBell} onClick={()=>setShowBell(!showBell)}><Bell size={20}/>{countSub+countAlerts>0&&<i/>}</button>{showBell&&<div className="ya-dropdown"><strong>Notifications</strong><button type="button" onClick={()=>{go("submissions");setShowBell(false)}}>{countSub} submissions awaiting review</button><button type="button" onClick={()=>{go("moderation");setShowBell(false)}}>{countAlerts} moderation alerts</button></div>}</div>
    <div className="ya-pop-anchor"><button type="button" className="ya-profile" onClick={()=>setShowProfile(!showProfile)} aria-expanded={showProfile}><span className="ya-avatar"><UserRound size={21}/></span><span><strong>Administrator</strong><small>System Access</small></span><ChevronDown size={15}/></button>
      {showProfile&&<div className="ya-dropdown"><strong>Switch workspace</strong><Link href="/preview/reader">Reader</Link><Link href="/preview/creator">Creator</Link><Link href="/">Return to Yomikura</Link></div>}
    </div>
   </div>
  </header>
  <div className="ya-layout">
   <aside className="ya-sidebar" aria-label="Administrator sidebar">
    <div className="ya-sidebar-intro">
     <div className="ya-sidebar-eyebrow">ADMIN SPACE <span lang="ja">管理室</span></div>
     <div className="ya-sidebar-profile">
      <span className="ya-sidebar-profile-icon"><ShieldCheck size={22}/></span>
      <span className="ya-sidebar-profile-details"><strong>Administrator</strong><small>Platform control center</small></span>
      <span className="ya-sidebar-status-dot" aria-label="Administrator workspace"/>
     </div>
    </div>
    <nav className="ya-sidebar-navigation" aria-label="Admin sections">
     {groups.map((group,i)=><div className="ya-nav-group" key={i}>
      {group.title&&<span className="ya-nav-label">{group.title}</span>}
      {group.items.map(item=><button type="button" key={item.page}
       className={"ya-nav-item"+(page===item.page?" selected":"")}
       aria-current={page===item.page?"page":undefined}
       onClick={()=>go(item.page)}>
       <item.Icon size={18}/><span>{item.label}</span>
       {item.page==="submissions"&&countSub>0&&<b>{countSub}</b>}
       {item.page==="moderation"&&countAlerts>0&&<b>{countAlerts}</b>}
       {page===item.page&&<i className="ya-sidebar-active-dot" aria-hidden="true"/>}
      </button>)}
     </div>)}
    </nav>
    <div className="ya-sidebar-footer">
     <Link className="ya-sidebar-return" href="/"><ArrowLeft size={18}/><span>Return to Yomikura</span></Link>
     <div className="ya-sidebar-feature">
      <span className="ya-sidebar-feature-art" aria-hidden="true"/>
      <strong>Every story matters.</strong>
      <small>A better space for every reader and creator.</small>
     </div>
    </div>
   </aside>
   <main className="ya-main" id="admin-content">
    <div className="ya-page-heading"><div><h1>{headings[page][0]}</h1><p>{headings[page][1]}</p></div>{page==="schedule"&&<Badge tone={publishing?"green":"yellow"}><CheckCircle2 size={14}/> {publishing?"Automated Publishing Enabled":"Automated Publishing Paused"}</Badge>}</div>
    {message&&<div className="ya-toast" role="status"><CheckCircle2 size={16}/>{message}<button type="button" aria-label="Dismiss" onClick={()=>setMessage("")}><X size={15}/></button></div>}
    {page==="homepage"&&<HomepageManager featured={featured} setFeatured={setFeatured} categories={categories} setCategories={setCategories} excluded={excluded} setExcluded={setExcluded} communityVisible={communityVisible} setCommunityVisible={setCommunityVisible} reviews={reviews} onRecord={act} onNavigate={p=>go(p==="reviews"?"reviews":"schedule")}/>}

    {page==="dashboard"&&<AdminDashboard
      onNavigate={go}
      releases={releases}
      submissions={submissions}
      alerts={countAlerts}
      audit={audit}
      protect={protect[0]}
      publishing={publishing}
    />}

    {page==="series"&&<AdminSeries
      active={chosenSeries}
      setActive={setChosenSeries}
      featured={featured}
      setFeatured={setFeatured}
      openHomepage={()=>go("homepage")}
      openChapters={title=>focused("chapters",title)}
    />}

    {page==="chapters"&&<AdminChapters
      rows={chapterRows}
      onSchedule={openSchedule}
      onSubmission={title=>{const match=submissions.find(item=>item.title===title);if(match)setSubmissionIndex(match.id);go("submissions");}}
      onRecord={message=>act(message,"Publishing")}
    />}

    {page==="schedule"&&<AdminScheduling
      releases={releases}
      scheduleBook={releaseBook}
      setScheduleBook={setReleaseBook}
      scheduleChapter={releaseChapter}
      setScheduleChapter={setReleaseChapter}
      automaticPublishing={publishing}
      onChangeStatus={setReleaseState}
      onCreate={({title,chapter,date,time})=>{
        setReleases(prev=>[...prev,{id:Date.now(),title,chapter,date,time,status:"Scheduled"}]);
        act("Release scheduled for "+title+" · "+date+" "+time+" PHT","Scheduling");
      }}
    />}

    {page==="submissions"&&<AdminSubmissions
      submissions={submissions}
      selectedId={submissionIndex}
      onSelect={setSubmissionIndex}
      onDecision={(id,status,reviewNotes)=>{
        const item=submissions.find(s=>s.id===id);
        if(!item)return;
        setSubmissions(prev=>prev.map(s=>s.id===id?{...s,status}:s));
        act("Submission "+status.toLowerCase()+" · "+item.title+(reviewNotes?" · Review notes added":""),"Publishing");
      }}
    />}

    {page==="reviews"&&<AdminReviews
      reviews={reviews}
      onStatusChange={changeReview}
    />}

    {page==="moderation"&&<div className="ya-mod-screen">
      <div className="ya-guard-banner">
        <span className="ya-guard-symbol"><ShieldCheck size={40}/></span>
        <span><strong>Automatic Moderation {protect[0]?"Active":"Paused"}</strong>
        <small>Content screening, automatic warnings, and community safety monitoring with administrator oversight.</small></span>
        <Badge tone={protect[0]?"green":"yellow"}>{protect[0]?"● Active":"Paused"}</Badge>
      </div>
      <div className="ya-mod-tabs" role="tablist" aria-label="Moderation queues">
       {([["queue","Review Queue",Flag,alerts.filter(a=>a.status==="Flagged").length],["warnings","Warnings",ShieldAlert,members.reduce((n,m)=>n+m.warnings,0)+issuedWarnings.filter(w=>!members.some(m=>m.name===w.name)).length],["suspended","Suspended Users",Ban,members.filter(m=>["Suspended","Banned"].includes(m.status)).length]] as const).map(([key,label,Icon,count])=>
        <button key={key} type="button" role="tab" aria-selected={modTab===key} className={modTab===key?"active":""} onClick={()=>{setModTab(key);setModPage(1)}}><Icon size={20}/>{label} ({count})</button>)}
      </div>
      <div className="ya-columns moderation-layout">
       <div className="ya-mod-primary">
       {modTab==="queue"&&<Section title="Review Queue" Icon={Flag} cls="ya-mod-queue" action={<div className="ya-filter-cluster">
        <Finder value={modSearch} onChange={v=>{setModSearch(v);setModPage(1)}} placeholder="Search reports"/>
        <select value={modKind} onChange={e=>{setModKind(e.target.value);setModPage(1)}} aria-label="Offense category">
         <option value="All">All Offense Categories</option>{[...new Set(alerts.map(a=>a.kind))].map(k=><option key={k}>{k}</option>)}
        </select>
        <select value={modSort} onChange={e=>setModSort(e.target.value as typeof modSort)} aria-label="Sort reports"><option value="newest">Newest First</option><option value="confidence">Highest Confidence</option></select>
       </div>}>
        <p className="ya-mod-help">Reported comments and reviews that require an administrator decision.</p>
        <div className="ya-mod-scroller"><div className="ya-mod-table-header"><span>Content / Report</span><span>Offense Category</span><span>Confidence</span><span>Time Flagged</span><span>Actions</span></div>
         {modVisible.slice((Math.min(modPage,Math.max(1,Math.ceil(modVisible.length/5)))-1)*5,Math.min(modPage,Math.max(1,Math.ceil(modVisible.length/5)))*5).map(a=>
          <article className="ya-mod-row" key={a.id}>
           <span className="ya-mod-main"><span className="ya-review-avatar"><ShieldAlert size={21}/></span><span><strong>{a.title}</strong><small>{a.user} · Reported content</small><p>{a.body}</p></span></span>
           <span className="ya-mod-category"><ShieldAlert size={15}/>{a.kind}</span>
           <span className={"ya-mod-confidence "+(a.confidence>=90?"high":"medium")}><strong>{a.confidence}%</strong><small>{a.confidence>=90?"High":"Medium"}</small></span>
           <time className="ya-mod-time">{a.time}</time>
           <span className="ya-mod-actions">
            <button type="button" aria-label={"Remove report content by "+a.user} onClick={()=>changeAlert(a.id,"Removed")}><X size={16}/> Remove</button>
            <button type="button" aria-label={"Restore report content by "+a.user} onClick={()=>changeAlert(a.id,"Restored")}><Check size={16}/> Restore</button>
            <button type="button" aria-label={"Warn "+a.user} onClick={()=>issueWarning(a)}><ShieldAlert size={16}/> Warn</button>
            <button type="button" aria-label={"Escalate report by "+a.user} onClick={()=>changeAlert(a.id,"Escalated")}><ArrowRight size={16}/> Escalate</button>
           </span>
          </article>)}
        </div>
        {modVisible.length===0&&<div className="ya-empty">No reports match the selected filters.</div>}
        {modVisible.length>5&&<div className="ya-mod-page"><span>{(Math.min(modPage,Math.ceil(modVisible.length/5))-1)*5+1}–{Math.min(Math.min(modPage,Math.ceil(modVisible.length/5))*5,modVisible.length)} of {modVisible.length} reports</span><nav aria-label="Report pagination"><button type="button" disabled={modPage<=1} onClick={()=>setModPage(p=>p-1)}><ChevronLeft size={16}/></button>{Array.from({length:Math.ceil(modVisible.length/5)},(_,i)=><button key={i} type="button" className={modPage===i+1?"active":""} onClick={()=>setModPage(i+1)}>{i+1}</button>)}<button type="button" disabled={modPage>=Math.ceil(modVisible.length/5)} onClick={()=>setModPage(p=>p+1)}><ChevronRight size={16}/></button></nav></div>}
       </Section>}
       {modTab==="warnings"&&<Section title="Warning History" Icon={ShieldAlert} cls="ya-mod-warning-card">
        <div className="ya-table-scroller"><table className="ya-table"><thead><tr><th>User</th><th>Warnings</th><th>Account Status</th><th>Action</th></tr></thead><tbody>
         {members.filter(m=>m.warnings>0).map(m=><tr key={m.name}><td><strong>{m.name}</strong></td><td>{m.warnings}</td><td><Status value={m.status}/></td><td><button type="button" className="ya-button" onClick={()=>{setSelectedMember(m.name);go("users")}}>Manage Account</button></td></tr>)}
        </tbody></table></div>
        {issuedWarnings.length>0&&<div className="ya-mod-recent-warnings"><h3>Recent Warnings</h3>{issuedWarnings.map((w,i)=><div key={i}><ShieldAlert size={18}/><span><strong>{w.name}</strong><small>{w.reason} · {w.at}</small></span></div>)}</div>}
       </Section>}
       {modTab==="suspended"&&<Section title="Suspended Users" Icon={Ban} cls="ya-mod-suspended">
         {members.filter(m=>["Suspended","Banned"].includes(m.status)).map(m=><div className="ya-mod-user" key={m.name}><span className="ya-review-avatar"><UserRound size={19}/></span><span><strong>{m.name}</strong><small>{m.handle} · {m.warnings} warnings</small></span><Status value={m.status}/><button type="button" className="ya-button" onClick={()=>{setSelectedMember(m.name);go("users")}}>Manage Account</button></div>)}
       </Section>}
       </div>
       <div className="ya-side-stack ya-mod-side">
         <Section title="Automation Rules" Icon={Settings}>
          {([["Profanity Filter","Detects offensive comments and reviews",protect[0],MessageSquare],["Spam Detection","Identifies spam, links and repetitive content",protect[0],Layers3],["Repeat-Offender Restrictions","Monitors repeated policy violations",protect[2],UsersRound]] as const).map(([name,desc,on,Icon])=><div className="ya-rule" key={name}><span className="ya-rule-icon"><Icon size={21}/></span><span><strong>{name}</strong><small>{desc}</small></span><Badge tone={on?"green":"yellow"}>{on?"● On":"Off"}</Badge></div>)}
         </Section>
         <Section title="Moderation Statistics" Icon={ShieldCheck}>
          <div className="ya-mod-stats">
           {([["Warnings",members.reduce((n,m)=>n+m.warnings,0)+issuedWarnings.filter(w=>!members.some(m=>m.name===w.name)).length,ShieldAlert],["Temporary Suspensions",members.filter(m=>m.status==="Suspended").length,Clock3],["Permanent Bans",members.filter(m=>m.status==="Banned").length,Ban]] as const).map(([label,value,Icon])=><div key={label}><Icon size={24}/><strong>{value}</strong><small>{label}</small></div>)}
          </div>
         </Section>
       </div>
      </div>
    </div>}

    {page==="users"&&<div className="ya-users-screen">
     <div className="ya-metrics four"><Metric Icon={UsersRound} name="Total Accounts" value="2,468" detail="Reader & creator accounts"/><Metric Icon={PenLine} name="Creators" value="312" detail="Creator accounts"/><Metric Icon={Ban} name="Suspended Users" value={String(members.filter(m=>m.status==="Suspended").length)}/><Metric Icon={ShieldAlert} name="Warnings Issued" value={String(members.reduce((a,m)=>a+m.warnings,0))}/></div>
     <div className="ya-columns users-layout">
      <div className="ya-side-stack">
       <Section title="Members Directory" Icon={UsersRound} action={<div className="ya-filter-cluster"><Finder value={search} onChange={setSearch} placeholder="Search users by account name..."/><select aria-label="Role filter" value={roleFilter} onChange={e=>setRoleFilter(e.target.value)}><option>All</option><option>Reader</option><option>Creator</option></select><select aria-label="Status filter" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option>All</option><option>Active</option><option>Restricted</option><option>Suspended</option><option>Banned</option></select></div>}><div className="ya-table-scroller"><table className="ya-table"><thead><tr><th>Selected</th><th>Account Name</th><th>Role</th><th>Joined Date</th><th>Warnings</th><th>Account Status</th><th>Actions</th></tr></thead><tbody>{filteredMembers.map(m=><tr key={m.name} className={selectedMember===m.name?"focused":""}><td><input type="radio" name="admin-selected-user" aria-label={"Select "+m.name} checked={selectedMember===m.name} onChange={()=>setSelectedMember(m.name)}/></td><td><span className="ya-member-name"><span className="ya-review-avatar ya-member-avatar">{m.name.slice(0,1)}</span><span><strong>{m.name}</strong><small>{m.handle}</small></span></span></td><td><Badge>{m.role}</Badge></td><td>{m.joined}</td><td>{m.warnings}</td><td><Status value={m.status}/></td><td><button type="button" className="ya-button small" onClick={()=>setSelectedMember(m.name)}><Eye size={14}/> Inspect</button></td></tr>)}</tbody></table></div></Section>
       <Section title="Account Management" Icon={Shield} cls="ya-account-card"><div className="ya-account-grid"><div className="ya-account-profile"><span className="ya-big-avatar">{selected.name.slice(0,1)}</span><h3>{selected.name}</h3><small>{selected.handle}</small><p>{selected.role} · Joined {selected.joined}</p><Status value={selected.status}/><p>{selected.warnings} warnings recorded</p></div><div className="ya-warning-history"><h3>Warning History</h3>{selected.warnings>0?Array.from({length:Math.min(selected.warnings,4)},(_,i)=><div key={i}><ShieldAlert size={16}/><span>Warning #{selected.warnings-i}<small>{i===0?"Repeated content violations":"Community guidelines"}</small></span></div>):<p>No account warnings.</p>}</div><div className="ya-account-actions"><h3>Apply Account Action</h3><div className="ya-duration">{["24 hours","7 days","30 days","Permanent"].map(v=><button type="button" key={v} className={duration===v?"active":""} onClick={()=>setDuration(v)}>{v}</button>)}</div><label className="ya-field">Reason<select value={reason} onChange={e=>setReason(e.target.value)}>{["Repeated community violations","Offensive comments","Spam or abuse","Harassment","Other policy violations"].map(v=><option key={v}>{v}</option>)}</select></label><div className="ya-form-actions"><button type="button" className="ya-button primary" onClick={applyRestriction}><Ban size={14}/> {duration==="Permanent"?"Ban Account":"Apply Restriction"}</button><button type="button" className="ya-button" onClick={restoreAccount}><UserRoundCheck size={14}/> Restore Access</button></div></div></div></Section>
      </div>
      <div className="ya-side-stack"><Section title="Recent Activity" Icon={Activity}>{audit.slice(0,5).map((l,i)=><div className="ya-activity" key={i}><span className="ya-activity-dot"/><span><strong>{l.text}</strong><small>{l.kind}</small></span></div>)}</Section><Section title="System Status" Icon={ShieldCheck}>{[["Auto Publishing",publishing],["Content Moderation",protect[0]],["Spam & Profanity Filter",protect[0]]].map(([n,v])=><div className="ya-stat-line" key={String(n)}><span>{String(n)}</span><Badge tone={v?"green":"yellow"}>{v?"Active":"Off"}</Badge></div>)}</Section><Section title="Quick Actions" Icon={Sparkles}><div className="ya-quick-actions"><button onClick={()=>go("schedule")}><CalendarDays size={18}/> Add Release</button><button onClick={()=>go("moderation")}><Flag size={18}/> Review Reports</button><button onClick={()=>go("homepage")}><Home size={18}/> Manage Homepage</button><button onClick={()=>go("audit")}><History size={18}/> View Audit Logs</button></div></Section></div>
     </div>
    </div>}

    {page==="analytics"&&<div className="ya-analytics-screen">
      <div className="ya-metrics four"><Metric Icon={BookOpen} name="Reading Sessions" value="8,426" detail="+12.8%"/><Metric Icon={UsersRound} name="Active Readers" value="1,984" detail="+8.1%"/><Metric Icon={Star} name="Average Rating" value="4.8" detail="+0.06"/><Metric Icon={TrendingUp} name="New Follows" value="412" detail="+10.3%"/></div>
      <div className="ya-columns two-thirds"><Section title="Reading Engagement" Icon={Activity} cls="ya-analytics-engagement" action={<div className="ya-segment ya-analytics-range">{(["7","30"] as const).map(d=><button type="button" key={d} className={chartPeriod===d?"active":""} onClick={()=>setChartPeriod(d)}>{d} Days</button>)}</div>}><div className="ya-chart-heading"><span><strong>8,426</strong><small>Reading sessions</small></span><Badge tone="green">+12.8%</Badge></div><Graph points={chartPeriod==="7"?[22,39,31,52,58,73,87]:[35,44,49,41,62,68,84]}/><div className="ya-chart-legend"><i/> Reader activity</div></Section><Section title="Reader Retention" Icon={UsersRound} cls="ya-analytics-retention"><div className="ya-analytics-donut"><div className="ya-donut"><strong>73%</strong><span>Returning</span></div><div className="ya-analytics-retention-stats"><div><i/> Returning readers <strong>73%</strong></div><div><i/> New readers <strong>27%</strong></div></div></div></Section></div>
      <div className="ya-columns half"><Section title="Top Engaged Stories" Icon={Flame} cls="ya-analytics-ranking">{[...books].sort((a,b)=>parseFloat(b.change)-parseFloat(a.change)).slice(0,5).map((b,i)=><button type="button" className="ya-ranking" key={b.title} onClick={()=>findSeries(b.title)}><span>{String(i+1).padStart(2,"0")}</span><CoverTitle book={b}/><strong>+{b.change}</strong></button>)}</Section><Section title="Publishing Performance" Icon={CalendarDays} cls="ya-analytics-publishing">{[["Scheduled releases",releases.filter(r=>r.status==="Scheduled").length],["Pending submissions",countSub],["Published chapters",122],["Community ratings",reviews.length]].map(([title,value])=><div className="ya-stat-line" key={String(title)}><span>{title}</span><strong>{value}</strong></div>)}</Section></div>
    </div>}

    {page==="settings"&&<div className="ya-settings-screen">
      <div className="ya-columns half">
       <Section title="Automation Settings" Icon={Settings} cls="ya-settings-automation" action={<Badge tone={protect.some(Boolean)?"green":"yellow"}>{protect.some(Boolean)?"Active":"Paused"}</Badge>}>{[["Offensive Content Screening","Detect inappropriate comments and reviews."],["Automatic Warnings","Notify users after confirmed violations."],["Repeat Offender Restrictions","Apply temporary restrictions to repeat offenders."]].map(([name,desc],i)=><div className="ya-setting-row" key={name}><span className="ya-setting-icon">{i===0?<ShieldCheck size={21}/>:i===1?<ShieldAlert size={21}/>:<UsersRound size={21}/>}</span><span><strong>{name}</strong><small>{desc}</small></span><Badge tone={protect[i]?"green":"yellow"}>{protect[i]?"Enabled":"Off"}</Badge><Switch name={name} checked={protect[i]} onChange={v=>{setProtect(prev=>prev.map((old,j)=>j===i?v:old));act(name+" updated","Settings")}}/></div>)}</Section>
       <Section title="Workspace Preferences" Icon={Layers3} cls="ya-settings-preferences"><div className="ya-density-options">{["Comfortable","Compact"].map(v=><button type="button" key={v} onClick={()=>setDensity(v)} className={density===v?"chosen":""}><Layers3 size={26}/><strong>{v}</strong><small>{v==="Comfortable"?"Spacious, readable layout":"A denser information layout"}</small><span>{density===v?"●":"○"}</span></button>)}</div></Section>
      </div>
      <div className="ya-columns half">
       <Section title="Release Automation" Icon={CalendarDays} cls="ya-settings-release">{[["Scheduled Publishing","Publish approved chapters at their assigned time.",publishing,setPublishing],["Latest Chapters Automatic","Display published chapters in release order.",latest,setLatest]].map(([name,desc,on,update])=><div className="ya-setting-row" key={String(name)}><span className="ya-setting-icon"><CalendarCheck size={21}/></span><span><strong>{String(name)}</strong><small>{String(desc)}</small></span><Switch name={String(name)} checked={Boolean(on)} onChange={v=>(update as (n:boolean)=>void)(v)}/></div>)}<div className="ya-setting-row"><span className="ya-setting-icon"><Clock3 size={21}/></span><span><strong>Platform Timezone</strong><small>All releases use Philippine Standard Time.</small></span><Badge>Asia/Manila (UTC+8)</Badge></div></Section>
       <Section title="Notification Preferences" Icon={Bell} cls="ya-settings-notifications">{[["New Submissions","New creator uploads and requests"],["Publishing & Releases","Scheduled chapters and release activity"],["Moderation Alerts","Flagged comments and reports"],["System Updates","Maintenance and platform updates"]].map(([name,desc],i)=><div className="ya-setting-row" key={name}><span className="ya-setting-icon"><Bell size={20}/></span><span><strong>{name}</strong><small>{desc}</small></span><Switch name={name} checked={notices[i]} onChange={v=>setNotices(prev=>prev.map((old,j)=>i===j?v:old))}/></div>)}</Section>
      </div>
      <Section title="Access & Permissions" Icon={UsersRound} cls="ya-settings-access" action={<button type="button" className="ya-button" aria-expanded={accessOpen} onClick={()=>setAccessOpen(!accessOpen)}>Manage Access <ArrowRight size={15}/></button>}><div className="ya-access-grid"><div><UsersRound size={23}/><strong>6</strong><span>Administrator Accounts</span></div><div><Shield size={23}/><strong>3</strong><span>Roles</span></div><div><Layers3 size={23}/><strong>24</strong><span>Permissions</span></div><div><LockKeyhole size={23}/><strong>Active</strong><span>Access Policy</span></div></div>{accessOpen&&<div className="ya-access-roles"><h3>Access Roles</h3><div><strong>Administrator</strong><span>Platform management, moderation, and publishing</span></div><div><strong>Creator</strong><span>Manage owned series and chapter submissions</span></div><div><strong>Reader</strong><span>Access the library and community features</span></div></div>}</Section>
    </div>}

    {page==="audit"&&<div className="ya-audit-screen">
      <div className="ya-audit-metrics">
       <div><History size={24}/><span><small>Total Events</small><strong>{audit.length}</strong></span></div>
       <div><CalendarClock size={24}/><span><small>Publishing Actions</small><strong>{audit.filter(a=>a.kind==="Publishing"||a.kind==="Scheduling").length}</strong></span></div>
       <div><ShieldCheck size={24}/><span><small>Moderation Actions</small><strong>{audit.filter(a=>a.kind==="Moderation").length}</strong></span></div>
       <div><UsersRound size={24}/><span><small>Account Actions</small><strong>{audit.filter(a=>a.kind==="Users").length}</strong></span></div>
      </div>
      <Section title="Activity History" Icon={History} cls="ya-audit-history" action={<div className="ya-filter-cluster"><Finder value={search} onChange={v=>{setSearch(v);setAuditPage(1)}} placeholder="Search activity"/><select value={auditKind} onChange={e=>{setAuditKind(e.target.value);setAuditPage(1)}} aria-label="Activity type"><option>All</option><option>Publishing</option><option>Scheduling</option><option>Moderation</option><option>Users</option><option>Settings</option><option>Admin</option></select></div>}>
       <p className="ya-audit-description">Recent publishing, account, and moderation events across Yomikura.</p>
       <div className="ya-audit-table-head"><span>Activity</span><span>Category</span><span>Date & Time (PHT)</span><span>Details</span></div>
       <div className="ya-audit-list">
        {auditFiltered.slice((Math.min(auditPage,Math.max(1,Math.ceil(auditFiltered.length/8)))-1)*8,Math.min(auditPage,Math.max(1,Math.ceil(auditFiltered.length/8)))*8).map((item,i)=>{
         const originalIndex=audit.indexOf(item);
         return <div className="ya-audit-item" key={originalIndex}>
          <div className="ya-audit-row">
           <span className="ya-audit-activity"><span className="ya-setting-icon"><History size={20}/></span><span className="ya-audit-text"><strong>{item.text}</strong><small>Recorded platform activity</small></span></span>
           <Badge tone={item.kind==="Moderation"?"yellow":item.kind==="Publishing"?"green":"purple"}>{item.kind}</Badge>
           <time>{item.at}</time>
           <button type="button" className="ya-button small" aria-expanded={selectedAudit===originalIndex} onClick={()=>setSelectedAudit(selectedAudit===originalIndex?null:originalIndex)}>{selectedAudit===originalIndex?"Close":"Details"} <ChevronDown size={14}/></button>
          </div>
          {selectedAudit===originalIndex&&<div className="ya-audit-detail"><span><strong>Event</strong>{item.text}</span><span><strong>Category</strong>{item.kind}</span><span><strong>Timestamp</strong>{item.at}</span></div>}
         </div>;
        })}
        {auditFiltered.length===0&&<div className="ya-empty">No activity matches the selected filters.</div>}
       </div>
       <div className="ya-audit-footer"><span>{auditFiltered.length===0?"0":(Math.min(auditPage,Math.max(1,Math.ceil(auditFiltered.length/8)))-1)*8+1}–{Math.min(Math.min(auditPage,Math.max(1,Math.ceil(auditFiltered.length/8)))*8,auditFiltered.length)} of {auditFiltered.length} events</span>
        <nav aria-label="Audit history pages"><button type="button" onClick={()=>setAuditPage(p=>Math.max(1,p-1))} disabled={auditPage<=1}><ChevronLeft size={16}/></button>{Array.from({length:Math.ceil(auditFiltered.length/8)},(_,i)=><button type="button" className={auditPage===i+1?"active":""} key={i} onClick={()=>setAuditPage(i+1)}>{i+1}</button>)}<button type="button" disabled={auditPage>=Math.ceil(auditFiltered.length/8)} onClick={()=>setAuditPage(p=>p+1)}><ChevronRight size={16}/></button></nav>
       </div>
      </Section>
    </div>}
   </main>
  </div>
 </div>;
}
