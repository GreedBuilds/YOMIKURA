"use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowRight, BookOpenText, CheckCircle2, ChevronDown,
  Clock3, FileText, Flag, Layers3, LayoutDashboard, MessageSquareText,
  MoreHorizontal, Plus, Search, Settings2, ShieldCheck,
  SlidersHorizontal, Sparkles, TrendingUp, UsersRound,
} from "lucide-react";
import { RolePreviewHeader, RolePreviewFooter, ReturnToYomikura } from "@/components/preview/role-preview-shell";
import { books, type Book } from "@/lib/catalog-preview";
import "../role-preview.css";

type Page = "overview" | "catalog" | "chapters" | "members" | "reviews" | "moderation" | "settings";
type ContentType = "all" | "manga" | "novel";
const trend = [38,54,47,66,60,80,71];
const reviews = [
  { title:"The Sakura Archive",by:"Reader 014",text:"The scenery feels like a story of its own.",rating:5,status:"Awaiting review" },
  { title:"Echoes of the Last Library",by:"Reader 028",text:"A beautifully quiet opening chapter.",rating:4,status:"Awaiting review" },
  { title:"After School, Still You",by:"Reader 006",text:"The festival chapter is lovely.",rating:5,status:"Awaiting review" }
];
const team = [
  {name:"Reader 014",role:"Reader",date:"Nov 18, 2026",status:"Active"},
  {name:"Creator 002",role:"Creator",date:"Nov 16, 2026",status:"Active"},
  {name:"Reader 028",role:"Reader",date:"Nov 14, 2026",status:"Active"},
  {name:"Moderator 001",role:"Moderator",date:"Nov 12, 2026",status:"Active"},
];
function statusFor(index: number) { return index === 2 || index === 5 ? "Draft" : "Published"; }
function SmallCover({book}:{book:Book}) {return <span role="img" aria-label={"Cover: "+book.title} className={"rp-cover rp-cover--"+book.art}/>;}
function Tag({children,tone="neutral"}:{children:React.ReactNode;tone?:"neutral"|"pink"|"green"|"amber"}){return <span className={"rp-tag rp-tag--"+tone}>{children}</span>;}

