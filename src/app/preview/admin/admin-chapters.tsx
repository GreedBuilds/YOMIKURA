"use client";

import {useMemo,useState,type FormEvent} from "react";
import {
  ArrowRight,BookOpen,BookOpenText,CalendarClock,CalendarDays,Check,CheckCircle2,
  ChevronLeft,ChevronRight,Clock3,Edit3,Eye,FileText,Filter,Layers3,
  Search,SquarePen, type LucideIcon
} from "lucide-react";
import {books,type Book} from "@/lib/catalog-preview";
import "./admin-chapters.css";

type ChapterStatus="Scheduled"|"Published"|"Draft";
type Row={
  book:Book;
  chapter:string;
  status:string;
  when:string;
  updated:string;
  pages:number|null;
};
type Props={
  rows:Row[];
  onSchedule:(title:string,chapter:string)=>void;
  onSubmission:(title:string)=>void;
  onRecord:(description:string)=>void;
};
const perPageOptions=[6,10,20] as const;

function Cover({book,large=false}:{book:Book;large?:boolean}){
  return <span className={"ac-cover rp-cover rp-cover--"+book.art+(large?" ac-cover-large":"")} role="img" aria-label={book.title+" cover"}/>;
}
function Metric({Icon,label,value,detail}:{Icon:LucideIcon;label:string;value:string;detail:string}){
  return <div className="ac-metric">
    <span className="ac-metric-icon"><Icon size={25}/></span>
    <span className="ac-metric-copy"><small>{label}</small><strong>{value}</strong><span>{detail}</span></span>
  </div>;
}
function Status({status}:{status:string}){
  const tone=status==="Published"?"published":status==="Scheduled"?"scheduled":"draft";
  return <span className={"ac-status ac-status-"+tone}>{status==="Scheduled"?<CalendarDays size={13}/>:status==="Published"?<CheckCircle2 size={13}/>:<FileText size={13}/>} {status}</span>;
}

