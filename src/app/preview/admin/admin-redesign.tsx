"use client";

import Link from "next/link";
import {useMemo,useState,type ReactNode,type FormEvent} from "react";
import {
  Activity,ArrowDown,ArrowRight,ArrowUp,Ban,Bell,BookOpen,BookOpenText,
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
import "../role-preview.css";
import "./admin-redesign.css";

type Page="dashboard"|"series"|"chapters"|"homepage"|"schedule"|"submissions"|"reviews"|"moderation"|"users"|"analytics"|"settings"|"audit";
type Tab="queue"|"warnings"|"suspended";
type Member={name:string;handle:string;role:"Reader"|"Creator"|"Administrator";joined:string;warnings:number;status:"Active"|"Restricted"|"Suspended"|"Banned";until?:string};
type Review={id:number;user:string;title:string;body:string;rating:number;date:string;status:"Published"|"Flagged"|"Hidden"};
type Submission={id:number;title:string;chapter:string;creator:string;date:string;pages:number;assets:boolean;status:"Pending"|"Approved"|"Changes Requested"|"Rejected"};
type Release={id:number;title:string;chapter:string;date:string;time:string;status:"Scheduled"|"Paused"|"Published"};
type Alert={id:number;user:string;title:string;kind:string;confidence:number;time:string;body:string;status:"Flagged"|"Removed"|"Restored"};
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
const authors=["Rin Amagi","Shiori Minase","Haru Fujimoto","Aoi Tsubaki","Miyu Sakuragi","Kaede Aoi","Riku Minase","Natsuki Hoshino","Sora Minori","Ren Kaito","Hana Shiro"];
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
function formatDate(date:string){const [y,m,d]=date.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString("en-PH",{month:"short",day:"numeric",year:"numeric"});}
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
 const [seriesFilter,setSeriesFilter]=useState<"All"|"Manga"|"Light Novel">("All");
 const [chosenSeries,setChosenSeries]=useState(books[3].title);
 const [chapterFilter,setChapterFilter]=useState("All");
 const [chosenChapter,setChosenChapter]=useState(0);
 const [editingChapter,setEditingChapter]=useState(false);
 const [chapterEdit,setChapterEdit]=useState(chapterRows[0].chapter);
 const [releases,setReleases]=useState<Release[]>(initReleases);
 const [calendarMonth,setCalendarMonth]=useState(10);
 const [calendarYear,setCalendarYear]=useState(2026);
 const [calendarView,setCalendarView]=useState<"Month"|"Week">("Month");
 const [selectedDay,setSelectedDay]=useState("2026-11-25");
 const [releaseBook,setReleaseBook]=useState(books[3].title);
 const [releaseChapter,setReleaseChapter]=useState("");
 const [releaseDate,setReleaseDate]=useState("2026-11-28");
 const [releaseTime,setReleaseTime]=useState("20:00");
 const [submissions,setSubmissions]=useState<Submission[]>(initSubmissions);
 const [submissionIndex,setSubmissionIndex]=useState(1);
 const [submissionFilter,setSubmissionFilter]=useState("Pending");
 const [notes,setNotes]=useState("");
 const [subPage,setSubPage]=useState(1);
 const [reviews,setReviews]=useState<Review[]>(initReviews);
 const [reviewFilter,setReviewFilter]=useState<"Published"|"Flagged"|"Hidden">("Published");
 const [reviewPeriod,setReviewPeriod]=useState("30");
 const [alerts,setAlerts]=useState<Alert[]>(initAlerts);
 const [modTab,setModTab]=useState<Tab>("queue");
 const [modKind,setModKind]=useState("All");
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

 const go=(p:Page)=>{setPage(p);setSearch("");setMessage("");setShowSearch(false);setShowProfile(false);window.scrollTo({top:0,behavior:"instant"});};
 const act=(text:string,kind="Admin")=>{setMessage(text);setAudit(prev=>[{kind,text,at:"Nov 24 · PHT"},...prev].slice(0,32));};
 const countSub=submissions.filter(s=>s.status==="Pending").length;
 const countAlerts=alerts.filter(a=>a.status==="Flagged").length;
 const chosen=books.find(b=>b.title===chosenSeries)||books[0];
 const selected=members.find(m=>m.name===selectedMember)||members[0];
 const submission=submissions.find(s=>s.id===submissionIndex)||submissions[0];
 const currentChapter=chapterRows[chosenChapter]||chapterRows[0];
 const filteredBooks=books.filter(b=>(seriesFilter==="All"||b.type===seriesFilter)&&(b.title+" "+b.jp+" "+b.tags.join(" ")).toLowerCase().includes(search.toLowerCase()));
 const filteredChapters=chapterRows.map((v,i)=>({...v,index:i})).filter(r=>(chapterFilter==="All"||r.status===chapterFilter)&&(r.book.title+" "+r.chapter).toLowerCase().includes(search.toLowerCase()));
 const visibleReviews=reviews.filter(r=>r.status===reviewFilter&&(r.title+" "+r.user+" "+r.body).toLowerCase().includes(search.toLowerCase()));
 const filteredMembers=members.filter(m=>(roleFilter==="All"||m.role===roleFilter)&&(statusFilter==="All"||m.status===statusFilter)&&(m.name+" "+m.handle).toLowerCase().includes(search.toLowerCase()));
 const filteredSubmissions=submissions.filter(s=>(submissionFilter==="All"||s.status===submissionFilter)&&(s.title+" "+s.chapter+" "+s.creator).toLowerCase().includes(search.toLowerCase()));
 const matchingGlobal=[...books.map(b=>({label:b.title,page:"series" as Page})),...members.map(m=>({label:m.name,page:"users" as Page}))].filter(v=>v.label.toLowerCase().includes(globalSearch.toLowerCase())).slice(0,6);
 const monthName=new Date(calendarYear,calendarMonth,1).toLocaleDateString("en-PH",{month:"long",year:"numeric"});
 const goMonth=(diff:number)=>{const date=new Date(calendarYear,calendarMonth+diff,1);setCalendarYear(date.getFullYear());setCalendarMonth(date.getMonth());};
 const days=useMemo(()=>{const start=new Date(calendarYear,calendarMonth,1);const count=new Date(calendarYear,calendarMonth+1,0).getDate();return [...Array(start.getDay()).fill(null),...Array.from({length:count},(_,i)=>i+1)] as (number|null)[];},[calendarMonth,calendarYear]);
 const dayKey=(d:number)=>calendarYear+"-"+String(calendarMonth+1).padStart(2,"0")+"-"+String(d).padStart(2,"0");
 const setReleaseState=(id:number,status:Release["status"])=>{setReleases(prev=>prev.map(r=>r.id===id?{...r,status}:r));act("Release status updated","Scheduling");};
 const submitRelease=(e:FormEvent)=>{e.preventDefault();if(!releaseBook||!releaseChapter.trim()||!releaseDate)return;setReleases(prev=>[...prev,{id:Date.now(),title:releaseBook,chapter:releaseChapter.trim(),date:releaseDate,time:releaseTime,status:"Scheduled"}]);setSelectedDay(releaseDate);setReleaseChapter("");act("Chapter scheduled for "+formatDate(releaseDate)+" at "+releaseTime+" PHT","Scheduling");};
 const changeSubmission=(status:Submission["status"])=>{setSubmissions(prev=>prev.map(s=>s.id===submissionIndex?{...s,status}:s));act("Submission "+status.toLowerCase()+" · "+submission.title,"Publishing");};
 const changeReview=(id:number,status:Review["status"])=>{setReviews(prev=>prev.map(r=>r.id===id?{...r,status}:r));act("Review "+status.toLowerCase(),"Moderation");};
 const changeAlert=(id:number,status:Alert["status"])=>{setAlerts(prev=>prev.map(a=>a.id===id?{...a,status}:a));act("Flagged content "+status.toLowerCase(),"Moderation");};
 const applyRestriction=()=>{setMembers(prev=>prev.map(m=>m.name===selectedMember?{...m,status:duration==="Permanent"?"Banned":"Suspended",until:duration==="Permanent"?undefined:duration}:m));act(selectedMember+" account restricted · "+reason,"Users");};
 const restoreAccount=()=>{setMembers(prev=>prev.map(m=>m.name===selectedMember?{...m,status:"Active",until:undefined}:m));act(selectedMember+" access restored","Users");};
 const focused=(p:Page,term?:string)=>{go(p);if(term)setSearch(term)};
 const findSeries=(title:string)=>{setChosenSeries(title);focused("series",title)};
 const openSchedule=(title:string,chapter?:string)=>{setReleaseBook(title);if(chapter)setReleaseChapter(chapter);go("schedule")};
 const onKeyGlobal=(e:React.KeyboardEvent<HTMLInputElement>)=>{if(e.key==="Enter"&&matchingGlobal.length){const first=matchingGlobal[0];setGlobalSearch("");go(first.page);setSearch(first.label);}};

 return <div className={"ym-home ym-role-preview rp-admin ya-app "+(density==="Compact"?"ya-compact":"")}>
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
   <aside className="ya-sidebar"><nav aria-label="Admin sections">{groups.map((group,i)=><div className="ya-nav-group" key={i}>{group.title&&<span className="ya-nav-label">{group.title}</span>}{group.items.map(item=><button type="button" key={item.page} className={"ya-nav-item"+(page===item.page?" selected":"")} aria-current={page===item.page?"page":undefined} onClick={()=>go(item.page)}><item.Icon size={18}/><span>{item.label}</span>{item.page==="submissions"&&countSub>0&&<b>{countSub}</b>}{item.page==="moderation"&&countAlerts>0&&<b>{countAlerts}</b>}</button>)}</div>)}</nav><div className="ya-sidebar-scenery" aria-hidden="true"/></aside>
   <main className="ya-main" id="admin-content">
    <div className="ya-page-heading"><div><h1>{headings[page][0]}</h1><p>{headings[page][1]}</p></div>{page==="schedule"&&<Badge tone="green"><CheckCircle2 size={14}/> Automated Publishing Enabled</Badge>}</div>
    {message&&<div className="ya-toast" role="status"><CheckCircle2 size={16}/>{message}<button type="button" aria-label="Dismiss" onClick={()=>setMessage("")}><X size={15}/></button></div>}
    {page==="homepage"&&<HomepageManager featured={featured} setFeatured={setFeatured} categories={categories} setCategories={setCategories} excluded={excluded} setExcluded={setExcluded} communityVisible={communityVisible} setCommunityVisible={setCommunityVisible} reviews={reviews} onRecord={act} onNavigate={p=>go(p==="reviews"?"reviews":"schedule")}/>}

    {page==="dashboard"&&<>
     <div className="ya-metrics five">
      <Metric Icon={UsersRound} name="Total Users" value="2,468" detail="+4.8%" go={()=>go("users")}/>
      <Metric Icon={BookOpen} name="Published Titles" value={String(books.length)} detail="+2.1%" go={()=>go("series")}/>
      <Metric Icon={Layers3} name="Total Chapters" value="128" detail="+6.3%" go={()=>go("chapters")}/>
      <Metric Icon={Star} name="Reviews & Ratings" value="18,420" detail="+5.7%" go={()=>go("reviews")}/>
      <Metric Icon={CalendarDays} name="Scheduled Releases" value={String(releases.filter(r=>r.status==="Scheduled").length)} detail="Upcoming" go={()=>go("schedule")}/>
     </div>
     <div className="ya-columns two-thirds">
      <Section title="Platform Engagement" Icon={TrendingUp} action={<div className="ya-tabs-mini"><button className={chartPeriod==="7"?"active":""} onClick={()=>setChartPeriod("7")}>7 Days</button><button className={chartPeriod==="30"?"active":""} onClick={()=>setChartPeriod("30")}>30 Days</button></div>}><div className="ya-graph-top"><strong>{chartPeriod==="7"?"8,426":"32,184"}</strong><span>Reading sessions</span><Badge tone="green">+12.8%</Badge></div><Graph points={chartPeriod==="7"?[25,40,39,55,66,60,83]:[24,35,48,39,57,71,87]}/></Section>
      <Section title="Content by Type" Icon={Layers3}><div className="ya-donut-wrap"><div className="ya-donut"><strong>{books.length}</strong><span>Titles</span></div><div className="ya-donut-legend"><span>Manga <strong>{books.filter(b=>b.type==="Manga").length}</strong></span><span>Light Novels <strong>{books.filter(b=>b.type==="Light Novel").length}</strong></span></div></div></Section>
     </div>
     <div className="ya-columns three">
      <Section title="Scheduled Releases" Icon={CalendarDays} action={<button className="ya-link" onClick={()=>go("schedule")}>View All <ArrowRight size={14}/></button>}>{releases.filter(r=>r.status==="Scheduled").slice(0,3).map(r=><button className="ya-condensed" type="button" key={r.id} onClick={()=>openSchedule(r.title,r.chapter)}><span className="ya-date-box"><strong>{r.date.slice(8)}</strong><small>{new Date(r.date+"T12:00").toLocaleDateString("en-PH",{month:"short"})}</small></span><span><strong>{r.title}</strong><small>{r.chapter}</small></span><em>{r.time} PHT</em></button>)}</Section>
      <Section title="Moderation Overview" Icon={ShieldCheck}>{[["Flagged Comments",countAlerts],["User Warnings",members.reduce((v,m)=>v+m.warnings,0)],["Temporary Suspensions",members.filter(m=>m.status==="Suspended").length],["Permanent Bans",members.filter(m=>m.status==="Banned").length]].map(([title,num])=><button className="ya-stat-line" key={title} type="button" onClick={()=>go("moderation")}><span>{title}</span><strong>{num}</strong><ChevronRight size={15}/></button>)}</Section>
      <Section title="System Status" Icon={ShieldCheck}>{[["Auto Publishing",publishing],["Content Moderation",protect[0]],["Spam & Profanity Filter",protect[0]]].map(([title,on])=><div className="ya-stat-line" key={String(title)}><span>{String(title)}</span><Badge tone={on?"green":"yellow"}>{on?"Active":"Paused"}</Badge></div>)}</Section>
     </div>
     <div className="ya-columns half">
      <Section title="Pending Approvals" Icon={FileCheck2} action={<button className="ya-link" onClick={()=>go("submissions")}>View All <ArrowRight size={14}/></button>}>{submissions.filter(s=>s.status==="Pending").slice(0,3).map(s=><div className="ya-approval" key={s.id}><CoverTitle book={books.find(b=>b.title===s.title)||books[0]} subtitle={s.chapter}/><button type="button" className="ya-button primary" onClick={()=>{setSubmissions(prev=>prev.map(v=>v.id===s.id?{...v,status:"Approved"}:v));act("Submission approved","Publishing")}}>Approve</button><button type="button" className="ya-button" onClick={()=>{setSubmissionIndex(s.id);go("submissions")}}>Review</button></div>)}</Section>
      <Section title="Recent Activity" Icon={History} action={<button className="ya-link" onClick={()=>go("audit")}>View All <ArrowRight size={14}/></button>}>{audit.slice(0,3).map((l,i)=><div className="ya-activity" key={i}><span className="ya-activity-dot"/><span><strong>{l.text}</strong><small>{l.kind}</small></span><time>{l.at.split("·").pop()}</time></div>)}</Section>
     </div>
    </>}

    {page==="series"&&<>
     <div className="ya-toolbar"><div className="ya-segment">{(["All","Manga","Light Novel"] as const).map(v=><button type="button" key={v} className={seriesFilter===v?"active":""} onClick={()=>setSeriesFilter(v)}>{v==="All"?"All Titles":v==="Light Novel"?"Light Novels":v}</button>)}</div><Finder value={search} onChange={setSearch} placeholder="Search titles or Japanese titles"/></div>
     <Section title="Series Collection" Icon={BookOpen} action={<Badge>{filteredBooks.length} titles</Badge>}>
      <div className="ya-table-scroller"><table className="ya-table"><thead><tr><th>#</th><th>Title / Japanese Subtitle</th><th>Format</th><th>Genres</th><th>Author</th><th>Chapters</th><th>Status</th><th>Rating</th><th>Action</th></tr></thead><tbody>{filteredBooks.map((b,i)=><tr key={b.title} className={chosenSeries===b.title?"focused":""}><td>{i+1}</td><td><CoverTitle book={b}/></td><td><Badge>{b.type}</Badge></td><td><div className="ya-tags">{b.tags.slice(0,3).map(t=><span key={t}>{t}</span>)}</div></td><td>{authors[books.indexOf(b)]}</td><td>{[56,25,24,41,67,42,18,27,67,92,12][books.indexOf(b)]}</td><td><Status value={i%7===4?"Completed":"Ongoing"}/></td><td className="ya-rating"><Star size={14} fill="currentColor"/> {b.rating}</td><td><button className="ya-button small" type="button" onClick={()=>setChosenSeries(b.title)}><Search size={14}/> Inspect</button></td></tr>)}</tbody></table></div>
     </Section>
     <Section title="Series Inspector" Icon={Layers3} action={<span className="ya-small-muted">Selected: {chosen.title}</span>} cls="ya-inspector"><div className="ya-series-inspector"><Img book={chosen} wide/><div className="ya-inspector-main"><h3>{chosen.title}</h3><p lang="ja">{chosen.jp}</p><div className="ya-tags">{chosen.tags.map(t=><span key={t}>{t}</span>)}</div><p className="ya-description">Explore the world of {chosen.title}, its characters, chapters, and evolving storyline. Review the publication details and manage its visibility on Yomikura.</p></div><div className="ya-inspector-meta"><div><span>Format</span><strong>{chosen.type}</strong></div><div><span>Publication Status</span><Status value="Ongoing"/></div><div><span>Total Chapters</span><strong>{[56,25,24,41,67,42,18,27,67,92,12][books.indexOf(chosen)]}</strong></div><div><span>Average Rating</span><strong className="ya-rating"><Star size={13} fill="currentColor"/> {chosen.rating}</strong></div></div><div className="ya-inspector-actions"><button type="button" className="ya-button primary" onClick={()=>act("Metadata editor opened for "+chosen.title,"Publishing")}><Edit3 size={15}/> Edit Metadata</button><button type="button" className="ya-button" onClick={()=>{setFeatured(prev=>prev.includes(chosen.title)?prev:[...prev,chosen.title]);go("homepage")}}><Star size={15}/> Feature on Homepage</button><button type="button" className="ya-button" onClick={()=>focused("chapters",chosen.title)}><BookOpen size={15}/> Open Chapters</button></div></div></Section>
    </>}

    {page==="chapters"&&<>
     <div className="ya-metrics four"><Metric Icon={Layers3} name="Total Chapters" value="128" detail="+6.3%"/><Metric Icon={CalendarDays} name="Scheduled Chapters" value={String(chapterRows.filter(c=>c.status==="Scheduled").length)} detail="Upcoming"/><Metric Icon={FileText} name="Drafts" value={String(chapterRows.filter(c=>c.status==="Draft").length)}/><Metric Icon={CheckCircle2} name="Published Chapters" value="122" detail="+6.2%"/></div>
     <div className="ya-toolbar"><Finder value={search} onChange={setSearch} placeholder="Search chapters by series, number, or title"/><div className="ya-select-inline"><label>Status <select value={chapterFilter} onChange={e=>setChapterFilter(e.target.value)}><option>All</option><option>Published</option><option>Scheduled</option><option>Draft</option></select></label></div></div>
     <div className="ya-columns chapter-layout">
      <Section title="Chapter Library" Icon={BookOpenText} action={<span className="ya-small-muted">{filteredChapters.length} chapters</span>}><div className="ya-table-scroller"><table className="ya-table ya-chapter-table"><thead><tr><th>Series</th><th>Chapter (No. & Title)</th><th>Format</th><th>Status</th><th>Scheduled Time</th><th>Last Updated</th><th>Action</th></tr></thead><tbody>{filteredChapters.map(row=><tr key={row.index} className={chosenChapter===row.index?"focused":""}><td><CoverTitle book={row.book} subtitle={row.book.tags.join(" · ")}/></td><td><strong>{row.chapter}</strong></td><td>{row.book.type}</td><td><Status value={row.status}/></td><td>{row.when}</td><td>{row.updated}</td><td><button type="button" className="ya-button small" onClick={()=>{setChosenChapter(row.index);setEditingChapter(false);setChapterEdit(row.chapter);}}>Inspect</button></td></tr>)}</tbody></table></div></Section>
      <Section title="Chapter Details" Icon={BookOpenText} cls="ya-chapter-details"><div className="ya-detail-cover"><Img book={currentChapter.book} wide/><span><h3>{currentChapter.book.title}</h3><p>{currentChapter.chapter}</p><Status value={currentChapter.status}/></span></div><div className="ya-properties">{[["Series",currentChapter.book.title],["Chapter",currentChapter.chapter],["Format",currentChapter.book.type],["Page Count",currentChapter.pages+" pages"],["Scheduled Time",currentChapter.when],["Last Updated",currentChapter.updated]].map(([a,b])=><div key={a}><span>{a}</span><strong>{b}</strong></div>)}</div>{editingChapter&&<label className="ya-field">Chapter title<input value={chapterEdit} onChange={e=>setChapterEdit(e.target.value)}/></label>}<div className="ya-action-stack"><button className="ya-button primary" type="button" onClick={()=>openSchedule(currentChapter.book.title,currentChapter.chapter)}><CalendarDays size={15}/> Schedule Release</button><button className="ya-button" type="button" onClick={()=>{if(editingChapter){act("Chapter details updated","Publishing");setEditingChapter(false)}else setEditingChapter(true)}}><Edit3 size={15}/> {editingChapter?"Save Chapter":"Edit Chapter"}</button><button className="ya-button" type="button" onClick={()=>go("submissions")}><FileText size={15}/> View Submission</button></div></Section>
     </div>
    </>}

    {page==="schedule"&&<>
      <div className="ya-metrics four"><Metric Icon={CalendarDays} name="Scheduled" value={String(releases.filter(r=>r.status==="Scheduled").length)}/><Metric Icon={CalendarCheck} name="Today" value={String(releases.filter(r=>r.date==="2026-11-24").length)}/><Metric Icon={Layers3} name="This Week" value={String(releases.filter(r=>r.status==="Scheduled").length)}/><Metric Icon={PauseCircle} name="Paused" value={String(releases.filter(r=>r.status==="Paused").length)}/></div>
      <div className="ya-columns calendar-layout">
       <Section title="Release Calendar" Icon={CalendarDays} action={<div className="ya-cal-tools"><div className="ya-tabs-mini"><button type="button" className={calendarView==="Month"?"active":""} onClick={()=>setCalendarView("Month")}>Month</button><button type="button" className={calendarView==="Week"?"active":""} onClick={()=>setCalendarView("Week")}>Week</button></div><button className="ya-button small" onClick={()=>{setCalendarMonth(10);setCalendarYear(2026);setSelectedDay("2026-11-24")}}>Today</button><button className="ya-icon" onClick={()=>goMonth(-1)} aria-label="Previous month"><ChevronLeft size={17}/></button><span>{monthName}</span><button className="ya-icon" onClick={()=>goMonth(1)} aria-label="Next month"><ChevronRight size={17}/></button></div>}>
        <div className="ya-calendar-weekdays">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=><span key={d}>{d}</span>)}</div><div className={"ya-calendar-grid"+(calendarView==="Week"?" show-week":"")}>{days.map((d,i)=>{if(!d)return <div className="empty" key={"empty"+i}/>;const day=dayKey(d);const dayReleases=releases.filter(r=>r.date===day);return <button type="button" key={day} className={"ya-calendar-day"+(selectedDay===day?" selected":"")+(day==="2026-11-24"?" today":"")} onClick={()=>setSelectedDay(day)}><span>{d}</span>{dayReleases.length>0&&<small>{dayReleases.length} {dayReleases.length===1?"Release":"Releases"}</small>}</button>})}</div><div className="ya-calendar-legend"><span><i/> Scheduled release</span><span><i/> Multiple releases</span><span><i/> Paused</span></div>
       </Section>
       <div className="ya-side-stack">
        <Section title="Upcoming Publications" Icon={BookOpen} action={<Badge>{releases.filter(r=>r.status==="Scheduled").length} upcoming</Badge>}>{[...releases].filter(r=>r.status!=="Published").sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(r=><div className="ya-release-row" key={r.id}><span className="ya-date-box"><strong>{r.date.slice(8)}</strong><small>{new Date(r.date+"T12:00").toLocaleDateString("en-PH",{month:"short"})}</small></span><span><strong>{r.title}</strong><small>{r.chapter} · {r.time} PHT</small></span><button type="button" aria-label={r.status==="Paused"?"Resume release":"Pause release"} className="ya-icon" onClick={()=>setReleaseState(r.id,r.status==="Paused"?"Scheduled":"Paused")}>{r.status==="Paused"?<CalendarCheck size={16}/>:<PauseCircle size={16}/>}</button></div>)}</Section>
        <Section title="Schedule a Chapter" Icon={CalendarClock}><form className="ya-schedule-form" onSubmit={submitRelease}><label className="ya-field">Series<select value={releaseBook} onChange={e=>setReleaseBook(e.target.value)}>{books.map(b=><option key={b.title}>{b.title}</option>)}</select></label><label className="ya-field">Chapter<input value={releaseChapter} onChange={e=>setReleaseChapter(e.target.value)} placeholder="Chapter number and title" required/></label><div className="ya-form-split"><label className="ya-field">Release Date<input type="date" value={releaseDate} onChange={e=>setReleaseDate(e.target.value)} required/></label><label className="ya-field">Release Time<input type="time" value={releaseTime} onChange={e=>setReleaseTime(e.target.value)} required/></label></div><span className="ya-timezone"><Clock3 size={15}/> Asia/Manila (UTC+8)</span><div className="ya-form-actions"><button type="button" className="ya-button" onClick={()=>{setReleaseChapter("");setReleaseDate("2026-11-28");setReleaseTime("20:00")}}>Clear</button><button className="ya-button primary" type="submit"><CalendarCheck size={16}/> Schedule Release</button></div></form></Section>
       </div>
      </div>
    </>}

    {page==="submissions"&&<>
      <div className="ya-metrics four"><Metric Icon={FolderOpen} name="Pending" value={String(countSub)}/><Metric Icon={CheckCircle2} name="Approved Today" value={String(submissions.filter(s=>s.status==="Approved").length)}/><Metric Icon={Edit3} name="Changes Requested" value={String(submissions.filter(s=>s.status==="Changes Requested").length)}/><Metric Icon={CalendarDays} name="Ready for Scheduling" value={String(submissions.filter(s=>s.status==="Approved").length)}/></div>
      <div className="ya-columns submission-layout">
       <Section title="Creator Submissions" Icon={FileCheck2} action={<select value={submissionFilter} onChange={e=>{setSubmissionFilter(e.target.value);setSubPage(1);}} aria-label="Submission status"><option>Pending</option><option>All</option><option>Approved</option><option>Changes Requested</option><option>Rejected</option></select>}>
        <div className="ya-sub-list">{filteredSubmissions.slice((subPage-1)*5,subPage*5).map(s=>{const b=books.find(b=>b.title===s.title)||books[0];return <button type="button" className={"ya-sub-row"+(submissionIndex===s.id?" chosen":"")} onClick={()=>{setSubmissionIndex(s.id);setNotes("")}} key={s.id}><Img book={b}/><span className="ya-sub-info"><strong>{s.title}</strong><small>{s.chapter}</small><small>{s.creator} · {s.date}</small></span><span className="ya-sub-check"><span><CheckCircle2 size={13}/> Pages ({s.pages})</span><span><CheckCircle2 size={13}/> Cover</span><span><CheckCircle2 size={13}/> Metadata</span></span><Status value={s.status}/><ChevronRight size={16}/></button>})}</div>
        <div className="ya-pagination"><span>{filteredSubmissions.length} submissions</span><button type="button" disabled={subPage<=1} onClick={()=>setSubPage(subPage-1)}>Previous</button><b>{subPage}</b><button type="button" disabled={subPage*5>=filteredSubmissions.length} onClick={()=>setSubPage(subPage+1)}>Next</button></div>
       </Section>
       <Section title="Submission Details" Icon={FileText} action={<span className="ya-small-muted">#{String(submission.id).padStart(5,"0")}</span>}><div className="ya-sub-detail"><CoverTitle book={books.find(b=>b.title===submission.title)||books[0]} subtitle={submission.chapter}/><Status value={submission.status}/></div><div className="ya-sub-previewer"><div className="ya-paper-art" role="img" aria-label="Manga panel illustration"/><span>Chapter Preview</span></div><div className="ya-sub-metadata"><h3>Metadata & Asset Checklist</h3>{[["Chapter pages",submission.pages+" / "+submission.pages],["Cover image","1 / 1"],["Chapter metadata","Complete"],["Series linking","Linked"],["Additional assets",submission.assets?"Complete":"Needs attention"]].map(([label,value])=><div key={label}><CheckCircle2 size={14}/>{label}<strong>{value}</strong></div>)}</div><label className="ya-field">Review Notes<textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Feedback for the creator"/></label><div className="ya-form-actions"><button type="button" className="ya-button primary" onClick={()=>changeSubmission("Approved")}><Check size={15}/> Approve</button><button type="button" className="ya-button" onClick={()=>changeSubmission("Changes Requested")}>Request Changes</button><button type="button" className="ya-button danger" onClick={()=>changeSubmission("Rejected")}>Reject</button></div></Section>
      </div>
    </>}

    {page==="reviews"&&<>
      <div className="ya-toolbar"><div className="ya-segment">{(["Published","Flagged","Hidden"] as const).map(v=><button type="button" key={v} className={reviewFilter===v?"active":""} onClick={()=>setReviewFilter(v)}>{v}</button>)}</div><select value={reviewPeriod} onChange={e=>setReviewPeriod(e.target.value)} aria-label="Rating period"><option value="7">Last 7 Days</option><option value="30">Last 30 Days</option><option value="90">Last 90 Days</option></select></div>
      <div className="ya-columns review-top">
       <Section title="Rating Summary" Icon={Star}><div className="ya-rating-summary"><div className="ya-big-rating"><strong>4.8</strong><span>/ 5</span><div>{"★ ★ ★ ★ ★"}</div><small>Overall Score</small></div><div className="ya-rating-bars"><h3>Rating Distribution</h3>{[["5",80],["4",13],["3",4],["2",2],["1",1]].map(([star,n])=><div key={star}><span>{star} ★</span><i><b style={{width:n+"%"}}/></i><strong>{n}%</strong></div>)}</div><div className="ya-rating-trends"><h3>Trends</h3><div><Star size={17}/> Overall Score <strong>+0.06</strong></div><div><MessageSquare size={17}/> Total Reviews <strong>+12.8%</strong></div><div><UsersRound size={17}/> Unique Reviewers <strong>+9.4%</strong></div></div></div></Section>
       <Section title="Recent Ratings Activity" Icon={Activity}><Graph compact points={reviewPeriod==="7"?[56,62,60,63,68,70,76]:[53,57,62,60,66,72,82]}/></Section>
      </div>
      <div className="ya-columns review-bottom">
       <Section title="Reader Reviews" Icon={MessageSquare} action={<Finder value={search} onChange={setSearch} placeholder="Search reviews"/>}>
        {visibleReviews.map(r=><div className="ya-review-row" key={r.id}><span className="ya-review-avatar"><UserRound size={18}/></span><span className="ya-review-details"><strong>{r.user}</strong><small>{r.title} · {r.date}</small><p>{r.body}</p></span><span className="ya-review-score">{"★".repeat(r.rating)}</span><button type="button" className="ya-icon" aria-label={"Flag review by "+r.user} onClick={()=>changeReview(r.id,r.status==="Flagged"?"Published":"Flagged")}><Flag size={16}/></button></div>)}
        {visibleReviews.length===0&&<div className="ya-empty">No reviews match this filter.</div>}
       </Section>
       <Section title="Flagged / Hidden Reviews" Icon={ShieldAlert} action={<Badge tone="yellow">{reviews.filter(r=>r.status!=="Published").length} to review</Badge>}>
        {reviews.filter(r=>r.status!=="Published").map(r=><div className="ya-review-alert" key={r.id}><CoverTitle book={books.find(b=>b.title===r.title)||books[0]} subtitle={r.status+" · "+r.user}/><p>{r.body}</p><div><button type="button" className="ya-button small" onClick={()=>changeReview(r.id,"Published")}><Check size={14}/> Restore</button><button type="button" className="ya-button small danger" onClick={()=>changeReview(r.id,"Hidden")}><EyeOff size={14}/> Hide</button></div></div>)}
        <div className="ya-stat-foot"><div><strong>{reviews.length}</strong><small>Total reviews</small></div><div><strong>{reviews.filter(r=>r.status==="Flagged").length}</strong><small>Flagged</small></div><div><strong>{reviews.filter(r=>r.status==="Hidden").length}</strong><small>Hidden</small></div></div><button className="ya-button wide" type="button" onClick={()=>{setReviewFilter("Flagged");setSearch("");}}>Review All <ArrowRight size={14}/></button>
       </Section>
      </div>
    </>}

    {page==="moderation"&&<>
      <div className="ya-guard-banner"><ShieldCheck size={31}/><span><strong>Automatic Moderation {protect[0]?"Active":"Paused"}</strong><small>Content screening, warnings, and community safety monitoring.</small></span><Badge tone={protect[0]?"green":"yellow"}>{protect[0]?"Active":"Paused"}</Badge></div>
      <div className="ya-columns moderation-layout">
       <div><div className="ya-segment ya-mod-tabs">{([["queue","Review Queue"],["warnings","Warnings"],["suspended","Suspended Users"]] as const).map(([value,label])=><button type="button" key={value} className={modTab===value?"active":""} onClick={()=>setModTab(value)}>{label} {value==="queue"?alerts.filter(a=>a.status==="Flagged").length:value==="warnings"?members.reduce((n,m)=>n+m.warnings,0):members.filter(m=>["Suspended","Banned"].includes(m.status)).length}</button>)}</div>
        {modTab==="queue"&&<Section title="Review Queue" Icon={Flag} action={<select value={modKind} onChange={e=>setModKind(e.target.value)} aria-label="Filter offense"><option value="All">All offenses</option>{[...new Set(alerts.map(a=>a.kind))].map(k=><option key={k}>{k}</option>)}</select>}><div className="ya-mod-list">{alerts.filter(a=>a.status==="Flagged"&&(modKind==="All"||a.kind===modKind)).map(a=><div className="ya-mod-row" key={a.id}><span className="ya-review-avatar"><ShieldAlert size={19}/></span><span className="ya-mod-main"><strong>{a.user}</strong><small>{a.title}</small><p>{a.body}</p></span><span className="ya-mod-class"><Badge tone="yellow">{a.kind}</Badge><small>{a.confidence}% confidence</small></span><span className="ya-mod-time">{a.time}</span><div className="ya-mod-actions"><button type="button" className="ya-button small danger" onClick={()=>changeAlert(a.id,"Removed")}><X size={14}/> Remove</button><button type="button" className="ya-button small" onClick={()=>changeAlert(a.id,"Restored")}><Check size={14}/> Restore</button><button type="button" className="ya-button small" onClick={()=>{setMembers(prev=>prev.map(m=>m.name===a.user?{...m,warnings:m.warnings+1}:m));act("Warning issued to "+a.user,"Moderation");}}>Warn</button></div></div>)}</div>{alerts.every(a=>a.status!=="Flagged")&&<div className="ya-empty">No flagged items require review.</div>}</Section>}
        {modTab==="warnings"&&<Section title="Warning History" Icon={ShieldAlert}><div className="ya-table-scroller"><table className="ya-table"><thead><tr><th>User</th><th>Warnings</th><th>Account status</th><th>Action</th></tr></thead><tbody>{members.filter(m=>m.warnings>0).map(m=><tr key={m.name}><td>{m.name}</td><td>{m.warnings}</td><td><Status value={m.status}/></td><td><button className="ya-button small" onClick={()=>{setSelectedMember(m.name);go("users")}}>Manage</button></td></tr>)}</tbody></table></div></Section>}
        {modTab==="suspended"&&<Section title="Suspended Users" Icon={Ban}>{members.filter(m=>["Suspended","Banned"].includes(m.status)).map(m=><div className="ya-stat-line" key={m.name}><span>{m.name}</span><Status value={m.status}/><button type="button" className="ya-button small" onClick={()=>{setSelectedMember(m.name);go("users")}}>Manage</button></div>)}</Section>}
       </div>
       <div className="ya-side-stack"><Section title="Automation Rules" Icon={Settings}>{[["Profanity Filter","Offensive comments and reviews",protect[0]],["Spam Detection","Repeated links and promotions",protect[0]],["Repeat-Offender Restrictions","Warnings and temporary suspensions",protect[2]]].map(([name,desc,on])=><div className="ya-rule" key={String(name)}><ShieldCheck size={18}/><span><strong>{String(name)}</strong><small>{String(desc)}</small></span><Badge tone={on?"green":"yellow"}>{on?"On":"Off"}</Badge></div>)}</Section><Section title="Moderation Statistics" Icon={Activity}><div className="ya-mod-stats">{[["Warnings",members.reduce((a,m)=>a+m.warnings,0)],["Temporary Suspensions",members.filter(m=>m.status==="Suspended").length],["Permanent Bans",members.filter(m=>m.status==="Banned").length]].map(([name,n])=><div key={String(name)}><strong>{n}</strong><small>{name}</small></div>)}</div></Section></div>
      </div>
    </>}

    {page==="users"&&<>
     <div className="ya-metrics four"><Metric Icon={UsersRound} name="Total Accounts" value="2,468" detail="+4.6%"/><Metric Icon={PenLine} name="Creators" value="312" detail="+7.9%"/><Metric Icon={Ban} name="Suspended Users" value={String(members.filter(m=>m.status==="Suspended").length)}/><Metric Icon={ShieldAlert} name="Warnings Issued" value={String(members.reduce((a,m)=>a+m.warnings,0))}/></div>
     <div className="ya-columns users-layout">
      <div className="ya-side-stack">
       <Section title="Members Directory" Icon={UsersRound} action={<div className="ya-filter-cluster"><Finder value={search} onChange={setSearch} placeholder="Search user accounts"/><select aria-label="Role filter" value={roleFilter} onChange={e=>setRoleFilter(e.target.value)}><option>All</option><option>Reader</option><option>Creator</option></select><select aria-label="Status filter" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option>All</option><option>Active</option><option>Restricted</option><option>Suspended</option><option>Banned</option></select></div>}><div className="ya-table-scroller"><table className="ya-table"><thead><tr><th>Account</th><th>Role</th><th>Joined Date</th><th>Warnings</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filteredMembers.map(m=><tr key={m.name} className={selectedMember===m.name?"focused":""}><td><span className="ya-member-name"><span className="ya-review-avatar"><UserRound size={16}/></span><span><strong>{m.name}</strong><small>{m.handle}</small></span></span></td><td><Badge>{m.role}</Badge></td><td>{m.joined}</td><td>{m.warnings}</td><td><Status value={m.status}/></td><td><button type="button" className="ya-button small" onClick={()=>setSelectedMember(m.name)}><Eye size={14}/> Manage</button></td></tr>)}</tbody></table></div></Section>
       <Section title={"Account Management — "+selected.name} Icon={Shield} cls="ya-account-card"><div className="ya-account-grid"><div className="ya-account-profile"><span className="ya-big-avatar"><UserRound size={37}/></span><h3>{selected.name}</h3><small>{selected.handle}</small><p>{selected.role} · Joined {selected.joined}</p><Status value={selected.status}/></div><div className="ya-warning-history"><h3>Warning History</h3>{selected.warnings>0?Array.from({length:Math.min(selected.warnings,4)},(_,i)=><div key={i}><ShieldAlert size={16}/><span>Warning #{selected.warnings-i}<small>{i===0?"Repeated content violations":"Community guidelines"}</small></span></div>):<p>No account warnings.</p>}</div><div className="ya-account-actions"><h3>Apply Account Action</h3><div className="ya-duration">{["24 hours","7 days","30 days","Permanent"].map(v=><button type="button" key={v} className={duration===v?"active":""} onClick={()=>setDuration(v)}>{v}</button>)}</div><label className="ya-field">Reason<select value={reason} onChange={e=>setReason(e.target.value)}>{["Repeated community violations","Offensive comments","Spam or abuse","Harassment","Other policy violations"].map(v=><option key={v}>{v}</option>)}</select></label><div className="ya-form-actions"><button type="button" className="ya-button primary" onClick={applyRestriction}><Ban size={14}/> {duration==="Permanent"?"Ban Account":"Apply Restriction"}</button><button type="button" className="ya-button" onClick={restoreAccount}><UserRoundCheck size={14}/> Restore Access</button></div></div></div></Section>
      </div>
      <div className="ya-side-stack"><Section title="Recent Activity" Icon={Activity}>{audit.slice(0,5).map((l,i)=><div className="ya-activity" key={i}><span className="ya-activity-dot"/><span><strong>{l.text}</strong><small>{l.kind}</small></span></div>)}</Section><Section title="System Status" Icon={ShieldCheck}>{[["Auto Publishing",publishing],["Content Moderation",protect[0]],["Spam & Profanity Filter",protect[0]]].map(([n,v])=><div className="ya-stat-line" key={String(n)}><span>{String(n)}</span><Badge tone={v?"green":"yellow"}>{v?"Active":"Off"}</Badge></div>)}</Section><Section title="Quick Actions" Icon={Sparkles}><div className="ya-quick-actions"><button onClick={()=>go("schedule")}><CalendarDays size={18}/> Add Release</button><button onClick={()=>go("moderation")}><Flag size={18}/> Review Reports</button><button onClick={()=>go("homepage")}><Home size={18}/> Manage Homepage</button><button onClick={()=>go("audit")}><History size={18}/> View Audit Logs</button></div></Section></div>
     </div>
    </>}

    {page==="analytics"&&<>
      <div className="ya-metrics four"><Metric Icon={BookOpen} name="Reading Sessions" value="8,426" detail="+12.8%"/><Metric Icon={UsersRound} name="Active Readers" value="1,984" detail="+8.1%"/><Metric Icon={Star} name="Average Rating" value="4.8" detail="+0.06"/><Metric Icon={TrendingUp} name="New Follows" value="412" detail="+10.3%"/></div>
      <div className="ya-columns two-thirds"><Section title="Reading Engagement" Icon={Activity}><Graph points={[22,39,31,52,58,73,87]}/></Section><Section title="Reader Retention" Icon={UsersRound}><div className="ya-analytics-donut"><div className="ya-donut"><strong>73%</strong><span>Returning</span></div></div></Section></div>
      <div className="ya-columns half"><Section title="Top Engaged Stories" Icon={Flame}>{[...books].sort((a,b)=>parseFloat(b.change)-parseFloat(a.change)).slice(0,5).map((b,i)=><button type="button" className="ya-ranking" key={b.title} onClick={()=>findSeries(b.title)}><span>{String(i+1).padStart(2,"0")}</span><CoverTitle book={b}/><strong>+{b.change}</strong></button>)}</Section><Section title="Publishing Performance" Icon={CalendarDays}>{[["Scheduled releases",releases.filter(r=>r.status==="Scheduled").length],["Pending submissions",countSub],["Published chapters",122],["Community ratings",reviews.length]].map(([title,value])=><div className="ya-stat-line" key={String(title)}><span>{title}</span><strong>{value}</strong></div>)}</Section></div>
    </>}

    {page==="settings"&&<>
      <div className="ya-columns half">
       <Section title="Automation Settings" Icon={Settings} action={<Badge tone={protect.some(Boolean)?"green":"yellow"}>{protect.some(Boolean)?"Active":"Paused"}</Badge>}>{[["Offensive Content Screening","Detect inappropriate comments and reviews."],["Automatic Warnings","Notify users after confirmed violations."],["Repeat Offender Restrictions","Apply temporary restrictions to repeat offenders."]].map(([name,desc],i)=><div className="ya-setting-row" key={name}><span className="ya-setting-icon">{i===0?<ShieldCheck size={21}/>:i===1?<ShieldAlert size={21}/>:<UsersRound size={21}/>}</span><span><strong>{name}</strong><small>{desc}</small></span><Badge tone={protect[i]?"green":"yellow"}>{protect[i]?"Enabled":"Off"}</Badge><Switch name={name} checked={protect[i]} onChange={v=>{setProtect(prev=>prev.map((old,j)=>j===i?v:old));act(name+" updated","Settings")}}/></div>)}</Section>
       <Section title="Workspace Preferences" Icon={Settings}><div className="ya-density-options">{["Comfortable","Compact"].map(v=><button type="button" key={v} onClick={()=>setDensity(v)} className={density===v?"chosen":""}><Layers3 size={26}/><strong>{v}</strong><small>{v==="Comfortable"?"Spacious, readable layout":"A denser information layout"}</small><span>{density===v?"●":"○"}</span></button>)}</div></Section>
      </div>
      <div className="ya-columns half">
       <Section title="Release Automation" Icon={CalendarDays}>{[["Scheduled Publishing","Publish approved chapters at their assigned time.",publishing,setPublishing],["Latest Chapters Automatic","Display published chapters in release order.",latest,setLatest]].map(([name,desc,on,update])=><div className="ya-setting-row" key={String(name)}><span className="ya-setting-icon"><CalendarCheck size={21}/></span><span><strong>{String(name)}</strong><small>{String(desc)}</small></span><Switch name={String(name)} checked={Boolean(on)} onChange={v=>(update as (n:boolean)=>void)(v)}/></div>)}<div className="ya-setting-row"><span className="ya-setting-icon"><Clock3 size={21}/></span><span><strong>Platform Timezone</strong><small>All releases use Philippine Standard Time.</small></span><Badge>Asia/Manila (UTC+8)</Badge></div></Section>
       <Section title="Notification Preferences" Icon={Bell}>{[["New Submissions","New creator uploads and requests"],["Publishing & Releases","Scheduled chapters and release activity"],["Moderation Alerts","Flagged comments and reports"],["System Updates","Maintenance and platform updates"]].map(([name,desc],i)=><div className="ya-setting-row" key={name}><span className="ya-setting-icon"><Bell size={20}/></span><span><strong>{name}</strong><small>{desc}</small></span><Switch name={name} checked={notices[i]} onChange={v=>setNotices(prev=>prev.map((old,j)=>i===j?v:old))}/></div>)}</Section>
      </div>
      <Section title="Access & Permissions" Icon={LockKeyhole} action={<button type="button" className="ya-button" onClick={()=>act("Access and permissions selected","Settings")}>Manage Access <ArrowRight size={15}/></button>}><div className="ya-access-grid"><div><UsersRound size={23}/><strong>6</strong><span>Administrator Accounts</span></div><div><Shield size={23}/><strong>3</strong><span>Roles</span></div><div><Layers3 size={23}/><strong>24</strong><span>Permissions</span></div><div><LockKeyhole size={23}/><strong>Active</strong><span>Access Policy</span></div></div></Section>
    </>}

    {page==="audit"&&<Section title="Activity History" Icon={History} action={<div className="ya-filter-cluster"><Finder value={search} onChange={setSearch} placeholder="Search activity"/><select value={auditKind} onChange={e=>setAuditKind(e.target.value)} aria-label="Activity type"><option>All</option><option>Publishing</option><option>Scheduling</option><option>Moderation</option><option>Users</option><option>Settings</option><option>Admin</option></select></div>}>
      <div className="ya-audit-list">{audit.filter(a=>(auditKind==="All"||a.kind===auditKind)&&a.text.toLowerCase().includes(search.toLowerCase())).map((item,i)=><div key={i} className="ya-audit-row"><span className="ya-setting-icon"><History size={18}/></span><span><strong>{item.text}</strong><small>{item.kind}</small></span><time>{item.at}</time></div>)}</div>
     </Section>}
   </main>
  </div>
 </div>;
}
