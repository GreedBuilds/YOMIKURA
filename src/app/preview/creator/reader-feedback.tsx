"use client";

import {Fragment,useEffect,useId,useMemo,useRef,useState,type KeyboardEvent as ReactKeyboardEvent,type ReactNode} from "react";
import {BookOpen,Check,ChevronDown,ChevronLeft,ChevronRight,FileText,Filter,MessageSquareText,Search,Star,UsersRound} from "lucide-react";
import "./reader-feedback.css";

type Format="Manga"|"Light Novel";
type Rating={id:number;user:string;story:string;format:Format;score:number;date:string;comment:string};
type Comment={id:number;user:string;story:string;format:Format;chapter:string;date:string;comment:string};
// Local showcase records until feedback integration exists. Keep this development context in code only;
// do not render temporary preview/demo disclaimers or backend-status placeholders in the Author UI.
const reviews:Rating[]=[
{id:1,user:"SakuraReader",story:"The Sakura Archive",format:"Manga",score:5,date:"Nov 22, 2026",comment:"Beautiful artwork and storytelling. The atmosphere of the library scenes really stayed with me."},
{id:2,user:"MoonlitPages",story:"Echoes of the Last Library",format:"Light Novel",score:4,date:"Nov 21, 2026",comment:"The world-building is engaging, and I love how each chapter reveals a little more of the mystery."},
{id:3,user:"HanaReads",story:"After School, Still You",format:"Manga",score:5,date:"Nov 20, 2026",comment:"Such a lovely balance of quiet moments, expressive artwork, and character development."},
{id:4,user:"PaperCrane",story:"Re:World Craftsman",format:"Light Novel",score:5,date:"Nov 19, 2026",comment:"The crafting details make the world feel alive. Every new invention is a reason to keep reading."},
{id:5,user:"Inkbound",story:"Nightbound Contract",format:"Manga",score:5,date:"Nov 17, 2026",comment:"The panel composition and action sequences are outstanding."},
{id:6,user:"KuroNeko",story:"The Sakura Archive",format:"Manga",score:5,date:"Nov 15, 2026",comment:"I reread the ending twice. The emotional pacing is so well handled."},
{id:7,user:"StarryShelf",story:"Echoes of the Last Library",format:"Light Novel",score:5,date:"Nov 13, 2026",comment:"A captivating fantasy with a memorable setting and an intriguing cast."},
{id:8,user:"SeiReads",story:"Moonlit Contract",format:"Manga",score:4,date:"Nov 11, 2026",comment:"Beautifully drawn and full of suspense. Excited to see how the remaining questions connect."},
{id:9,user:"BookLantern",story:"Rising Striker",format:"Manga",score:5,date:"Nov 08, 2026",comment:"The tournament arc is full of energy without losing sight of the characters."},
{id:10,user:"SnowPetal",story:"Quiet Snowfall",format:"Manga",score:5,date:"Nov 05, 2026",comment:"Thoughtful storytelling, lovely backgrounds, and a satisfying ending."}
];
const comments:Comment[]=[
{id:101,user:"SakuraReader",story:"The Sakura Archive",format:"Manga",chapter:"Chapter 42 — The Promise at the Old Library",date:"Nov 22, 2026",comment:"That final page was a perfect way to close the chapter."},
{id:102,user:"MoonlitPages",story:"Echoes of the Last Library",format:"Light Novel",chapter:"Vol. 2 · Chapter 7 — The Broken Seal",date:"Nov 21, 2026",comment:"The reveal at the end changes how I see the earlier chapters."},
{id:103,user:"Inkbound",story:"Nightbound Contract",format:"Manga",chapter:"Chapter 56 — The Night's Promise",date:"Nov 19, 2026",comment:"The visual storytelling here is especially strong."},
{id:104,user:"PaperCrane",story:"Re:World Craftsman",format:"Light Novel",chapter:"Vol. 3 · Chapter 41 — The Workshop",date:"Nov 17, 2026",comment:"I hope we get more scenes with the new workshop team."},
{id:105,user:"HanaReads",story:"After School, Still You",format:"Manga",chapter:"Chapter 24 — After the Festival",date:"Nov 15, 2026",comment:"I appreciated that the conversation felt natural and unhurried."},
{id:106,user:"StarryShelf",story:"Echoes of the Last Library",format:"Light Novel",chapter:"Vol. 2 · Chapter 6 — Letters in the Dust",date:"Nov 12, 2026",comment:"The imagery in this chapter was wonderful."},
{id:107,user:"BookLantern",story:"Rising Striker",format:"Manga",chapter:"Chapter 92 — One Final Play",date:"Nov 10, 2026",comment:"That last play had me on the edge of my seat."},
{id:108,user:"SnowPetal",story:"Quiet Snowfall",format:"Manga",chapter:"Chapter 12 — First Snow",date:"Nov 07, 2026",comment:"Such a peaceful conclusion to a memorable story."}
];
export const feedbackCommentCount=comments.length;
const PAGE_SIZE=4;
function Stars({score}:{score:number}){
return <span className="rc-feedback-stars" role="img" aria-label={score+" out of 5 stars"}>
{Array.from({length:5},(_,i)=><Star key={i} size={16} fill={i<score?"currentColor":"none"} className={i<score?"is-filled":""}/>)}
<strong>{score}.0 / 5</strong></span>;
}