export default function AdminChapters({rows,onSchedule,onSubmission,onRecord}:Props){
  const [query,setQuery]=useState("");
  const [format,setFormat]=useState("All");
  const [status,setStatus]=useState("All");
  const [perPage,setPerPage]=useState<number>(6);
  const [page,setPage]=useState(1);
  const [selectedKey,setSelectedKey]=useState(rows[0]?.book.title||"");
  const [chapterOverrides,setChapterOverrides]=useState<Record<string,string>>({});
  const [editing,setEditing]=useState(false);
  const [editValue,setEditValue]=useState("");

  const records=useMemo(()=>{
    const remaining=books.filter(book=>!rows.some(row=>row.book.title===book.title)).map(book=>({
      book,chapter:book.chapter,status:"Published",when:"—",updated:"—",pages:null
    }));
    return [...rows,...remaining];
  },[rows]);

  const visible=useMemo(()=>records.filter(row=>{
    const searchable=(row.book.title+" "+row.book.jp+" "+(chapterOverrides[row.book.title]||row.chapter)+" "+row.book.tags.join(" ")).toLowerCase();
    return (format==="All"||row.book.type===format)&&(status==="All"||row.status===status)
       &&searchable.includes(query.trim().toLowerCase());
  }),[records,query,format,status,chapterOverrides]);
  const totalPages=Math.max(1,Math.ceil(visible.length/perPage));
  const currentPage=Math.min(page,totalPages);
  const shown=visible.slice((currentPage-1)*perPage,currentPage*perPage);
  const selected=records.find(row=>row.book.title===selectedKey)||records[0];
  const currentTitle=selected?(chapterOverrides[selected.book.title]||selected.chapter):"";
  const selectedCount=selected?.pages===null?"—":selected?.pages+" pages";

  function select(row:Row){
    setSelectedKey(row.book.title);
    setEditing(false);
    setEditValue(chapterOverrides[row.book.title]||row.chapter);
  }
  function startEdit(){
    if(!selected)return;
    setEditValue(chapterOverrides[selected.book.title]||selected.chapter);
    setEditing(true);
  }
  function save(e:FormEvent){
    e.preventDefault();
    if(!selected||!editValue.trim())return;
    setChapterOverrides(prev=>({...prev,[selected.book.title]:editValue.trim()}));
    setEditing(false);
    onRecord("Updated chapter title for "+selected.book.title);
  }
  function changeFilter(kind:"query"|"format"|"status",v:string){
    if(kind==="query")setQuery(v);
    if(kind==="format")setFormat(v);
    if(kind==="status")setStatus(v);
    setPage(1);
  }
  return <div className="ac-root">
    <div className="ac-metrics">
      <Metric Icon={Layers3} label="Total Chapters" value="128" detail="Across the library"/>
      <Metric Icon={CalendarDays} label="Scheduled Chapters" value="2" detail="Upcoming releases"/>
      <Metric Icon={SquarePen} label="Drafts" value="4" detail="Unpublished chapters"/>
      <Metric Icon={CheckCircle2} label="Published Chapters" value="122" detail="Available to readers"/>
    </div>

    <div className="ac-toolbar">
      <label className="ac-search"><Search size={18}/><input value={query} onChange={e=>changeFilter("query",e.target.value)} aria-label="Search chapters" placeholder="Search chapters (series, number, or title)..."/></label>
      <div className="ac-filter-set">
        <label className="ac-filter"><BookOpen size={17}/><span>Series Type</span><select value={format} onChange={e=>changeFilter("format",e.target.value)} aria-label="Filter series format"><option value="All">All Series Types</option><option>Manga</option><option>Light Novel</option></select></label>
        <label className="ac-filter"><Filter size={16}/><span>Status</span><select value={status} onChange={e=>changeFilter("status",e.target.value)} aria-label="Filter chapter status"><option value="All">All Statuses</option><option>Published</option><option>Scheduled</option><option>Draft</option></select></label>
      </div>
    </div>

    <div className="ac-columns">
      <section className="ac-panel ac-library" aria-label="Chapter Library">
        <header className="ac-panel-head"><h2><BookOpenText size={24}/> Chapter Library</h2><span className="ac-counter">Showing {visible.length?((currentPage-1)*perPage+1):0}–{Math.min(currentPage*perPage,visible.length)} of {visible.length} chapters</span></header>
        <div className="ac-table-scroll">
          <table className="ac-table">
            <thead><tr><th><span className="ac-heading-check">Select</span></th><th>Series Title</th><th>Chapter (No. & Title)</th><th>Format</th><th>Release Status</th><th>Scheduled Time</th><th>Last Updated</th><th>Action</th></tr></thead>
            <tbody>{shown.map((row,i)=>{
              const selectedRow=row.book.title===selectedKey;
              return <tr key={row.book.title} className={selectedRow?"ac-row-selected":""}>
                <td className="ac-select-cell"><input type="radio" name="chapter-selection" aria-label={"Select chapter for "+row.book.title} checked={selectedRow} onChange={()=>select(row)}/></td>
                <td><button type="button" className="ac-book" onClick={()=>select(row)}><Cover book={row.book}/><span><strong>{row.book.title}</strong><small>{row.book.tags.slice(0,2).join(" · ")}</small></span></button></td>
                <td className="ac-chapter-title"><strong>{chapterOverrides[row.book.title]||row.chapter}</strong></td>
                <td><span className="ac-format"><BookOpen size={13}/>{row.book.type}</span></td>
                <td><Status status={row.status}/></td>
                <td className="ac-time">{row.status==="Scheduled"?<Clock3 size={12}/>:null}{row.when}</td>
                <td className="ac-updated">{row.updated}</td>
                <td><button type="button" className="ac-inspect" onClick={()=>select(row)}><Eye size={15}/> Inspect</button></td>
              </tr>;
            })}</tbody>
          </table>
        </div>
        {shown.length===0&&<p className="ac-empty">No chapters match your search or filters.</p>}
        <footer className="ac-table-footer">
          <label>Rows per page: <select aria-label="Rows per page" value={perPage} onChange={e=>{setPerPage(Number(e.target.value));setPage(1)}}>{perPageOptions.map(num=><option key={num} value={num}>{num}</option>)}</select></label>
          <nav className="ac-pages" aria-label="Chapter library pages">
            <button type="button" aria-label="Previous page" disabled={currentPage===1} onClick={()=>setPage(currentPage-1)}><ChevronLeft size={16}/></button>
            {Array.from({length:totalPages},(_,i)=><button type="button" key={i} aria-current={currentPage===i+1?"page":undefined} className={currentPage===i+1?"current":""} onClick={()=>setPage(i+1)}>{i+1}</button>)}
            <button type="button" aria-label="Next page" disabled={currentPage===totalPages} onClick={()=>setPage(currentPage+1)}><ChevronRight size={16}/></button>
          </nav>
        </footer>
      </section>

      <aside className="ac-panel ac-details" aria-label="Chapter Details">
        <header className="ac-panel-head"><h2><BookOpenText size={24}/> Chapter Details</h2></header>
        {selected&&<>
          <div className="ac-selected-identity"><Cover book={selected.book} large/><div><h3>{selected.book.title}</h3><p>{currentTitle}</p><div className="ac-selected-badges"><Status status={selected.status}/><span className="ac-format"><BookOpen size={13}/>{selected.book.type}</span></div></div></div>
          <div className="ac-properties">
            <div><span><BookOpen size={15}/> Series Title</span><strong>{selected.book.title}</strong></div>
            <div><span><Layers3 size={15}/> Chapter</span><strong>{currentTitle}</strong></div>
            <div><span><BookOpenText size={15}/> Reading Format</span><strong>{selected.book.type}</strong></div>
            <div><span><FileText size={15}/> Page Count</span><strong>{selectedCount}</strong></div>
            <div><span><CalendarClock size={15}/> Current Schedule</span><strong>{selected.when}</strong></div>
            <div><span><Clock3 size={15}/> Last Updated</span><strong>{selected.updated}</strong></div>
          </div>
          {editing&&<form className="ac-editor" onSubmit={save}><label>Chapter title<input aria-label="Chapter title" value={editValue} onChange={e=>setEditValue(e.target.value)} required/></label><div><button type="submit"><Check size={15}/> Save</button><button type="button" onClick={()=>setEditing(false)}>Cancel</button></div></form>}
          <div className="ac-details-actions">
            <button type="button" className="ac-primary" onClick={()=>onSchedule(selected.book.title,currentTitle)}><CalendarDays size={18}/> Schedule Release</button>
            <button type="button" onClick={()=>editing?setEditing(false):startEdit()}><Edit3 size={18}/> {editing?"Cancel Editing":"Edit Chapter"}</button>
            <button type="button" onClick={()=>onSubmission(selected.book.title)}><FileText size={18}/> View Submission <ArrowRight size={16}/></button>
          </div>
        </>}
      </aside>
    </div>
  </div>;
}
