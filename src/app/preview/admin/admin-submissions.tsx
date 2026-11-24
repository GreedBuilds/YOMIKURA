"use client";

import {useMemo,useState,type ReactNode} from "react";
import {
  ArrowRight,BookOpen,CalendarClock,Check,CheckCircle2,ChevronLeft,ChevronRight,
  Clock3,CloudUpload,FileCheck2,FileText,Flag,FolderCheck,Image as ImageIcon,
  Layers3,Maximize2,MessageSquareText,PenLine,Search,ShieldCheck,SquarePen,
  X, XCircle, type LucideIcon
} from "lucide-react";
import {books,type Book} from "@/lib/catalog-preview";
import "./admin-submissions.css";

type Status="Pending"|"Approved"|"Changes Requested"|"Rejected";
type Submission={id:number;title:string;chapter:string;creator:string;date:string;pages:number;assets:boolean;status:Status};
type Props={
  submissions:Submission[];
  selectedId:number;
  onSelect:(id:number)=>void;
  onDecision:(id:number,status:Status,notes:string)=>void;
};
type DetailTab="Chapter Preview"|"Series Info"|"Activity";
const PAGE_SIZE=5;
const dates=(v:string)=>new Date(v).getTime()||0;
function Cover({book,className=""}:{book:Book;className?:string}){
  return <span className={"ss-cover rp-cover rp-cover--"+book.art+" "+className} role="img" aria-label={book.title+" cover"}/>;
}
function Section({title,Icon,children,side,className=""}:{title:string;Icon:LucideIcon;children:ReactNode;side?:ReactNode;className?:string}){
  return <section className={"ss-panel "+className}><header className="ss-panel-header"><h2><Icon size={23}/>{title}</h2>{side}</header>{children}</section>;
}
function StatusBadge({status}:{status:Status}) {
  return <span className={"ss-status ss-status-"+status.toLowerCase().replace(/\s/g,"-")}>{status}</span>;
}
function Metric({Icon,title,value,detail}:{Icon:LucideIcon;title:string;value:number;detail:string}){
  return <div className="ss-metric"><span className="ss-metric-icon"><Icon size={25}/></span><span><small>{title}</small><strong>{value}</strong><em>{detail}</em></span></div>;
}

