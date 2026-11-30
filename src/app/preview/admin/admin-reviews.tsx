"use client";

import {useMemo,useState} from "react";
import {
  Activity,ArrowRight,BookOpen,Check,ChevronDown,EyeOff,Flag,MessageCircle,
  MessageSquareText,MoreHorizontal,Search,ShieldAlert,Star,TrendingUp,
  UsersRound
} from "lucide-react";
import {books} from "@/lib/catalog-preview";
import "./admin-reviews.css";

type ReviewStatus="Published"|"Flagged"|"Hidden";
type Review={
 id:number;user:string;title:string;body:string;rating:number;date:string;status:ReviewStatus;
};
type Props={
 reviews:Review[];
 readOnly?:boolean;
 onStatusChange:(id:number,status:ReviewStatus)=>void;
};
type Period="7"|"30"|"90";
const N=7;
const avatarPalette=["#a972bf","#8583c6","#b37a9c","#7897bb","#c884b7","#8d799f","#a77ca2"];
const getDate=(text:string)=>{
 const d=new Date(text);
 return Number.isNaN(d.getTime())?new Date(0):d;
};
const shortLabel=(d:Date)=>d.toLocaleDateString("en-PH",{month:"short",day:"numeric"});
function calculateStats(items:Review[]){
 const published=items.filter(r=>r.status==="Published");
 const average=published.length?published.reduce((a,b)=>a+b.rating,0)/published.length:0;
 const counts=Array.from({length:5},(_,i)=>published.filter(r=>r.rating===5-i).length);
 return {published,average,counts,unique:new Set(published.map(r=>r.user)).size};
}
function Wreath(){
 const leaves=Array.from({length:9},(_,i)=>i);
 return <svg className="ar-wreath" viewBox="0 0 248 156" role="presentation" aria-hidden="true">
  <defs><linearGradient id="ar-leaves" x1="0" x2="1" y1="1" y2="0"><stop stopColor="#9b5eaf"/><stop offset=".5" stopColor="#d88ce7"/><stop offset="1" stopColor="#f3beee"/></linearGradient></defs>
  <g fill="none" stroke="url(#ar-leaves)" strokeWidth="2.4">
   <path d="M68 143 C26 113 25 53 72 17"/>
   <path d="M180 143 C222 113 223 53 176 17"/>
  </g>
  {leaves.map(i=>{
   const y=132-i*13.3,spread=Math.sin((i+1)/11*Math.PI)*37;
   return <g key={i} fill="url(#ar-leaves)">
    <ellipse cx={66-spread*.82} cy={y} rx="4.5" ry="11" transform={"rotate("+(-47+i*9)+" "+(66-spread*.82)+" "+y+")"}/>
    <ellipse cx={182+spread*.82} cy={y} rx="4.5" ry="11" transform={"rotate("+(47-i*9)+" "+(182+spread*.82)+" "+y+")"}/>
   </g>;
  })}
 </svg>;
}
function Sparkline({items,days}:{items:Review[];days:number}){
 const samples=useMemo(()=>{
  const d=new Date();d.setHours(0,0,0,0);
  const buckets=Array.from({length:N},(_,i)=>{
   const start=new Date(d);start.setDate(d.getDate()-days+1+Math.floor(i*days/N));
   const end=new Date(d);end.setDate(d.getDate()-days+1+Math.floor((i+1)*days/N));
   const r=items.filter(review=>{
    const x=getDate(review.date);return x>=start && x<end && review.status==="Published";
   });
   return {date:start,average:r.length?r.reduce((sum,r)=>sum+r.rating,0)/r.length:null,amount:r.length};
  });
  return buckets;
 },[items,days]);
 const plotted=samples.map((p,i)=>({...p,x:43+i*85,y:p.average===null?null:196-(p.average-1)*38}));
 const active=plotted.filter(p=>p.y!==null);
 const polyline=active.map(p=>p.x+","+p.y).join(" ");
 const last=active[active.length-1];
 return <div className="ar-chart-wrap">
  <svg className="ar-chart" viewBox="0 0 615 245" preserveAspectRatio="none" role="img" aria-label="Average published rating activity based on available review dates">
   <defs><linearGradient id="ar-chart-area" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#c57ce4" stopOpacity=".43"/><stop offset="1" stopColor="#8b4fb3" stopOpacity="0"/></linearGradient><linearGradient id="ar-chart-line" x1="0" x2="1"><stop stopColor="#c385e2"/><stop offset="1" stopColor="#f0aaf2"/></linearGradient></defs>
   {[1,2,3,4,5].map(num=><g key={num}><line x1="41" x2="582" y1={196-(num-1)*38} y2={196-(num-1)*38} stroke="#775580" strokeOpacity=".44"/><text x="4" y={200-(num-1)*38} fill="#cbb4d4" fontSize="13">{num.toFixed(1)}</text></g>)}
   {active.length>1&&<polygon points={"43,204 "+polyline+" "+last.x+",204"} fill="url(#ar-chart-area)"/>}
   {active.length>1&&<polyline points={polyline} fill="none" stroke="url(#ar-chart-line)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>}
   {active.map((point,i)=><circle key={i} cx={point.x} cy={point.y??0} r="5.5" fill="#fff2ff" stroke="#dc91e8" strokeWidth="2" vectorEffect="non-scaling-stroke"/>)}
   {last&&<g><rect x={Math.min(last.x-36,521)} y={Math.max((last.y??0)-45,5)} width="71" height="30" rx="8" fill="#372145" stroke="#d295ea"/><text x={Math.min(last.x,557)} y={Math.max((last.y??0)-25,25)} textAnchor="middle" fill="#f8dffa" fontWeight="bold" fontSize="16">{last.average?.toFixed(2)}</text></g>}
  </svg>
  <div className="ar-chart-labels">{plotted.map((p,i)=><span key={i}>{shortLabel(p.date)}</span>)}</div>
  {active.length===0&&<p className="ar-no-chart">No ratings recorded during this period.</p>}
 </div>;
}
function ReviewStars({rating}:{rating:number}){
 return <span className="ar-review-stars" role="img" aria-label={rating+" out of 5 stars"}>
  {Array.from({length:5},(_,i)=><Star key={i} size={15} fill={i<rating?"currentColor":"none"} strokeWidth={1.8}/>)}
 </span>;
}
export default function AdminReviews({reviews,onStatusChange,readOnly=false}:Props){
 const [filter,setFilter]=useState<ReviewStatus>("Published");
 const [period,setPeriod]=useState<Period>("30");
 const [sort,setSort]=useState<"newest"|"oldest"|"rating">("newest");
 const [query,setQuery]=useState("");
 const [openMenu,setOpenMenu]=useState<number|null>(null);
 const [page,setPage]=useState(1);
 const now=new Date();
 const rangeStart=new Date(now);rangeStart.setHours(0,0,0,0);rangeStart.setDate(now.getDate()-(Number(period)-1));
 const withinPeriod=reviews.filter(r=>getDate(r.date)>=rangeStart&&getDate(r.date)<=now);
 const {published,average,counts,unique}=calculateStats(withinPeriod);
 const filtered=withinPeriod.filter(r=>r.status===filter&&(r.user+" "+r.title+" "+r.body).toLowerCase().includes(query.trim().toLowerCase()))
  .sort((a,b)=>sort==="rating"?b.rating-a.rating:sort==="newest"?getDate(b.date).getTime()-getDate(a.date).getTime():getDate(a.date).getTime()-getDate(b.date).getTime());
 const flagged=withinPeriod.filter(r=>r.status!=="Published");
 const totalPages=Math.max(1,Math.ceil(filtered.length/5));
 const currentPage=Math.min(page,totalPages);
 const listed=filtered.slice((currentPage-1)*5,currentPage*5);
 const changeFilter=(next:ReviewStatus)=>{setFilter(next);setPage(1);setOpenMenu(null)};
 const changePeriod=(next:Period)=>{setPeriod(next);setPage(1);setOpenMenu(null)};
 const moveReview=(id:number,next:ReviewStatus)=>{onStatusChange(id,next);setOpenMenu(null)};
 const toFlagged=()=>{setFilter("Flagged");setQuery("");setPage(1);setOpenMenu(null)};

 return <div className="ar-root">
  <div className="ar-toolbar">
   <div className="ar-status-tabs" role="tablist" aria-label="Review visibility status">
    {(["Published","Flagged","Hidden"] as const).map(status=><button type="button" role="tab" aria-selected={filter===status} className={filter===status?"active":""} key={status} onClick={()=>changeFilter(status)}>
      {status==="Published"?<Check size={16}/>:status==="Flagged"?<Flag size={15}/>:<EyeOff size={16}/>} {status}
    </button>)}
   </div>
   <label className="ar-period"><span className="ar-sr">Rating date range</span><select aria-label="Rating period" value={period} onChange={e=>changePeriod(e.target.value as Period)}><option value="7">Last 7 Days</option><option value="30">Last 30 Days</option><option value="90">Last 90 Days</option></select><ChevronDown size={16}/></label>
  </div>
  <div className="ar-top-grid">
   <section className="ar-card ar-summary">
    <header className="ar-card-header"><h2><Star size={24}/> Rating Summary</h2></header>
    <div className="ar-summary-grid">
     <div className="ar-overall">
      <Wreath/>
      <div className="ar-overall-value"><strong>{average?average.toFixed(1):"—"}</strong><span>/ 5</span></div>
      <ReviewStars rating={Math.round(average)}/>
      <span>Overall Score</span>
     </div>
     <div className="ar-distribution">
      <h3>Rating Distribution <small>({published.length} ratings)</small></h3>
      <div>{counts.map((count,i)=>{
       const star=5-i;const percent=published.length?count/published.length*100:0;
       return <div className="ar-rating-line" key={star}><span>{star} <Star size={13} fill="currentColor"/></span><div className="ar-rating-track"><span style={{width:percent+"%"}}/></div><strong>{percent.toFixed(0)}% <small>({count})</small></strong></div>;
      })}</div>
     </div>
     <div className="ar-trend-stat">
      <h3><TrendingUp size={19}/> Community Ratings</h3>
      <div><Star size={21}/><span>Overall Score</span><strong>{average?average.toFixed(2):"—"}</strong></div>
      <div><MessageSquareText size={21}/><span>Published Reviews</span><strong>{published.length}</strong></div>
      <div><UsersRound size={21}/><span>Unique Reviewers</span><strong>{unique}</strong></div>
     </div>
    </div>
   </section>
   <section className="ar-card ar-activity">
    <header className="ar-card-header"><h2><Activity size={23}/> Recent Ratings Activity</h2></header>
    <Sparkline items={withinPeriod} days={Number(period)}/>
   </section>
  </div>
  <div className="ar-bottom-grid">
   <section className="ar-card ar-reader-list">
    <header className="ar-card-header ar-list-head">
     <h2><MessageCircle size={23}/> Reader Reviews <span className="ar-card-count">({filtered.length} results)</span></h2>
     <div className="ar-review-tools">
      <label className="ar-search"><Search size={16}/><input aria-label="Search reviews" placeholder="Search reviews" value={query} onChange={e=>{setQuery(e.target.value);setPage(1);}}/></label>
      <label className="ar-order"><span>Sort By:</span><select aria-label="Sort reviews" value={sort} onChange={e=>setSort(e.target.value as typeof sort)}><option value="newest">Newest First</option><option value="oldest">Oldest First</option><option value="rating">Highest Rated</option></select><ChevronDown size={14}/></label>
     </div>
    </header>
    <div className="ar-reviews">
     {listed.map((r,i)=><article className="ar-review" key={r.id}>
       <span className="ar-avatar" style={{backgroundColor:avatarPalette[(r.id-1)%avatarPalette.length]}} aria-hidden="true">{r.user.slice(0,1)}</span>
       <div className="ar-review-main">
        <div className="ar-review-identity"><strong>{r.user}</strong><span>{r.date}</span></div>
        <div className="ar-review-work"><BookOpen size={14}/>{r.title}</div>
        <p>{r.body}</p>
       </div>
       <div className="ar-review-right"><ReviewStars rating={r.rating}/>{!readOnly&&<div className="ar-menu-anchor">
        <button type="button" className="ar-more" aria-label={"Review actions for "+r.user} aria-expanded={openMenu===r.id} onClick={()=>setOpenMenu(openMenu===r.id?null:r.id)}><MoreHorizontal size={18}/></button>
        {openMenu===r.id&&<div className="ar-menu">
         {r.status!=="Published"&&<button type="button" onClick={()=>moveReview(r.id,"Published")}><Check size={15}/> Publish Review</button>}
         {r.status!=="Flagged"&&<button type="button" onClick={()=>moveReview(r.id,"Flagged")}><Flag size={15}/> Flag for Review</button>}
         {r.status!=="Hidden"&&<button type="button" onClick={()=>moveReview(r.id,"Hidden")}><EyeOff size={15}/> Hide Review</button>}
        </div>}
       </div>}</div>
      </article>)}
     {!listed.length&&<div className="ar-empty">{filter==="Published"?"No published reviews match the selected filters.":"No "+filter.toLowerCase()+" reviews match the selected filters."}</div>}
    </div>
    {totalPages>1&&<footer className="ar-list-footer"><span>{(currentPage-1)*5+1}–{Math.min(currentPage*5,filtered.length)} of {filtered.length}</span><nav aria-label="Reviews pages">{Array.from({length:totalPages},(_,i)=><button type="button" key={i} aria-current={i===currentPage-1?"page":undefined} className={i===currentPage-1?"active":""} onClick={()=>setPage(i+1)}>{i+1}</button>)}</nav></footer>}
   </section>
   <section className="ar-card ar-flag-panel">
    <header className="ar-card-header"><h2><ShieldAlert size={23}/> Flagged / Hidden Reviews <span className="ar-card-count">({flagged.length})</span></h2>{flagged.length>0&&<span className="ar-attention">Needs Attention</span>}</header>
    <div className="ar-flags">
     {flagged.slice(0,4).map(r=>{
      const book=books.find(b=>b.title===r.title)||books[0];
      return <article className="ar-flag" key={r.id}>
       {readOnly?<span className="ar-cover" aria-hidden="true"><BookOpen size={20}/></span>:<span className={"ar-cover rp-cover rp-cover--"+book.art} role="img" aria-label={book.title+" cover"}/>}
       <div className="ar-flag-main"><div className="ar-flag-name"><strong>{r.title}</strong><span>{r.date}</span></div>
        <p className="ar-flag-status"><Flag size={14}/>{r.status}<span>·</span>{r.user}</p>
        <p className="ar-flag-text">{r.body}</p>
       </div>
       {!readOnly&&<div className="ar-flag-actions"><button type="button" title="Restore review" aria-label={"Restore review by "+r.user} onClick={()=>moveReview(r.id,"Published")}><Check size={17}/></button>
        {r.status==="Flagged"?<button type="button" title="Hide review" aria-label={"Hide review by "+r.user} onClick={()=>moveReview(r.id,"Hidden")}><EyeOff size={17}/></button>:<button type="button" title="Flag for review" aria-label={"Flag review by "+r.user} onClick={()=>moveReview(r.id,"Flagged")}><Flag size={17}/></button>}
       </div>}
      </article>;
     })}
     {!flagged.length&&<div className="ar-empty"><Check size={21}/> No flagged or hidden reviews in this period.</div>}
    </div>
    <div className="ar-flag-footer">
     <div className="ar-flag-stats">
      <div><MessageSquareText size={19}/><strong>{withinPeriod.length}</strong><span>Total Reviews</span></div>
      <div><Flag size={19}/><strong>{withinPeriod.filter(r=>r.status==="Flagged").length}</strong><span>Flagged</span></div>
      <div><EyeOff size={19}/><strong>{withinPeriod.filter(r=>r.status==="Hidden").length}</strong><span>Hidden</span></div>
     </div>
     <button type="button" className="ar-review-all" onClick={toFlagged}>Review All <ArrowRight size={17}/></button>
    </div>
   </section>
  </div>
 </div>;
}
