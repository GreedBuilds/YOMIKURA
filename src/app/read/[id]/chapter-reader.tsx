"use client";
import {useState,useRef,useEffect,useTransition,useMemo,useSyncExternalStore} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {ArrowLeft,BookOpenText,Bookmark,Check,ChevronDown,ChevronLeft,ChevronRight,LoaderCircle,Maximize2,Minimize2,PanelLeft,Type} from "lucide-react";
import {RolePreviewHeader,RolePreviewFooter} from "@/components/preview/role-preview-shell";
import edition from "@/lib/catalog/alice-illustrations.json";
import "./illustrated-reader.css";

const FONT_KEY="yomikura.reader.font-size.v1";
const FONT_EVENT="yomikura:reader-font-size";
const DEFAULT_FONT=18;
let fallbackFont=DEFAULT_FONT;
function readFont(){
 try{const stored=window.localStorage.getItem(FONT_KEY);if(stored!==null){const value=Number(stored);if(Number.isInteger(value)&&value>=15&&value<=24)return value}}catch{/* Storage may be unavailable. */}
 return fallbackFont;
}
function subscribeFont(listener:()=>void){
 const onStorage=(event:StorageEvent)=>{if(event.key===FONT_KEY||event.key===null){fallbackFont=DEFAULT_FONT;listener()}};
 window.addEventListener("storage",onStorage);window.addEventListener(FONT_EVENT,listener);
 return()=>{window.removeEventListener("storage",onStorage);window.removeEventListener(FONT_EVENT,listener)};
}
function changeFont(delta:number){
 fallbackFont=Math.max(15,Math.min(24,readFont()+delta));
 try{window.localStorage.setItem(FONT_KEY,String(fallbackFont))}catch{/* Retain the preference for this browser session. */}
 window.dispatchEvent(new Event(FONT_EVENT));
}
function serverFont(){return DEFAULT_FONT}