type FeedbackStory={title:string;format:string;image:string;position:string;chapters:number};
type FeedbackOption={
  value:string;label:string;detail?:string;group?:Format;image?:string;position?:string;
};
type FeedbackSelectKind="story"|"rating"|"sort";
function FeedbackSelect({
  label,value,options,onChange,icon,kind
}:{
  label:string;value:string;options:FeedbackOption[];onChange:(value:string)=>void;
  icon:ReactNode;kind:FeedbackSelectKind;
}){
  const [open,setOpen]=useState(false);
  const id=useId();
  const host=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const selected=options.find(option=>option.value===value);
  useEffect(()=>{
    if(!open)return;
    function outside(event:PointerEvent){
      if(event.target instanceof Node && !host.current?.contains(event.target))setOpen(false);
    }
    function escape(event:KeyboardEvent){
      if(event.key!=="Escape")return;
      setOpen(false);
      trigger.current?.focus();
    }
    document.addEventListener("pointerdown",outside);
    document.addEventListener("keydown",escape);
    host.current?.querySelector<HTMLButtonElement>('[role="option"][aria-selected="true"]')?.focus();
    return ()=>{
      document.removeEventListener("pointerdown",outside);
      document.removeEventListener("keydown",escape);
    };
  },[open]);
  function optionKeys(event:ReactKeyboardEvent<HTMLDivElement>){
    if(!["ArrowDown","ArrowUp","Home","End"].includes(event.key))return;
    const options=Array.from(host.current?.querySelectorAll<HTMLButtonElement>('[role="option"]')||[]);
    if(!options.length)return;
    const current=options.findIndex(option=>option===document.activeElement);
    const index=event.key==="Home"?0:event.key==="End"?options.length-1:
      event.key==="ArrowDown"?(current+1)%options.length:(current+options.length-1)%options.length;
    event.preventDefault();
    options[index]?.focus();
  }
  const grouped=options.filter(option=>option.group);
  const menuHeading=kind==="story"?
    (grouped.length && grouped.every(option=>option.group===grouped[0].group)?
      grouped[0].group!.toUpperCase()+" · "+grouped.length+" STORIES":
      "YOUR STORIES · "+grouped.length+" TITLES"):
    kind==="rating"?"STAR RATINGS":"SORT ORDER";
  return <div className={"rc-feedback-select rc-feedback-select--"+kind} ref={host}
    onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false);}}>
    <button type="button" ref={trigger} className={"rc-feedback-select-trigger"+(open?" is-open":"")}
      aria-label={label} aria-haspopup="listbox" aria-expanded={open}
      aria-controls={open?id:undefined}
      onClick={()=>setOpen(value=>!value)}
      onKeyDown={event=>{if(event.key==="ArrowDown"||event.key==="ArrowUp"){event.preventDefault();setOpen(true);}}}>
      {icon}<span>{selected?.label||options[0]?.label||"Select"}</span>
      <ChevronDown size={14} className="rc-feedback-select-chevron" aria-hidden="true"/>
    </button>
    {open&&<div id={id} role="listbox" aria-label={label} className="rc-feedback-select-menu"
      onKeyDown={optionKeys}>
      <div className="rc-feedback-select-heading" role="presentation">{menuHeading}</div>
      {options.map((option,index)=><Fragment key={option.value}>
        {kind==="story"&&option.group&&
          (index===0||options[index-1].group!==option.group)&&
          grouped.some(item=>item.group!==option.group)&&
          <div className="rc-feedback-select-group" role="presentation">
            {option.group} · {grouped.filter(item=>item.group===option.group).length} stories
          </div>}
        <button type="button" role="option" aria-selected={option.value===value}
          className={"rc-feedback-select-option"+(option.value===value?" is-selected":"")}
          onClick={()=>{
            setOpen(false);
            if(option.value!==value)onChange(option.value);
            trigger.current?.focus();
          }}>
          {kind==="story"&&
            <span className="rc-feedback-option-art" aria-hidden="true"
              style={option.image?{backgroundImage:"url('"+option.image+"')",backgroundPosition:option.position}:undefined}>
              {!option.image&&<BookOpen size={16}/>}
            </span>}
          <span className="rc-feedback-option-copy">
            <strong>{option.label}</strong>
            {option.detail&&<small>{option.detail}</small>}
          </span>
          {option.value===value&&<Check size={15} aria-hidden="true"/>}
        </button>
      </Fragment>)}
    </div>}
  </div>;
}

