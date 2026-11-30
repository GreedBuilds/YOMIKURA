"use client";
import {useState,type ReactNode} from "react";
import {BookOpen,Layers3,UsersRound,Sparkles,Search,Clock3,UserRound,FileText,BriefcaseBusiness,ExternalLink,Check,X,Flower2,LoaderCircle,type LucideIcon} from "lucide-react";
import "./live-submissions.css";

export type SubmissionRow={id:string;status?:string;title?:string;pen_name?:string;bio?:string;statement?:string;portfolio_url?:string;created_at?:string;series?:{title:string};synopsis?:string;format?:string;chapter_number?:number};
type Kind="authors"|"stories"|"chapters";
type Category="all"|Kind;
type Scope="all"|"pending"|"reviewed";
const categories=[["all","All"],["authors","Author Applications"],["stories","Stories"],["chapters","Chapters"]] as const;
const scopes=[["pending","Pending"],["reviewed","Reviewed"]] as const;
const config={authors:{title:"Author Applications",description:"Review applications from creators who want to publish on YOMIKURA.",Icon:UsersRound,empty:"No author applications awaiting review",helper:"New creator applications will appear here."},stories:{title:"Story Submissions",description:"Review and manage story submissions.",Icon:BookOpen,empty:"No story submissions yet",helper:"When authors submit new stories, they’ll appear here for your review."},chapters:{title:"Chapter Submissions",description:"Review and manage chapter submissions.",Icon:Layers3,empty:"No chapter submissions yet",helper:"When authors submit chapters, they’ll appear here for your review."}};
const pending=(kind:Kind,row:SubmissionRow)=>kind==="authors"?row.status==="pending":kind==="stories"?row.status==="in_review":row.status==="pending_review";
const reviewed=(kind:Kind,row:SubmissionRow)=>kind==="authors"?["approved","rejected"].includes(row.status??""):kind==="stories"?["published","rejected"].includes(row.status??""):["approved","published","rejected","changes_requested"].includes(row.status??"");
const matches=(r:SubmissionRow,q:string)=>[r.pen_name,r.title,r.bio,r.statement,r.portfolio_url,r.synopsis,r.series?.title,r.status,r.chapter_number].join(" ").toLocaleLowerCase().includes(q);
function portfolioLink(value?:string){try{const u=new URL(value??"");return u.protocol==="https:"?u.href:null}catch{return null}}
function Stat({Icon,value,label,accent=false}:{Icon:LucideIcon;value:number|null;label:string;accent?:boolean}){
 return <div className={"ys-stat"+(accent?" ys-stat-accent":"")}><Icon size={29} aria-hidden="true"/><div><strong>{value??"—"}</strong><span>{label}</span></div></div>
}
function Empty({kind,filtered,unavailable,scope}:{kind:Kind;filtered:boolean;unavailable:boolean;scope:Scope}){
 const {Icon,empty,helper}=config[kind];
 return <div className="ys-empty"><span className="ys-empty-icon"><Icon size={37} strokeWidth={1.6} aria-hidden="true"/><Sparkles size={15} aria-hidden="true"/></span><div><h3>{unavailable?"Records unavailable":filtered?"No matching submissions":scope==="reviewed"?"No reviewed submissions":empty}</h3><p>{unavailable?"Use Retry to reload the workspace data.":filtered?"Try another search or clear your filters.":scope==="reviewed"?"Completed review decisions will appear here.":helper}</p></div></div>
}
function Section({kind,count,children}:{kind:Kind;count:number|null;children:ReactNode}){
 const {Icon,title,description}=config[kind];
 return <section className="ys-section" aria-labelledby={"ys-title-"+kind}><header className="ys-section-head"><Icon size={27} aria-hidden="true"/><div><h2 id={"ys-title-"+kind}>{title} <span className="ys-count">{count??"—"}</span></h2><p>{description}</p></div><span className="ys-divider" aria-hidden="true"><Flower2 size={17}/></span></header>{children}</section>
}
function AuthorCard({row,busy,onDecision}:{row:SubmissionRow;busy:boolean;onDecision:(id:string,decision:"approved"|"rejected")=>void}){
 const [confirm,setConfirm]=useState<"approved"|"rejected"|null>(null);
 const url=portfolioLink(row.portfolio_url);
 return <article className="ys-application"><div className="ys-avatar" aria-hidden="true"><UserRound size={33} strokeWidth={1.5}/></div><div className="ys-application-copy"><div className="ys-application-head"><h3>{row.pen_name||"Unnamed applicant"}</h3><span className="ys-status"><Clock3 size={14} aria-hidden="true"/>{row.status?.replaceAll("_"," ")||"Unknown"}</span>{row.created_at&&<time dateTime={row.created_at}>{new Date(row.created_at).toLocaleDateString("en-PH",{month:"short",day:"numeric",year:"numeric",timeZone:"Asia/Manila"})}</time>}</div><div className="ys-detail"><span><UserRound size={16} aria-hidden="true"/> Creator Bio</span><p>{row.bio||"No biography provided."}</p></div><div className="ys-detail"><span><FileText size={16} aria-hidden="true"/> Creator Statement</span><p>{row.statement||"No statement provided."}</p></div></div><div className="ys-review"><h4><BriefcaseBusiness size={18} aria-hidden="true"/> Portfolio</h4>{url?<a href={url} target="_blank" rel="noopener noreferrer" className="ys-portfolio">Open portfolio <ExternalLink size={14} aria-hidden="true"/></a>:<p className="ys-muted">Not provided</p>}{row.status==="pending"&&(confirm?<div className="ys-confirm"><p>{confirm==="approved"?"Grant Author Studio access to this applicant?":"Reject this author application?"}</p><button type="button" className="ys-action ys-approve" disabled={busy} onClick={()=>{onDecision(row.id,confirm);setConfirm(null)}}>{busy?<LoaderCircle className="ys-spin" size={17}/>:<Check size={17}/>} Confirm {confirm==="approved"?"approval":"rejection"}</button><button type="button" className="ys-action" disabled={busy} onClick={()=>setConfirm(null)}>Cancel</button></div>:<div className="ys-review-actions"><button type="button" className="ys-action ys-approve" disabled={busy} onClick={()=>setConfirm("approved")}>{busy?<LoaderCircle className="ys-spin" size={17}/>:<Check size={18}/>} {busy?"Processing…":"Approve author"}</button><button type="button" className="ys-action" disabled={busy} onClick={()=>setConfirm("rejected")}><X size={17}/> Reject</button></div>)}</div></article>
}
export function LiveSubmissions<R extends SubmissionRow>({applications,stories,chapters,busy,onDecision,renderStory,renderChapter}:{applications:R[]|null;stories:R[]|null;chapters:R[]|null;busy:boolean;onDecision:(id:string,decision:"approved"|"rejected")=>void;renderStory:(r:R)=>ReactNode;renderChapter:(r:R)=>ReactNode}){
 const [query,setQuery]=useState(""),[category,setCategory]=useState<Category>("all"),[scope,setScope]=useState<Scope>("all");
 const source={authors:applications,stories,chapters};
 const kinds:Kind[]=["authors","stories","chapters"];
 const queues=kinds.map(kind=>source[kind]?.filter(r=>pending(kind,r)).length??null);
 const total=queues.some(n=>n===null)?null:queues.reduce<number>((sum,n)=>sum+(n??0),0);
 const q=query.trim().toLocaleLowerCase();
 return <div className="ys-root" aria-busy={busy}><header className="ys-hero"><div><h1>Submissions</h1><p>Manage author applications, story submissions, and chapter submissions.</p></div></header><div className="ys-stats"><Stat Icon={UsersRound} value={queues[0]} label="Pending Author Applications" accent/><Stat Icon={BookOpen} value={queues[1]} label="Story Submissions"/><Stat Icon={Layers3} value={queues[2]} label="Chapter Submissions"/><Stat Icon={Sparkles} value={total} label="Needs Review" accent/></div>
 <div className="ys-tools"><label className="ys-search"><Search size={19} aria-hidden="true"/><input type="search" aria-label="Search submissions" placeholder="Search submissions…" value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="ys-filter-group" role="group" aria-label="Submission category">{categories.map(([id,label])=><button key={id} type="button" aria-pressed={category===id} onClick={()=>{setCategory(id);if(id==="all")setScope("all")}}>{label}</button>)}</div><div className="ys-filter-group ys-scope" role="group" aria-label="Review status">{scopes.map(([id,label])=><button key={id} type="button" aria-pressed={scope===id} onClick={()=>setScope(v=>v===id?"all":id)}>{label}</button>)}</div></div>
 <p className="ys-record-scope">Showing recent workspace records. Pending counts reflect loaded submissions.</p>
 {kinds.filter(kind=>category==="all"||category===kind).map(kind=>{const records=source[kind];const visible=records?.filter(r=>(scope==="pending"?pending(kind,r):scope==="reviewed"?reviewed(kind,r):pending(kind,r)||(kind==="chapters"&&r.status==="approved"))&&matches(r,q))??[];return <Section key={kind} kind={kind} count={records===null?null:visible.length}>{visible.length?kind==="authors"?<div className="ys-list">{visible.map(row=><AuthorCard key={row.id} row={row} busy={busy} onDecision={onDecision}/>)}</div>:<div className="ys-content-list">{visible.map(row=>kind==="stories"?renderStory(row):renderChapter(row))}</div>:<Empty kind={kind} filtered={!!q} unavailable={records===null} scope={scope}/>}</Section>})}
 </div>
}