export default function AdminPreview() {
  const [page,setPage] = useState<Page>("overview");
  const [query,setQuery] = useState("");
  const [format,setFormat] = useState<ContentType>("all");
  const [selected,setSelected] = useState<string | null>(null);
  const [dense,setDense] = useState(false);
  const [range,setRange] = useState<"7d" | "30d">("7d");
  const filtered = useMemo(() => books.filter(book => (format==="all" || (format==="manga"?book.type==="Manga":book.type==="Light Novel")) && book.title.toLowerCase().includes(query.toLowerCase())),[format,query]);
  const menu: {id:Page;title:string;Icon:typeof LayoutDashboard}[] = [
    {id:"overview",title:"Overview",Icon:LayoutDashboard},
    {id:"catalog",title:"Titles & Series",Icon:Layers3},
    {id:"chapters",title:"Chapters",Icon:BookOpenText},
    {id:"members",title:"Members",Icon:UsersRound},
    {id:"reviews",title:"Reviews",Icon:MessageSquareText},
    {id:"moderation",title:"Moderation",Icon:ShieldCheck},
    {id:"settings",title:"Settings",Icon:Settings2},
  ];
  const titleForPage:Record<Page,string> = {
    overview:"Overview",catalog:"Titles & Series",chapters:"Chapter Management",
    members:"Members",reviews:"Community Reviews",moderation:"Moderation Queue",settings:"Workspace Settings"
  };
  function goto(target:Page){setPage(target);setSelected(null);setQuery("");window.scrollTo({top:0,behavior:"instant" as ScrollBehavior});}
  const previewNote = <div className="rp-sample-disclaimer"><Sparkles size={14}/> Administrative interface preview · All statistics and entries are fictional · No live management actions</div>;

  return <div className={"ym-home ym-role-preview rp-admin" + (dense ? " rp-compact" : "")}>
    <RolePreviewHeader role="admin"/>
    <div className="rp-workspace">
      <aside className="rp-sidebar" aria-label="Admin navigation">
        <div className="rp-sidebar-label">CONTROL ROOM <span lang="ja">管理画面</span></div>
        <div className="rp-profile"><div className="rp-avatar rp-avatar-admin"><ShieldCheck size={22}/></div><div><strong>Admin Preview</strong><small>Visual demo · no access</small></div><span className="rp-profile-dot"/></div>
        <div className="rp-sidebar-section">WORKSPACE</div>
        <nav className="rp-side-links">
          {menu.map(({id,title,Icon}) => <button key={id} type="button" aria-current={page===id?"page":undefined} className={page===id?"is-active":""} onClick={()=>goto(id)}><Icon size={18}/><span>{title}</span>{id==="reviews" && <i className="rp-counter">3</i>}{id===page && <span className="rp-active-pip"/>}</button>)}
          <ReturnToYomikura/>
        </nav>
        <div className="rp-sidebar-bottom rp-admin-sidebar-bottom">
          <span className="rp-sidebar-mini-art" aria-hidden="true"/>
          <strong>Every story matters.</strong>
          <small>A calm home for your entire catalog.</small>
          <span className="rp-preview-annotation">UI PREVIEW · MOCK DATA</span>
        </div>
      </aside>
      <main className="rp-main rp-admin-main">
        <div className="rp-admin-pagehead"><div><span className="rp-eyebrow">YOMIKURA STUDIO <span lang="ja">· 管理ダッシュボード</span></span><h1>{titleForPage[page]}</h1><p>{page==="overview"?"A complete picture of your publishing space.":page==="settings"?"Explore the administration design system.":"Explore sample content and workflows without changing real data."}</p></div><div className="rp-admin-head-actions"><span className="rp-pill rp-pill-small"><span className="rp-live-dot"/> DESIGN MODE</span><span className="rp-head-date">NOV 2026</span></div></div>
        {page==="overview" && <>
          <div className="rp-metrics">
            <div className="rp-metric"><span className="rp-metric-top"><span>Series in catalog</span><Layers3 size={19}/></span><strong>11</strong><small><TrendingUp size={13}/> 2 new concepts</small></div>
            <div className="rp-metric"><span className="rp-metric-top"><span>Sample chapters</span><BookOpenText size={19}/></span><strong>128</strong><small><Activity size={13}/> Concept entries</small></div>
            <div className="rp-metric"><span className="rp-metric-top"><span>Reviews in queue</span><MessageSquareText size={19}/></span><strong>03</strong><small><Clock3 size={13}/> Awaiting preview</small></div>
            <div className="rp-metric"><span className="rp-metric-top"><span>Sample readers</span><UsersRound size={19}/></span><strong>2.4k</strong><small><TrendingUp size={13}/> Illustrative only</small></div>
          </div>
          <div className="rp-admin-grid">
            <section className="rp-panel rp-chart-panel">
              <div className="rp-panel-top"><div><span className="rp-eyebrow">READING ACTIVITY</span><h2>Story engagement <small lang="ja">アクティビティ</small></h2></div><div className="rp-tabgroup rp-smalltabs"><button type="button" aria-pressed={range==="7d"} className={range==="7d"?"is-selected":""} onClick={()=>setRange("7d")}>7 days</button><button type="button" aria-pressed={range==="30d"} className={range==="30d"?"is-selected":""} onClick={()=>setRange("30d")}>30 days</button></div></div>
              <div className="rp-chart-summary"><strong>{range==="7d"?"8,426":"32,184"}</strong><span>Sample reading sessions</span><Tag tone="green">+12.8%</Tag></div>
              <div className="rp-bars" role="img" aria-label="Illustrative story engagement bar chart showing growth across seven periods">{trend.map((v,i)=><div className="rp-bar-item" key={i}><i style={{height:((range==="7d"?v:Math.min(95,v+((i%2)*8)+5)))+"%"}}/><span>{range==="7d"?["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]:["W1","W2","W3","W4","W5","W6","W7"][i]}</span></div>)}</div>
            </section>
            <section className="rp-panel rp-admin-queue">
              <div className="rp-panel-top"><div><span className="rp-eyebrow">NEEDS ATTENTION</span><h2>Review queue</h2></div><Tag tone="amber">3 pending</Tag></div>
              {reviews.map((review,i)=><button type="button" className="rp-review-mini" key={review.title} onClick={()=>{goto("reviews");setSelected(review.title)}}><span className="rp-review-bubble"><MessageSquareText size={17}/></span><span><strong>{review.title}</strong><small>{review.by} · {review.rating} / 5 stars</small></span><ArrowRight size={15}/></button>)}
              <button type="button" className="rp-textlink rp-admin-queue-link" onClick={()=>goto("reviews")}>Open review queue <ArrowRight size={16}/></button>
            </section>
          </div>
          <section className="rp-panel rp-admin-recent"><div className="rp-panel-top"><div><span className="rp-eyebrow">THE COLLECTION</span><h2>Recent series activity</h2></div><button type="button" className="rp-textlink" onClick={()=>goto("catalog")}>Manage catalog <ArrowRight size={16}/></button></div>
            <div className="rp-table-scroll"><table className="rp-table"><thead><tr><th>Title</th><th>Format</th><th>Preview status</th><th>Rating</th><th></th></tr></thead><tbody>{books.slice(0,5).map((book,i)=><tr key={book.title}><td><div className="rp-table-title"><SmallCover book={book}/><span><strong>{book.title}</strong><small lang="ja">{book.jp}</small></span></div></td><td>{book.type}</td><td><Tag tone={statusFor(i)==="Published"?"green":"amber"}>{statusFor(i)}</Tag></td><td><span className="rp-table-rating">★ {book.rating}</span></td><td><button type="button" className="rp-table-action" onClick={()=>{goto("catalog");setSelected(book.title)}}>Inspect <ArrowRight size={14}/></button></td></tr>)}</tbody></table></div>
          </section>
        </>}

        {(page==="catalog" || page==="chapters") && <>
          <div className="rp-admin-toolbar"><div className="rp-tabgroup"><button type="button" className={format==="all"?"is-selected":""} aria-pressed={format==="all"} onClick={()=>setFormat("all")}>All titles</button><button type="button" className={format==="manga"?"is-selected":""} aria-pressed={format==="manga"} onClick={()=>setFormat("manga")}>Manga</button><button type="button" className={format==="novel"?"is-selected":""} aria-pressed={format==="novel"} onClick={()=>setFormat("novel")}>Light Novels</button></div><label className="rp-search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search sample titles" aria-label="Search sample titles"/></label></div>
          <section className="rp-panel rp-admin-recent"><div className="rp-panel-top"><div><span className="rp-eyebrow">CONTENT LIBRARY</span><h2>{page==="catalog"?"All stories":"Chapter list"} <small>({filtered.length} samples)</small></h2></div><Tag>DESIGN PREVIEW</Tag></div>
            <div className="rp-table-scroll"><table className="rp-table"><thead><tr><th>{page==="catalog"?"Series":"Chapter & series"}</th><th>Format</th><th>{page==="catalog"?"Genres":"Chapter"}</th><th>Status</th><th></th></tr></thead><tbody>{filtered.map((book,i)=><tr key={book.title}><td><div className="rp-table-title"><SmallCover book={book}/><span><strong>{book.title}</strong><small lang="ja">{book.jp}</small></span></div></td><td>{book.type}</td><td>{page==="catalog"?book.tags.join(" · "):book.chapter}</td><td><Tag tone={statusFor(i)==="Published"?"green":"amber"}>{statusFor(i)}</Tag></td><td><button type="button" className="rp-table-action" onClick={()=>setSelected(selected===book.title?null:book.title)}>Inspect <ArrowRight size={14}/></button></td></tr>)}</tbody></table></div>
            {filtered.length===0 && <div className="rp-empty">No sample entries match your search.</div>}
          </section>
          {selected && <div className="rp-inspector" role="status"><FileText size={22}/><span><strong>{selected}</strong><small>Sample {page==="catalog"?"series metadata":"chapter metadata"} panel · Read-only preview</small></span><button type="button" onClick={()=>setSelected(null)}>Close</button></div>}
        </>}

        {page==="members" && <section className="rp-panel rp-admin-recent"><div className="rp-panel-top"><div><span className="rp-eyebrow">COMMUNITY DIRECTORY</span><h2>Sample members</h2></div><Tag>4 fictional profiles</Tag></div><div className="rp-table-scroll"><table className="rp-table"><thead><tr><th>Profile</th><th>Role</th><th>Joined</th><th>Status</th><th></th></tr></thead><tbody>{team.map((p,i)=><tr key={p.name}><td><div className="rp-member-name"><span className="rp-member-avatar"><UsersRound size={17}/></span><strong>{p.name}</strong></div></td><td>{p.role}</td><td>{p.date}</td><td><Tag tone="green">{p.status}</Tag></td><td><button type="button" className="rp-table-action" onClick={()=>setSelected(selected===p.name?null:p.name)}>Inspect <ArrowRight size={14}/></button></td></tr>)}</tbody></table></div>{selected && <div className="rp-inspector"><UsersRound size={20}/><span><strong>{selected}</strong><small>Fictional member profile · No real account details</small></span><button type="button" onClick={()=>setSelected(null)}>Close</button></div>}</section>}

        {page==="reviews" && <div className="rp-moderation-list"><div className="rp-section-title"><div><span className="rp-section-icon"><MessageSquareText size={21}/></span><h2>Reviews awaiting review</h2></div><Tag tone="amber">3 sample items</Tag></div>{reviews.map(review=><article className="rp-panel rp-review-card" key={review.title}><div className="rp-review-head"><span><MessageSquareText size={19}/><strong>{review.title}</strong></span><Tag tone="amber">{review.status}</Tag></div><p>“{review.text}”</p><div className="rp-review-foot"><span>{review.by} · ★ {review.rating} / 5</span><button type="button" className="rp-secondary" onClick={()=>setSelected(selected===review.title?null:review.title)}>Inspect review <ArrowRight size={15}/></button></div>{selected===review.title&&<div className="rp-inspector"><ShieldCheck size={19}/><span><strong>Preview only</strong><small>No approval, deletion, or moderation operation occurs.</small></span><button type="button" onClick={()=>setSelected(null)}>Close</button></div>}</article>)}</div>}

        {page==="moderation" && <div className="rp-moderation-list"><div className="rp-section-title"><div><span className="rp-section-icon"><ShieldCheck size={21}/></span><h2>Content review workflow</h2></div><Tag>UI CONCEPT</Tag></div>{[{title:"New cover submission",detail:"The Sakura Archive · Artwork check",Icon:Layers3},{title:"Chapter metadata review",detail:"Echoes of the Last Library · Chapter details",Icon:FileText},{title:"Community report review",detail:"Illustrative report · Community safety",Icon:Flag}].map((item,i)=><article key={item.title} className="rp-panel rp-moderation-item"><span className="rp-settings-icon"><item.Icon size={22}/></span><div><strong>{item.title}</strong><p>{item.detail}</p><small>Example item {String(i+1).padStart(2,"0")} · No real submission</small></div><button type="button" className="rp-secondary" onClick={()=>setSelected(selected===item.title?null:item.title)}>Inspect <ArrowRight size={15}/></button>{selected===item.title&&<div className="rp-inspector rp-moderation-inspector"><ShieldCheck size={20}/><span><strong>Visual workflow preview</strong><small>Approval and rejection actions intentionally unavailable.</small></span><button type="button" onClick={()=>setSelected(null)}>Close</button></div>}</article>)}</div>}

        {page==="settings" && <div className="rp-settings-grid rp-admin-settings"><section className="rp-panel"><div className="rp-settings-icon"><SlidersHorizontal size={22}/></div><h2>Workspace density</h2><p>Compare how the dashboard feels with tighter spacing.</p><div className="rp-tabgroup"><button type="button" className={!dense?"is-selected":""} aria-pressed={!dense} onClick={()=>setDense(false)}>Comfortable</button><button type="button" className={dense?"is-selected":""} aria-pressed={dense} onClick={()=>setDense(true)}>Compact</button></div></section><section className="rp-panel"><div className="rp-settings-icon"><ShieldCheck size={22}/></div><h2>Access & permissions</h2><p>Role-specific access will be enforced only after authentication and backend integration.</p><Tag tone="amber">Not connected</Tag></section><section className="rp-panel"><div className="rp-settings-icon"><Activity size={22}/></div><h2>System integrations</h2><p>Database, uploads, content moderation, analytics, and notifications are currently placeholders.</p><Tag>UI only</Tag></section></div>}
        {previewNote}
      </main>
    </div>
    <RolePreviewFooter role="admin"/>
  </div>;
}