export default function ReaderFeedback({stories}:{stories:FeedbackStory[]}){
const [tab,setTab]=useState<"ratings"|"comments">("ratings");
const [format,setFormat]=useState<"all"|Format>("all");
const [story,setStory]=useState("all");
const [rating,setRating]=useState("all");
const [query,setQuery]=useState("");
const [sort,setSort]=useState("newest");
const [page,setPage]=useState(1);
const [reviewed,setReviewed]=useState<number[]>([]);
const average=reviews.reduce((total,r)=>total+r.score,0)/reviews.length;
const storyOptions=useMemo(()=>{
  const entries=tab==="ratings"?reviews:comments;
  return Array.from(new Set(entries.filter(item=>format==="all"||item.format===format).map(item=>item.story)))
    .map((name):FeedbackOption=>{
      const source=stories.find(item=>item.title===name);
      const entry=entries.find(item=>item.story===name);
      return {
        value:name,label:name,
        group:entry?.format,
        detail:source?source.chapters+" published chapters":"Story reviews",
        image:source?.image,position:source?.position
      };
    }).sort((a,b)=>
      (a.group==="Manga"?0:1)-(b.group==="Manga"?0:1)||a.label.localeCompare(b.label));
},[tab,format,stories]);
const filtered=useMemo(()=>{
 const entries=tab==="ratings"?reviews:comments;
 const word=query.trim().toLowerCase();
 return entries.filter(item=>
 (format==="all"||item.format===format)&&
 (story==="all"||item.story===story)&&
 (tab==="comments"||rating==="all"||("score" in item&&item.score===Number(rating)))&&
 (!word||[item.user,item.story,item.comment,"chapter" in item?item.chapter:""].join(" ").toLowerCase().includes(word))
 ).sort((a,b)=>{
 if(tab==="ratings"&&(sort==="highest"||sort==="lowest")){
 const ar="score" in a?a.score:0,br="score" in b?b.score:0;
 return sort==="highest"?br-ar:ar-br;
 }
 return sort==="oldest"?Date.parse(a.date)-Date.parse(b.date):Date.parse(b.date)-Date.parse(a.date);
 });
},[tab,format,story,rating,query,sort]);
const pageCount=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));
const currentPage=Math.min(page,pageCount);
const visible=filtered.slice((currentPage-1)*PAGE_SIZE,currentPage*PAGE_SIZE);
function switchTab(value:"ratings"|"comments"){setTab(value);setStory("all");setRating("all");setSort("newest");setPage(1);}
function switchFormat(value:"all"|Format){setFormat(value);setStory("all");setPage(1);}
return <section className="rc-reader-feedback" aria-label="Reader ratings and chapter comments">
<div className="rc-feedback-overview">
<div className="rc-feedback-metric"><span className="rc-feedback-metric-icon"><Star size={20}/></span>
<div><small>Average Rating</small><strong>{average.toFixed(1)} <Star size={20} fill="currentColor" aria-hidden="true"/></strong><span>Out of 5 stars</span></div></div>
<div className="rc-feedback-metric"><span className="rc-feedback-metric-icon"><UsersRound size={20}/></span>
<div><small>Total Reviews</small><strong>{reviews.length}</strong><span>Across your stories</span></div></div></div>
<div className="rc-feedback-heading-row"><div><span className="rp-eyebrow">READER ACTIVITY</span><h2>Reviews &amp; Ratings</h2>
<p>See what readers think about your manga and light novels.</p></div>
<div className="rc-feedback-tabs" role="tablist" aria-label="Feedback category">
<button type="button" role="tab" aria-selected={tab==="ratings"} className={tab==="ratings"?"is-active":""} onClick={()=>switchTab("ratings")}><Star size={15}/> Story Ratings</button>
<button type="button" role="tab" aria-selected={tab==="comments"} className={tab==="comments"?"is-active":""} onClick={()=>switchTab("comments")}><MessageSquareText size={15}/> Chapter Comments</button>
</div></div>
<div className="rc-feedback-toolbar">
<div className="rc-feedback-format" role="group" aria-label="Filter by story format">
{([["all","All Reviews"],["Manga","Manga"],["Light Novel","Light Novel"]] as const).map(([value,label])=>
<button key={value} type="button" className={format===value?"is-active":""} aria-pressed={format===value} onClick={()=>switchFormat(value)}>{label}</button>)}
</div>
<label className="rc-feedback-search"><Search size={16}/><input type="search" value={query} placeholder="Search reviews, stories, or readers..."
aria-label="Search reader feedback" onChange={event=>{setQuery(event.target.value);setPage(1);}}/></label>
<div className="rc-feedback-selects">
<FeedbackSelect label="Filter reviews by story" kind="story" value={story}
  icon={<BookOpen size={15} aria-hidden="true"/>}
  options={[{value:"all",label:"All Stories",detail:"Reviews across all titles"},...storyOptions]}
  onChange={value=>{setStory(value);setPage(1);}}/>
{tab==="ratings"&&<FeedbackSelect label="Filter by star rating" kind="rating" value={rating}
  icon={<Star size={15} aria-hidden="true"/>}
  options={[{value:"all",label:"All Ratings",detail:"Show every star rating"},
    ...[5,4,3,2,1].map(n=>({value:String(n),label:n+" Stars",detail:"Show "+n+"-star reviews"}))]}
  onChange={value=>{setRating(value);setPage(1);}}/>}
