"use client";

import {useEffect,useMemo,useState,type Dispatch,type SetStateAction} from "react";
import {ArrowRight,BookOpen,ChevronLeft,ChevronRight,Check,Edit3,Layers3,Search,Star,X} from "lucide-react";
import {books,type Book} from "@/lib/catalog-preview";
import "./admin-series.css";

type SeriesType="All"|"Manga"|"Light Novel";
type Props={
  active:string;
  setActive:(title:string)=>void;
  featured:string[];
  setFeatured:Dispatch<SetStateAction<string[]>>;
  openHomepage:()=>void;
  openChapters:(title:string)=>void;
};
const authors=["Rin Amagi","Shiori Minase","Haru Fujimoto","Aoi Tsubaki","Miyu Sakuragi","Kaede Aoi","Riku Minase","Natsuki Hoshino","Sora Minori","Ren Kaito","Hana Shiro"];
const chapters=[56,25,24,41,67,42,18,27,67,92,12];
const preferredOrder=["Re:World Craftsman","The Daughter of the Crimson Clan","Nightbound Contract","Echoes of the Last Library","After School, Still You","The Sakura Archive"];
const perPage=6;

function Cover({book,large=false}:{book:Book;large?:boolean}){
  return <span className={"as-cover rp-cover rp-cover--"+book.art+(large?" as-cover-large":"")} role="img" aria-label={book.title+" cover"} />;
}