type Chapter={id:string;title:string;chapter_number:number};
type Story={id:string;title:string;slug:string;format:string;import_revision?:string|null;cover_url?:string|null;external_creator?:string|null;genres?:string[]|null};
function Illustration({file,alt}:{file:string;alt:string}){const [failed,setFailed]=useState(false);return <figure className="yr-figure">{failed?<p role="status">Illustration unavailable. <a href={edition.base+file} target="_blank" rel="noopener noreferrer">Open source image</a></p>:<img src={edition.base+file} alt={alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>}<figcaption>Illustration by {edition.illustrator}</figcaption></figure>}

function CurrentCover({url,title}:{url?:string|null;title:string}){
 const [failed,setFailed]=useState(false);
 const safe=!!url&&(url.startsWith("https://")||(/^\/[^/]/.test(url)&&!url.includes("\\")));
 return <div className="rp-cover yr-current-cover">{safe&&!failed?<img src={url!} alt={title+" cover"} decoding="async" onError={()=>setFailed(true)}/>:<BookOpenText size={32} aria-label="Cover unavailable"/>}</div>
}
export function ChapterReader({id,title,number,story,body,chapters,listFailed}:{id:string;title:string;number:number;story:Story;body:string;chapters:Chapter[];listFailed:boolean}){
 const font=useSyncExternalStore(subscribeFont,readFont,serverFont);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[full,setFull]=useState(false),[fallback,setFallback]=useState(false),[menu,setMenu]=useState(false),[pending,startTransition]=useTransition();
 const panel=useRef<HTMLElement>(null),article=useRef<HTMLElement>(null),main=useRef<HTMLElement>(null),content=useRef<HTMLDivElement>(null),picker=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),exit=useRef<HTMLButtonElement>(null),enter=useRef<HTMLButtonElement>(null),lock=useRef(false);
 const router=useRouter(),index=chapters.findIndex(c=>c.id===id),previous=index>0?chapters[index-1]:null,next=index>=0?chapters[index+1]:null;
 const previousId=previous?.id,nextId=next?.id;
 useEffect(()=>{
  if(nextId)router.prefetch("/read/"+nextId);
  if(previousId)router.prefetch("/read/"+previousId);
 },[router,nextId,previousId]);
 const novel=story.format==="light_novel",readable=novel&&!!body.trim();
 const label=novel?(story.external_creator?"Classic Novel":"Light Novel"):"Manga";
 const paragraphs=useMemo(()=>body.split(/\n\n+/).filter(p=>p.trim()),[body]);
 const source=story.slug===edition.slug&&story.import_revision===edition.revision?edition.chapters.find(c=>c.number===Number(number)):undefined;
 const figures=source&&source.paragraphs===paragraphs.length?source.figures:[];
 const figureMap=useMemo(()=>{const result=new Map<number,typeof figures>();for(const figure of figures){const list=result.get(figure.before)??[];list.push(figure);result.set(figure.before,list)}return result},[figures]);
 useEffect(()=>{const sync=()=>{if(document.fullscreenElement===panel.current)setFull(true);else if(!fallback){setFull(false);setMenu(false);enter.current?.focus()}};document.addEventListener("fullscreenchange",sync);return()=>document.removeEventListener("fullscreenchange",sync)},[fallback]);
 useEffect(()=>{if(!fallback)return;const previousOverflow=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=previousOverflow}},[fallback]);
 useEffect(()=>{if(full){exit.current?.focus()}},[full]);
 useEffect(()=>{if(!menu)return;const outside=(event:PointerEvent)=>{if(event.target instanceof Node&&!picker.current?.contains(event.target))setMenu(false)};document.addEventListener("pointerdown",outside);return()=>document.removeEventListener("pointerdown",outside)},[menu]);
 useEffect(()=>{if(content.current)content.current.scrollTop=0;if(!full){main.current?.scrollTo({top:0,behavior:"instant"});window.scrollTo({top:0,behavior:"instant"})}},[id,full]);
 function go(to:string){if(to===id||pending||lock.current)return;setMenu(false);setMessage("");startTransition(()=>router.push("/read/"+to,{scroll:false}))}
 function position(){const rect=article.current?.getBoundingClientRect();if(!rect)return 0;const bottom=full?content.current?.getBoundingClientRect().bottom:Math.min(window.innerHeight,main.current?.getBoundingClientRect().bottom??window.innerHeight);return Math.max(0,Math.min(100,Math.round(((bottom??window.innerHeight)-rect.top)/Math.max(1,rect.height)*100)))}
 async function mark(percent:number){if(lock.current||!readable||pending)return;lock.current=true;setBusy(true);setMessage("");try{const r=await fetch("/api/reader/progress",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({chapterId:id,pageNumber:1,progressPercent:percent})});if(!r.ok)throw Error("Unable to save reading progress.");setMessage(percent===100?"Chapter marked as read.":"Reading progress saved.")}catch(e){setMessage(e instanceof Error?e.message:"Unable to save reading progress.")}finally{lock.current=false;setBusy(false)}}
 async function openFullscreen(){const stage=panel.current;if(!stage)return;if(stage.requestFullscreen){try{await stage.requestFullscreen();setFull(true);return}catch{/* Use the approved immersive fallback. */}}setFallback(true);setFull(true)}
 async function closeFullscreen(){setMenu(false);if(document.fullscreenElement===panel.current){try{await document.exitFullscreen()}catch{setMessage("Unable to exit fullscreen. Use your browser’s fullscreen shortcut.");return}}setFallback(false);setFull(false);requestAnimationFrame(()=>enter.current?.focus())}
 const disabled=pending||busy;
 const sizeControls=<><button type="button" className="rp-icon-btn" aria-label="Smaller text" disabled={font<=15} onClick={()=>changeFont(-1)}><Type size={15}/>−</button><button type="button" className="rp-icon-btn" aria-label="Larger text" disabled={font>=24} onClick={()=>changeFont(1)}><Type size={18}/>+</button></>;
 return <div className="ym-home ym-role-preview rp-reader yr-root">
  <RolePreviewHeader role="reader"/>
  <main className="rp-main yr-main" ref={main}>
   <Link href={"/series/"+story.slug} className="rp-secondary yr-back"><ArrowLeft size={16}/> Back to story</Link>
   <div className="rp-heading rp-heading-inline"><div><span className="rp-eyebrow">READING ROOM · 閲覧室</span><h1>Your reading room</h1><p>Immerse yourself in your next chapter.</p></div><span className="rp-heading-stamp" aria-hidden="true">読</span></div>
   <div className="rp-reading-toolbar"><div className="rp-tabgroup" aria-label="Current reading format"><span className="yr-format-active">{novel?<Type size={16}/>:<PanelLeft size={16}/>} {label}</span></div><div className="rp-reader-tools">{novel&&sizeControls}<button ref={enter} type="button" className="rp-secondary rp-enter-fullscreen" onClick={()=>void openFullscreen()}><Maximize2 size={16}/> Fullscreen Reader</button></div></div>
   <div className="rp-reading-layout">
    <section ref={panel} className={"rp-chapter-stage"+(fallback?" rp-fullscreen-fallback":"")} aria-busy={pending} onKeyDown={e=>{if(e.key==="Escape"&&menu){e.stopPropagation();setMenu(false);trigger.current?.focus()}else if(e.key==="Escape"&&fallback){e.preventDefault();void closeFullscreen()}}}>
     {full&&<div className="rp-fullscreen-toolbar" role="toolbar" aria-label="Fullscreen reader controls">
      <div className="rp-fullscreen-story"><BookOpenText size={20} aria-hidden="true"/><span><strong title={story.title}>{story.title}</strong><small>{label} · Chapter {number}</small></span></div>
      <div className="rp-fullscreen-navigation">
       <button type="button" aria-label="Previous chapter" disabled={!previous||disabled} onClick={()=>previous&&go(previous.id)}><ChevronLeft size={18}/><span className="rp-nav-label-full">Previous</span></button>
       <div ref={picker} className="rp-fullscreen-chapter-picker"><span className="rp-chapter-picker-label">Choose chapter</span><button ref={trigger} type="button" className="rp-chapter-picker-trigger" aria-expanded={menu} aria-controls="yr-chapter-options" disabled={disabled||!chapters.length} onClick={()=>setMenu(v=>!v)}><span>{String(number).padStart(2,"0")} · {title}</span><ChevronDown size={16}/></button>
        {menu&&<div id="yr-chapter-options" className="rp-chapter-options" aria-label="Published chapters">{chapters.map(ch=><button key={ch.id} type="button" className={ch.id===id?"is-current":""} aria-current={ch.id===id?"page":undefined} onClick={()=>{setMenu(false);trigger.current?.focus();go(ch.id)}}><span>{String(ch.chapter_number).padStart(2,"0")} · {ch.title}</span>{ch.id===id&&<Check size={15}/>}</button>)}</div>}
       </div><button type="button" aria-label="Next chapter" disabled={!next||disabled} onClick={()=>next&&go(next.id)}><span className="rp-nav-label-full">Next</span><ChevronRight size={18}/></button>
      </div><div className="rp-fullscreen-actions">{novel&&<div className="rp-fullscreen-zoom"><span>Text size</span>{sizeControls}</div>}<button ref={exit} type="button" className="rp-fullscreen-exit" onClick={()=>void closeFullscreen()} aria-label="Exit fullscreen"><Minimize2 size={17}/><span>Exit Fullscreen</span></button></div>
     </div>}
     {pending&&<div className="yr-status yr-pending" role="status"><LoaderCircle size={17} className="yr-spin"/> Opening chapter…</div>}
     <div className="rp-reader-content-scroll" ref={content}>
      <div className="rp-chapter-head"><div><small>{label.toUpperCase()} · CHAPTER {String(number).padStart(2,"0")}</small><h2>{story.title}</h2><p>{story.external_creator||"Yomikura collection"}</p></div><button type="button" className="rp-icon-btn" disabled={disabled||!readable} aria-label="Save reading position" title="Save reading position" onClick={()=>void mark(position())}>{busy?<LoaderCircle size={20} className="yr-spin"/>:<Bookmark size={21}/>}</button></div>
      {readable?<article ref={article} className="rp-novel-page" style={{fontSize:font}}><div className="rp-novel-ornament" aria-hidden="true">✿</div><small>CHAPTER {String(number).padStart(2,"0")}</small><h3>{title}</h3>
       {source&&figures.length===0&&<p role="status">Illustrations are unavailable for this text revision.</p>}
       {paragraphs.map((p,i)=><div key={i}>{figureMap.get(i)?.map(f=><Illustration key={f.file} {...f}/>)}<p className={p.includes("\n")?"yr-verse":undefined}>{p}</p></div>)}{figureMap.get(paragraphs.length)?.map(f=><Illustration key={f.file} {...f}/>)}
       <div className="rp-novel-flourish" aria-hidden="true">＊ ＊ ＊</div>{source&&<footer className="yr-credit">Text by Lewis Carroll · Illustrations by John Tenniel · Standard Ebooks edition</footer>}
      </article>:<div className="rp-novel-page yr-empty"><BookOpenText size={32}/><h3>Chapter content unavailable</h3><p>{novel?"The published chapter has no readable text.":"Manga page storage is not connected yet."}</p></div>}
      <div className="rp-page-controls"><button type="button" disabled={!previous||disabled} onClick={()=>previous&&go(previous.id)}><ChevronLeft size={17}/> Previous chapter</button><span>Chapter {number}{!listFailed&&index>=0?" · "+(index+1)+" of "+chapters.length:""}</span><button type="button" disabled={!next||disabled} onClick={()=>next&&go(next.id)}>Next chapter <ChevronRight size={17}/></button></div>
      {readable&&<div className="yr-save"><button type="button" className="rp-secondary" disabled={disabled} onClick={()=>void mark(position())}>{busy?<LoaderCircle size={16} className="yr-spin"/>:<Bookmark size={16}/>} Save reading position</button><button type="button" className="rp-primary" disabled={disabled} onClick={()=>void mark(100)}><Check size={16}/> Mark as read</button></div>}{message&&<p role="status" className="yr-status">{message}</p>}
     </div>
    </section>
    <aside className="rp-panel rp-chapter-aside"><span className="rp-eyebrow">CURRENT STORY</span><CurrentCover key={story.id+story.cover_url} url={story.cover_url} title={story.title}/><h3>{story.title}</h3><p>{[story.external_creator,label,...(story.genres??[])].filter(Boolean).join(" · ")}</p><div className="rp-chapters-list"><strong>Chapter list</strong>{listFailed?<p role="alert">Chapter list unavailable.</p>:chapters.map(ch=><button type="button" key={ch.id} disabled={disabled} aria-current={ch.id===id?"page":undefined} className={ch.id===id?"is-selected":""} onClick={()=>go(ch.id)}><span>{String(ch.chapter_number).padStart(2,"0")}</span>{ch.title}</button>)}</div><small>{listFailed?"":chapters.length+" published chapters"}</small></aside>
   </div>
   <div className="rp-reader-endnote"><BookOpenText size={14} aria-hidden="true"/><span>Your next chapter awaits.</span></div>
  </main>
  <RolePreviewFooter role="reader"/>
 </div>
}