<FeedbackSelect label="Sort feedback" kind="sort" value={sort}
  icon={<Filter size={15} aria-hidden="true"/>}
  options={[{value:"newest",label:"Newest First",detail:"Most recent feedback"},
    {value:"oldest",label:"Oldest First",detail:"Earliest feedback"},
    ...(tab==="ratings"?[
      {value:"highest",label:"Highest Rated",detail:"Five-star reviews first"},
      {value:"lowest",label:"Lowest Rated",detail:"Lowest ratings first"}]:[])]}
  onChange={value=>{setSort(value);setPage(1);}}/>
</div></div>
<div className="rc-feedback-results-heading"><strong>{tab==="ratings"?"Story Reviews":"Chapter Discussions"}</strong>
<span>{filtered.length} {filtered.length===1?"result":"results"}</span></div>
<div className="rc-feedback-cards" role="tabpanel">
{visible.map(item=><article className="rc-feedback-review" key={item.id}>
<div className="rc-feedback-review-top"><div className="rc-feedback-review-user">
<span className="rc-feedback-user-avatar" aria-hidden="true">{item.user.slice(0,2).toUpperCase()}</span>
<div><strong>@{item.user}</strong><small>{item.date}</small></div></div>
<span className="rc-feedback-format-tag">{item.format==="Manga"?<BookOpen size={13}/>:<FileText size={13}/>} {item.format}</span></div>
<div className="rc-feedback-storyline"><strong>{item.story}</strong>{"chapter" in item&&<span>{item.chapter}</span>}</div>
{"score" in item&&<Stars score={item.score}/>}<p>{item.comment}</p>
{tab==="comments"&&<div className="rc-feedback-comment-foot"><span><MessageSquareText size={14}/> Chapter comment</span>
<button type="button" className={reviewed.includes(item.id)?"is-reviewed":""} onClick={()=>
setReviewed(prev=>prev.includes(item.id)?prev.filter(id=>id!==item.id):[...prev,item.id])}>
<Check size={14}/>{reviewed.includes(item.id)?"Reviewed":"Mark Reviewed"}</button></div>}
</article>)}
{!visible.length&&<div className="rc-feedback-empty"><Search size={25}/><strong>No matching feedback</strong>
<p>Try another story, format, rating, or search term.</p>
<button type="button" onClick={()=>{setFormat("all");setStory("all");setRating("all");setQuery("");setSort("newest");setPage(1);}}>Clear filters</button></div>}
</div>
<div className="rc-feedback-pagination"><span>Showing {filtered.length?(currentPage-1)*PAGE_SIZE+1:0}–{Math.min(currentPage*PAGE_SIZE,filtered.length)} of {filtered.length}</span>
<nav aria-label="Feedback pagination"><button type="button" aria-label="Previous page" disabled={currentPage===1} onClick={()=>setPage(currentPage-1)}><ChevronLeft size={16}/></button>
{Array.from({length:pageCount},(_,i)=>i+1).map(n=><button type="button" key={n} aria-label={"Go to page "+n} aria-current={n===currentPage?"page":undefined} className={n===currentPage?"is-current":""} onClick={()=>setPage(n)}>{n}</button>)}
<button type="button" aria-label="Next page" disabled={currentPage===pageCount} onClick={()=>setPage(currentPage+1)}><ChevronRight size={16}/></button></nav></div>
</section>;
}