export default function AdminSubmissions({submissions,selectedId,onSelect,onDecision}:Props){
  const [filter,setFilter]=useState<"Pending"|"All"|"Approved"|"Changes Requested"|"Rejected">("Pending");
  const [series,setSeries]=useState("All");
  const [creator,setCreator]=useState("All");
  const [sort,setSort]=useState<"newest"|"oldest">("newest");
  const [page,setPage]=useState(1);
  const [activeTab,setActiveTab]=useState<DetailTab>("Chapter Preview");
  const [notes,setNotes]=useState<Record<number,string>>({});
  const [privateNote,setPrivateNote]=useState(false);
  const [message,setMessage]=useState("");
  const [confirmReject,setConfirmReject]=useState(false);
  const [fullscreen,setFullscreen]=useState(false);
  const [previewPage,setPreviewPage]=useState(1);
  const [localActions,setLocalActions]=useState<{id:number;action:string;note:string}[]>([]);

  const filtered=useMemo(()=>submissions.filter(s=>
    (filter==="All"||s.status===filter)&&
    (series==="All"||s.title===series)&&
    (creator==="All"||s.creator===creator)
  ).sort((a,b)=>sort==="newest"?dates(b.date)-dates(a.date)||a.id-b.id:dates(a.date)-dates(b.date)||a.id-b.id),[submissions,filter,series,creator,sort]);
  const pageCount=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));
  const currentPage=Math.min(page,pageCount);
  const visible=filtered.slice((currentPage-1)*PAGE_SIZE,currentPage*PAGE_SIZE);
  const selected=submissions.find(s=>s.id===selectedId)||submissions[0];
  const current=selected&&filtered.find(s=>s.id===selected.id)?selected:visible[0]||selected;
  const book=books.find(b=>b.title===current?.title)||books[0];
  const text=notes[current?.id]||"";
  const pending=submissions.filter(s=>s.status==="Pending").length;
  const approved=submissions.filter(s=>s.status==="Approved").length;
  const changes=submissions.filter(s=>s.status==="Changes Requested").length;

  function choose(id:number){
    onSelect(id);setActiveTab("Chapter Preview");setPreviewPage(1);setMessage("");
    setConfirmReject(false);setFullscreen(false);
  }
  function changeFilter(value:typeof filter){setFilter(value);setPage(1);setMessage("");}
  function decide(id:number,status:Status){
    const sub=submissions.find(s=>s.id===id);
    if(!sub)return;
    if(status==="Approved"&&!sub.assets){choose(id);setMessage("Additional assets need attention before approval.");return;}
    const content=notes[id]||"";
    if((status==="Changes Requested"||status==="Rejected")&&!content.trim()){
      choose(id);setMessage("Enter review notes before requesting changes or rejecting.");return;
    }
    if(status==="Rejected"&&!confirmReject){choose(id);setConfirmReject(true);return;}
    onDecision(id,status,content);
    setLocalActions(prev=>[{id,action:status,note:privateNote?"Internal decision recorded":content||"Reviewed by administrator"},...prev]);
    setMessage(status==="Approved"?"Submission approved.":status==="Changes Requested"?"Changes requested.":"Submission rejected.");
    setConfirmReject(false);
  }
  const card=(r:Submission)=>{
    const b=books.find(book=>book.title===r.title)||books[0];
    const hasAssets=r.assets;
    return <div key={r.id} className={"ss-submission"+(current?.id===r.id?" active":"")}>
      <button type="button" className="ss-submission-main" onClick={()=>choose(r.id)} aria-label={"View submission by "+r.creator+" for "+r.title}>
        <Cover book={b}/><span className="ss-submission-name"><strong>{r.title}</strong><span>{r.chapter}</span><small><span>{r.creator}</span> <span>{r.date}</span></small></span>
      </button>
      <div className="ss-submission-checks" aria-label="Submission assets">
        <span><CheckCircle2 size={13}/> Pages ({r.pages})</span>
        <span><CheckCircle2 size={13}/> Cover</span>
        <span><CheckCircle2 size={13}/> Metadata</span>
        <span className={!hasAssets?"incomplete":""}>{hasAssets?<CheckCircle2 size={13}/>:<XCircle size={13}/>} Other assets</span>
      </div>
      <div className="ss-submission-manage">
        <StatusBadge status={r.status}/>
        {r.status==="Pending"&&<div className="ss-row-actions">
          <button type="button" title="Approve" aria-label={"Approve "+r.title} disabled={!hasAssets} onClick={()=>decide(r.id,"Approved")}><Check size={14}/></button>
          <button type="button" title="Request changes" aria-label={"Request changes for "+r.title} onClick={()=>{choose(r.id);setMessage("Enter review notes, then select Request Changes.");}}><PenLine size={14}/></button>
          <button type="button" title="Reject" aria-label={"Reject "+r.title} onClick={()=>{choose(r.id);setConfirmReject(true);}}><X size={14}/></button>
        </div>}
      </div>
    </div>;
  };
  return <div className="ss-root">
    <div className="ss-metrics">
      <Metric Icon={CloudUpload} title="Pending" value={pending} detail="Awaiting review"/>
      <Metric Icon={CheckCircle2} title="Approved" value={approved} detail="Ready to publish"/>
      <Metric Icon={SquarePen} title="Changes Requested" value={changes} detail="Awaiting revisions"/>
      <Metric Icon={CalendarClock} title="Ready for Scheduling" value={approved} detail="Approved chapters"/>
    </div>
    <div className="ss-columns">
      <Section Icon={Layers3} title={"Pending Submissions ("+pending+")"} className="ss-list-card"
        side={<div className="ss-filters">
          <select aria-label="Filter submissions by status" value={filter} onChange={e=>changeFilter(e.target.value as typeof filter)}>
            <option>Pending</option><option>All</option><option>Approved</option><option>Changes Requested</option><option>Rejected</option>
          </select>
          <select aria-label="Filter by series" value={series} onChange={e=>{setSeries(e.target.value);setPage(1)}}>
            <option value="All">All Series</option>{[...new Set(submissions.map(r=>r.title))].map(title=><option key={title}>{title}</option>)}
          </select>
          <select aria-label="Filter by creator" value={creator} onChange={e=>{setCreator(e.target.value);setPage(1)}}>
            <option value="All">All Creators</option>{[...new Set(submissions.map(r=>r.creator))].map(name=><option key={name}>{name}</option>)}
          </select>
          <select aria-label="Sort submissions" value={sort} onChange={e=>{setSort(e.target.value as typeof sort);setPage(1)}}>
            <option value="newest">Newest First</option><option value="oldest">Oldest First</option>
          </select>
        </div>}
      >
        <div className="ss-list">{visible.map(card)}
          {visible.length===0&&<div className="ss-empty">No submissions match the selected filters.</div>}
        </div>
        <footer className="ss-list-footer">
          <nav aria-label="Submissions pagination" className="ss-pagination">
            <button type="button" disabled={currentPage===1} onClick={()=>setPage(currentPage-1)}><ChevronLeft size={15}/> Previous</button>
            {Array.from({length:pageCount},(_,i)=><button type="button" key={i} className={i+1===currentPage?"selected":""} aria-current={i+1===currentPage?"page":undefined} onClick={()=>setPage(i+1)}>{i+1}</button>)}
            <button type="button" disabled={currentPage===pageCount} onClick={()=>setPage(currentPage+1)}>Next <ChevronRight size={15}/></button>
          </nav>
          <span>{filtered.length===0?0:(currentPage-1)*PAGE_SIZE+1}–{Math.min(currentPage*PAGE_SIZE,filtered.length)} of {filtered.length}</span>
        </footer>
      </Section>

      <Section Icon={Layers3} title="Submission Details" className="ss-inspector"
        side={<span className="ss-identifier">Submission #{String(current.id).padStart(6,"0")}</span>}>
        <div className="ss-detail-title">
          <Cover book={book} className="ss-detail-cover"/>
          <div className="ss-detail-copy"><h3>{current.title}</h3><p>{current.chapter}</p><span>{current.creator} <span aria-hidden="true">·</span> {current.date}</span></div>
          <StatusBadge status={current.status}/>
        </div>
        <div className="ss-detail-tabs" role="tablist" aria-label="Submission details tabs">
          {(["Chapter Preview","Series Info","Activity"] as const).map(tab=><button type="button" role="tab" aria-selected={activeTab===tab}
            className={activeTab===tab?"active":""} key={tab} onClick={()=>setActiveTab(tab)}>
            {tab==="Chapter Preview"?<BookOpen size={16}/>:tab==="Series Info"?<Layers3 size={16}/>:<Clock3 size={16}/>} {tab}
          </button>)}
        </div>
        {activeTab==="Chapter Preview"&&<div className="ss-chapter-preview">
          <div className="ss-preview-art" role="img" aria-label="Illustrated chapter reading view"/>
          <div className="ss-preview-controls">
            <div><button type="button" aria-label="Previous page" disabled={previewPage===1} onClick={()=>setPreviewPage(p=>Math.max(1,p-1))}><ChevronLeft size={18}/></button>
            <button type="button" aria-label="Next page" disabled={previewPage>=current.pages} onClick={()=>setPreviewPage(p=>Math.min(current.pages,p+1))}><ChevronRight size={18}/></button></div>
            <strong>{previewPage} / {current.pages}</strong>
            <button type="button" aria-label="Expand chapter preview" onClick={()=>setFullscreen(true)}><Maximize2 size={17}/></button>
          </div>
        </div>}
        {activeTab==="Series Info"&&<div className="ss-tab-info">
          <p><strong>Series Title</strong><span>{current.title}</span></p>
          <p><strong>Publication Format</strong><span>{book.type}</span></p>
          <p><strong>Genres</strong><span>{book.tags.join(" · ")}</span></p>
          <p><strong>Creator</strong><span>{current.creator}</span></p>
        </div>}
        {activeTab==="Activity"&&<div className="ss-activity">
          <div><Clock3 size={17}/><span><strong>Submitted for review</strong><small>{current.date}</small></span></div>
          {localActions.filter(action=>action.id===current.id).map((entry,i)=><div key={i}><CheckCircle2 size={17}/><span><strong>{entry.action}</strong><small>{entry.note}</small></span></div>)}
        </div>}

        <div className="ss-checklist"><h3><FolderCheck size={18}/> Metadata & Asset Checklist</h3>
          {[
            ["Chapter Pages",current.pages+" / "+current.pages,true],
            ["Cover / Chapter Image","1 / 1",true],
            ["Chapter Metadata","Complete",true],
            ["Series Linking","Linked",true],
            ["Additional Assets",current.assets?"Complete":"Needs attention",current.assets]
          ].map(([label,value,ok])=><div key={String(label)} className={!ok?"missing":""}>
            {ok?<CheckCircle2 size={15}/>:<XCircle size={15}/>}
            <span>{label}</span><strong>{value}</strong>
          </div>)}
        </div>
        <div className="ss-review-notes">
          <h3><MessageSquareText size={18}/> Review Notes</h3>
          <div className="ss-note-options"><label><input type="checkbox" checked={privateNote} onChange={e=>setPrivateNote(e.target.checked)}/> Private Note</label></div>
          <textarea aria-label="Review notes" value={text} onChange={e=>{setNotes(prev=>({...prev,[current.id]:e.target.value}));setMessage("");}} rows={3}
            placeholder="Write feedback for the creator or internal review notes..."/>
        </div>
        {message&&<p className="ss-alert" role="status">{message}</p>}
        <div className="ss-detail-actions">
          <button type="button" className="approve" disabled={current.status!=="Pending"||!current.assets} onClick={()=>decide(current.id,"Approved")}><Check size={16}/> Approve</button>
          <button type="button" disabled={current.status!=="Pending"} onClick={()=>decide(current.id,"Changes Requested")}><PenLine size={16}/> Request Changes</button>
          <button type="button" className="reject" disabled={current.status!=="Pending"} onClick={()=>decide(current.id,"Rejected")}><X size={16}/> Reject</button>
        </div>
      </Section>
    </div>

    {confirmReject&&<div className="ss-modal-backdrop" role="presentation" onClick={()=>setConfirmReject(false)}><div className="ss-modal" role="dialog" aria-modal="true" aria-labelledby="ss-confirm-title" onClick={e=>e.stopPropagation()}>
      <h2 id="ss-confirm-title">Reject Submission</h2><p>Reject <strong>{current.title}</strong>? This changes its review status.</p>
      <div><button type="button" onClick={()=>setConfirmReject(false)}>Cancel</button><button type="button" className="reject" onClick={()=>{setConfirmReject(false);if(!(notes[current.id]||"").trim()){setMessage("Enter review notes before rejecting.");return;}decide(current.id,"Rejected");}}>Confirm Rejection</button></div>
    </div></div>}

    {fullscreen&&<div className="ss-preview-overlay" role="presentation" onClick={()=>setFullscreen(false)}><div className="ss-preview-dialog" role="dialog" aria-modal="true" aria-label="Expanded chapter preview" onClick={e=>e.stopPropagation()}>
      <header><strong>{current.title} — {current.chapter}</strong><button type="button" onClick={()=>setFullscreen(false)} aria-label="Close chapter preview"><X size={19}/></button></header>
      <div className="ss-preview-art" role="img" aria-label="Illustrated chapter reading view"/>
      <footer><button type="button" disabled={previewPage===1} onClick={()=>setPreviewPage(p=>p-1)}><ChevronLeft size={17}/> Previous</button><span>{previewPage} / {current.pages}</span><button type="button" disabled={previewPage>=current.pages} onClick={()=>setPreviewPage(p=>p+1)}>Next <ChevronRight size={17}/></button></footer>
    </div></div>}
  </div>;
}