export default function AdminSeries({active,setActive,featured,setFeatured,openHomepage,openChapters}:Props){
  const [kind,setKind]=useState<SeriesType>("All");
  const [query,setQuery]=useState("");
  const [page,setPage]=useState(1);
  const [sort,setSort]=useState<"default"|"name"|"chapters"|"rating">("default");
  const [editing,setEditing]=useState(false);
  const [draft,setDraft]=useState<{title:string;subtitle:string;summary:string}>({title:"",subtitle:"",summary:""});
  const [overrides,setOverrides]=useState<Record<string,{title:string;subtitle:string;summary:string}>>({});

  const ordered=useMemo(()=>[...books].sort((a,b)=>{
    const ax=preferredOrder.indexOf(a.title),bx=preferredOrder.indexOf(b.title);
    if(ax<0&&bx<0)return books.indexOf(a)-books.indexOf(b);
    if(ax<0)return 1;
    if(bx<0)return -1;
    return ax-bx;
  }),[]);
  const filtered=useMemo(()=>{
    const v=ordered.filter(b=>{
      const details=overrides[b.title];
      const words=[b.title,b.jp,authors[books.indexOf(b)]||"",...b.tags,details?.title??"",details?.subtitle??""].join(" ").toLowerCase();
      return (kind==="All"||b.type===kind)&&words.includes(query.toLowerCase().trim());
    });
    if(sort==="name")v.sort((a,b)=>(overrides[a.title]?.title||a.title).localeCompare(overrides[b.title]?.title||b.title));
    else if(sort==="chapters")v.sort((a,b)=>chapters[books.indexOf(b)]-chapters[books.indexOf(a)]);
    else if(sort==="rating")v.sort((a,b)=>parseFloat(b.rating)-parseFloat(a.rating));
    return v;
  },[ordered,kind,query,sort,overrides]);
  const totalPages=Math.max(1,Math.ceil(filtered.length/perPage));
  const effectivePage=Math.min(page,totalPages);
  const visible=filtered.slice((effectivePage-1)*perPage,effectivePage*perPage);
  const chosen=books.find(b=>b.title===active)||books[0];
  const chosenIndex=books.indexOf(chosen);
  const chosenDetails=overrides[chosen.title];
  const chosenTitle=chosenDetails?.title||chosen.title;
  const summary=chosenDetails?.summary||(chosen.title==="Re:World Craftsman"?"After a sudden death, a skilled artisan is reborn in a fantasy world where craftsmanship can change destinies. Armed with modern knowledge and a love for building, he sets out to create a new life—one tool, one atelier, and one city at a time.":chosen.title==="Nightbound Contract"?"A mysterious contract draws an unlikely hero into a world of supernatural secrets and forbidden promises.":chosen.title==="The Sakura Archive"?"Stories and memories unfold beneath the blossoms of an old Japanese library.":"Explore the characters, world, and unfolding story of "+chosen.title+".");
  const isFeatured=featured.includes(chosen.title);

  function choose(book:Book){setActive(book.title);setEditing(false)}
  function startEdit(){setDraft({title:chosenDetails?.title||chosen.title,subtitle:chosenDetails?.subtitle||chosen.jp,summary});setEditing(true);}
  function saveEdit(){
    const title=draft.title.trim(),subtitle=draft.subtitle.trim();
    if(!title)return;
    setOverrides(prev=>({...prev,[chosen.title]:{title,subtitle,summary:draft.summary.trim()}}));
    setEditing(false);
  }
  function setType(type:SeriesType){setKind(type);setPage(1);}
  function doSearch(v:string){setQuery(v);setPage(1);}
  function doSort(v:"default"|"name"|"chapters"|"rating"){setSort(v);setPage(1);}

  useEffect(()=>{setEditing(false)},[active]);

  return <div className="as-root">
    <div className="as-toolbar">
      <div className="as-tabs" role="tablist" aria-label="Series format">
        {(["All","Manga","Light Novel"] as const).map(t=><button type="button" role="tab" key={t} aria-selected={kind===t} className={kind===t?"active":""} onClick={()=>setType(t)}>{t==="All"?"All Titles":t==="Light Novel"?"Light Novels":t}<span>{t==="All"?books.length:books.filter(b=>b.type===t).length}</span></button>)}
      </div>
      <div className="as-toolbar-right">
        <label className="as-search"><Search size={18}/><input aria-label="Search titles or Japanese titles" placeholder="Search titles or Japanese titles..." value={query} onChange={e=>doSearch(e.target.value)}/></label>
      </div>
    </div>
    <section className="as-table-panel" aria-label="Titles and series catalog">
      <div className="as-table-scroll"><table className="as-table">
        <thead><tr><th>#</th><th>Cover</th><th>Title</th><th>Format</th><th>Genres</th><th>Author</th><th><button type="button" onClick={()=>doSort(sort==="chapters"?"default":"chapters")}>Chapters <span aria-hidden="true">↕</span></button></th><th>Status</th><th><button type="button" onClick={()=>doSort(sort==="rating"?"default":"rating")}>Rating <span aria-hidden="true">↕</span></button></th><th>Action</th></tr></thead>
        <tbody>
        {visible.map((b,i)=>{
          const data=overrides[b.title];
          const selected=active===b.title;
          return <tr key={b.title} className={selected?"as-selected":""}>
            <td className="as-index">{(effectivePage-1)*perPage+i+1}</td>
            <td><Cover book={b}/></td>
            <td><button type="button" className="as-series-name" onClick={()=>choose(b)}><strong>{data?.title||b.title}</strong><small lang="ja">{data?.subtitle||b.jp}</small></button></td>
            <td><span className="as-format"><BookOpen size={13}/>{b.type}</span></td>
            <td><div className="as-tags">{b.tags.slice(0,3).map(t=><span key={t}>{t}</span>)}</div></td>
            <td className="as-author">{authors[books.indexOf(b)]}</td>
            <td className="as-number">{chapters[books.indexOf(b)]}</td>
            <td><span className="as-status"><i/> Ongoing</span></td>
            <td className="as-rating"><Star size={16} fill="currentColor"/>{b.rating}</td>
            <td><button type="button" className="as-inspect-btn" onClick={()=>choose(b)}><Search size={15}/> Inspect</button></td>
          </tr>
        })}
        </tbody>
      </table></div>
      {!filtered.length&&<div className="as-empty">No series match the selected filters.</div>}
      <div className="as-table-footer">
        <div><span>{filtered.length?((effectivePage-1)*perPage+1)+"–"+Math.min(effectivePage*perPage,filtered.length):"0"} of {filtered.length} titles</span>
         <span className="as-sort-label">Sort <select value={sort} onChange={e=>doSort(e.target.value as typeof sort)} aria-label="Sort series"><option value="default">Catalog order</option><option value="name">Title A–Z</option><option value="chapters">Most Chapters</option><option value="rating">Highest Rated</option></select></span>
        </div>
        <nav className="as-pagination" aria-label="Series pages"><button type="button" aria-label="Previous page" disabled={effectivePage===1} onClick={()=>setPage(effectivePage-1)}><ChevronLeft size={16}/></button>
          {Array.from({length:totalPages},(_,i)=><button type="button" key={i} aria-current={effectivePage===i+1?"page":undefined} className={effectivePage===i+1?"active":""} onClick={()=>setPage(i+1)}>{i+1}</button>)}
          <button type="button" aria-label="Next page" disabled={effectivePage===totalPages} onClick={()=>setPage(effectivePage+1)}><ChevronRight size={16}/></button>
        </nav>
      </div>
    </section>

    <section className="as-inspector" aria-label="Selected series details">
      <header className="as-inspector-head"><h2><Layers3 size={22}/> Series Inspector</h2><span>Selected: <strong>{chosenTitle}</strong></span></header>
      <div className="as-inspector-grid">
        <Cover book={chosen} large/>
        <div className="as-inspector-copy">
          {editing?<div className="as-editor">
            <label>Series title<input value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>
            <label>Japanese title<input value={draft.subtitle} onChange={e=>setDraft({...draft,subtitle:e.target.value})}/></label>
            <label>Description<textarea rows={3} value={draft.summary} onChange={e=>setDraft({...draft,summary:e.target.value})}/></label>
          </div>:<>
            <h3>{chosenTitle}</h3>
            <p lang="ja" className="as-japanese">{chosenDetails?.subtitle||chosen.jp}</p>
            <div className="as-inspector-badges"><span className="as-format"><BookOpen size={13}/>{chosen.type}</span>{chosen.tags.map(t=><span key={t}>{t}</span>)}</div>
            <p className="as-summary">{summary}</p>
          </>}
        </div>
        <div className="as-facts">
          <div><span>Publication Status</span><span className="as-status"><i/> Ongoing</span></div>
          <div><span>Total Chapters</span><strong>{chapters[chosenIndex]}</strong></div>
          <div><span>Average Rating</span><strong className="as-rating"><Star size={16} fill="currentColor"/> {chosen.rating}</strong></div>
          <div><span>Featured on Homepage</span><strong>{isFeatured?"Yes":"No"}</strong></div>
        </div>
        <div className="as-inspector-actions">
          {editing?<><button type="button" className="as-action primary" disabled={!draft.title.trim()} onClick={saveEdit}><Check size={17}/> Save Changes</button><button type="button" className="as-action" onClick={()=>setEditing(false)}><X size={17}/> Cancel</button></>:
          <><button type="button" className="as-action primary" onClick={startEdit}><Edit3 size={17}/> Edit Metadata</button>
          <button type="button" className="as-action" onClick={()=>{if(!isFeatured)setFeatured(prev=>[...prev,chosen.title]);openHomepage();}}><Star size={17}/> {isFeatured?"View Featured Story":"Feature on Homepage"}</button>
          <button type="button" className="as-action" onClick={()=>openChapters(chosen.title)}><BookOpen size={17}/> Open Chapters <ArrowRight size={17}/></button></>}
        </div>
      </div>
    </section>
  </div>;
}
