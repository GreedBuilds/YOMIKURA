"use client";

import { useMemo, useState, type Dispatch, type DragEvent, type SetStateAction } from "react";
import {
  ArrowDown, ArrowRight, ArrowUp, BookOpen, ChevronLeft, ChevronRight, Clock3, Eye, Flame,
  GripVertical, Heart, Layers3, Monitor, Plus, Search, Settings2, Smartphone,
  Star, Tablet, TrendingUp, UsersRound, WandSparkles, X
} from "lucide-react";
import { books, type Book } from "@/lib/catalog-preview";
import "./homepage-manager.css";

type HomeSection = "featured" | "categories" | "trending" | "community";
type GenreItem = { name: string; jp: string; visible: boolean };
type ReaderReview = {
  id: number; user: string; title: string; body: string; rating: number;
  date: string; status: string
};
type Props = {
  featured: string[];
  setFeatured: Dispatch<SetStateAction<string[]>>;
  categories: GenreItem[];
  setCategories: Dispatch<SetStateAction<GenreItem[]>>;
  excluded: string[];
  setExcluded: Dispatch<SetStateAction<string[]>>;
  communityVisible: boolean;
  setCommunityVisible: Dispatch<SetStateAction<boolean>>;
  reviews: ReaderReview[];
  onRecord: (message: string) => void;
  onNavigate: (destination: "reviews" | "schedule") => void;
};
const tabs: { id: HomeSection; label: string; Icon: typeof Star }[] = [
  { id: "featured", label: "Featured Stories", Icon: Star },
  { id: "categories", label: "Categories", Icon: Layers3 },
  { id: "trending", label: "Trending", Icon: Flame },
  { id: "community", label: "Community & Ratings", Icon: UsersRound }
];
const artwork: Record<string,string> = {
  "The Sakura Archive": "/art/yomikura-hero-light.webp",
  "Nightbound Contract": "/art/yomikura-hero-dark.webp",
  "Re:World Craftsman": "/art/home-hero-light.webp",
  "The Daughter of the Crimson Clan": "/art/home-hero-dark.webp",
  "Echoes of the Last Library": "/art/yomikura-approved-discovery-scene.webp"
};
const ratingBars = [78, 14, 5, 2, 1];

function MiniCover({ book }: { book: Book }) {
  return <span className={"rp-cover rp-cover--" + book.art} role="img" aria-label={"Cover: " + book.title} />;
}
function Toggle({checked, onChange, label}: {checked:boolean;onChange:(value:boolean)=>void;label:string}) {
  return <button type="button" className={"hm-switch " + (checked?"is-on":"")} role="switch" aria-checked={checked} aria-label={label} onClick={()=>onChange(!checked)}><span /></button>;
}
function Header({icon:Icon,title,action,description}:{
  icon:typeof Star;title:string;action?:React.ReactNode;description?:string
}) {
  return <div className="hm-card-heading"><div className="hm-heading-title"><Icon size={21}/><div><h2>{title}</h2>{description&&<p>{description}</p>}</div></div>{action}</div>;
}
function SelectField({label,value,onChange,options}:{
  label:string;value:string;onChange:(next:string)=>void;options:{value:string;label:string}[]
}) {
  return <label className="hm-select-field"><span>{label}</span><select value={value} onChange={event=>onChange(event.target.value)}>{options.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}</select></label>;
}
export default function HomepageManager({
  featured,setFeatured,categories,setCategories,excluded,setExcluded,communityVisible,
  setCommunityVisible,reviews,onRecord,onNavigate
}:Props) {
  const [section,setSection]=useState<HomeSection>("featured");
  const [activeTitle,setActiveTitle]=useState(featured[0] ?? books[0].title);
  const [dragged,setDragged]=useState<string|null>(null);
  const [device,setDevice]=useState<"desktop"|"tablet"|"mobile">("desktop");
  const [newCategory,setNewCategory]=useState("");
  const [trendingPeriod,setTrendingPeriod]=useState<"7 days"|"30 days">("7 days");
  const [trendingFrequency,setTrendingFrequency]=useState("6 hours");
  const [rankingMethod,setRankingMethod]=useState("activity");
  const [trendingLimit,setTrendingLimit]=useState("10");
  const [autoTrending,setAutoTrending]=useState(true);
  const [showComments,setShowComments]=useState(true);
  const [showTopRated,setShowTopRated]=useState(true);
  const [showHighlights,setShowHighlights]=useState(true);
  const [categoryQuery,setCategoryQuery]=useState("");
  const [trendQuery,setTrendQuery]=useState("");
  const active=books.find(book=>book.title===activeTitle) ?? books.find(book=>book.title===featured[0]) ?? books[0];
  const currentPosition=featured.indexOf(active.title);
  const includedCategories=categories.filter(category=>category.visible);
  const fullRanking=useMemo(()=>
    [...books].filter(book=>!excluded.includes(book.title))
      .sort((a,b)=>parseFloat(b.change)-parseFloat(a.change))
  ,[excluded]);
  const ranked=fullRanking.filter(book=>(book.title+" "+book.tags.join(" ")).toLowerCase().includes(trendQuery.toLowerCase())).slice(0,Number(trendingLimit));
  const publicReviews=reviews.filter(review=>review.status==="Published");

  function selectTab(next:HomeSection){setSection(next);}
  function reorder(from:number,to:number) {
    if(from===to||from<0||to<0||from>=featured.length||to>=featured.length)return;
    setFeatured(previous=>{
      const result=[...previous];
      const moved=result.splice(from,1)[0];
      result.splice(to,0,moved);
      return result;
    });
    onRecord("Featured story order updated");
  }
  function onDragStart(event:DragEvent<HTMLDivElement>,title:string) {
    setDragged(title);
    event.dataTransfer.effectAllowed="move";
    event.dataTransfer.setData("text/plain",title);
  }
  function onDrop(event:DragEvent<HTMLDivElement>,target:string) {
    event.preventDefault();
    const source=dragged ?? event.dataTransfer.getData("text/plain");
    if(featured.includes(source))reorder(featured.indexOf(source),featured.indexOf(target));
    setDragged(null);
  }
  function nextSlide(direction:number) {
    if(!featured.length)return;
    const current=Math.max(0,featured.indexOf(activeTitle));
    setActiveTitle(featured[(current+direction+featured.length)%featured.length]);
  }
  function addFeatured(title:string) {
    if(!title||featured.includes(title))return;
    setFeatured(previous=>[...previous,title]);
    setActiveTitle(title);
    onRecord("Featured collection updated");
  }
  function removeFeatured() {
    if(featured.length<=1)return;
    const remaining=featured.filter(title=>title!==active.title);
    setFeatured(remaining);
    setActiveTitle(remaining[0]??books[0].title);
    onRecord("Featured collection updated");
  }
  function toggleCategory(name:string) {
    setCategories(previous=>previous.map(category=>category.name===name?{...category,visible:!category.visible}:category));
    onRecord(name+" category visibility updated");
  }
  function addCategory() {
    const name=newCategory.trim();
    if(!name||categories.some(category=>category.name.toLowerCase()===name.toLowerCase()))return;
    setCategories(previous=>[...previous,{name,jp:"",visible:true}]);
    setNewCategory("");
    onRecord(name+" added to categories");
  }
  function excludeTitle(title:string) {
    if(!title||excluded.includes(title))return;
    setExcluded(previous=>[...previous,title]);
    onRecord("Trending exclusion updated");
  }

  return <div className="hm-root">
    <div className="hm-tabs" role="tablist" aria-label="Homepage management">
      {tabs.map(({id,label,Icon})=><button type="button" role="tab" aria-selected={section===id} className={section===id?"is-active":""} key={id} onClick={()=>selectTab(id)}><Icon size={19}/><span>{label}</span></button>)}
    </div>

    {section==="featured"&&<>
      <div className="hm-main-layout">
        <section className="hm-panel">
          <Header icon={Star} title={"Featured Stories ("+featured.length+")"} action={<span className="hm-heading-hint"><GripVertical size={14}/> Drag to reorder or use the controls</span>}/>
          <div className="hm-feature-list">
            {featured.map((title,index)=>{
              const book=books.find(item=>item.title===title)??books[0];
              return <div key={title} draggable onDragStart={event=>onDragStart(event,title)}
                onDragOver={event=>event.preventDefault()} onDrop={event=>onDrop(event,title)}
                onDragEnd={()=>setDragged(null)}
                className={"hm-feature-row "+(activeTitle===title?"is-active ":"")+(dragged===title?"is-dragging":"")}>
                <GripVertical size={17} className="hm-grip" aria-hidden="true"/>
                <span className="hm-feature-num">{index+1}</span>
                <button type="button" className="hm-feature-select" onClick={()=>setActiveTitle(title)} aria-pressed={activeTitle===title}>
                  <MiniCover book={book}/>
                  <span className="hm-feature-copy"><strong>{book.title}</strong><small>{book.type} · {book.tags.slice(0,2).join(" / ")}</small></span>
                </button>
                <span className="hm-order-actions">
                  <button type="button" title="Move up" aria-label={"Move "+title+" up"} disabled={index===0} onClick={()=>reorder(index,index-1)}><ArrowUp size={16}/></button>
                  <button type="button" title="Move down" aria-label={"Move "+title+" down"} disabled={index===featured.length-1} onClick={()=>reorder(index,index+1)}><ArrowDown size={16}/></button>
                </span>
              </div>;
            })}
          </div>
          <label className="hm-add-feature"><Plus size={18}/><span>Add another title to featured</span><select value="" aria-label="Add a title to featured" onChange={event=>addFeatured(event.target.value)}><option value="">Select story</option>{books.filter(book=>!featured.includes(book.title)).map(book=><option key={book.title} value={book.title}>{book.title}</option>)}</select></label>
        </section>

        <section className="hm-panel hm-preview-panel">
          <Header icon={Eye} title="Homepage Preview" action={<div className="hm-device-tabs" role="group" aria-label="Preview size">
            <button type="button" className={device==="desktop"?"is-active":""} onClick={()=>setDevice("desktop")} title="Desktop" aria-label="Desktop preview" aria-pressed={device==="desktop"}><Monitor size={17}/></button>
            <button type="button" className={device==="tablet"?"is-active":""} onClick={()=>setDevice("tablet")} title="Tablet" aria-label="Tablet preview" aria-pressed={device==="tablet"}><Tablet size={17}/></button>
            <button type="button" className={device==="mobile"?"is-active":""} onClick={()=>setDevice("mobile")} title="Mobile" aria-label="Mobile preview" aria-pressed={device==="mobile"}><Smartphone size={17}/></button>
          </div>}/>
          <div className={"hm-preview-stage hm-preview-stage--"+device}>
            <div className="hm-hero" style={{backgroundImage:"linear-gradient(90deg,rgba(21,13,32,.94),rgba(21,13,32,.55) 55%,rgba(21,13,32,.12)),url('"+(artwork[active.title]??"/art/home-hero-dark.webp")+"')"}}>
              <div className="hm-hero-copy"><span className="hm-hero-eyebrow">FEATURED · 注目作品</span><h3>{active.title}</h3><p lang="ja">{active.jp}</p><small>{active.type} · {active.tags.join(" / ")}</small><span className="hm-hero-cta"><BookOpen size={16}/> Start Reading <ArrowRight size={14}/></span></div>
              <button type="button" className="hm-hero-arrow hm-hero-arrow--left" onClick={()=>nextSlide(-1)} aria-label="Previous featured story"><ChevronLeft size={18}/></button>
              <button type="button" className="hm-hero-arrow hm-hero-arrow--right" onClick={()=>nextSlide(1)} aria-label="Next featured story"><ChevronRight size={18}/></button>
              <div className="hm-hero-dots">{featured.map(title=><button type="button" key={title} className={activeTitle===title?"is-active":""} onClick={()=>setActiveTitle(title)} aria-label={"Preview "+title} aria-pressed={activeTitle===title}/>)}</div>
            </div>
          </div>
          <div className="hm-preview-details">
            <span><Layers3 size={17}/><span>Placement <strong>Homepage hero</strong></span></span>
            <span><Clock3 size={17}/><span>Schedule <strong>Ongoing</strong></span></span>
            <span><BookOpen size={17}/><span>Format <strong>{active.type}</strong></span></span>
          </div>
          <div className="hm-preview-action"><span>{currentPosition>=0?"Featured position "+(currentPosition+1):"Featured story"}</span><button type="button" disabled={featured.length<=1} onClick={removeFeatured}>Remove from featured <X size={14}/></button></div>
        </section>
      </div>

      <div className="hm-quick-grid">
        <section className="hm-panel hm-quick">
          <Header icon={Layers3} title="Category Visibility" action={<button type="button" className="hm-link" onClick={()=>selectTab("categories")}>Manage <ArrowRight size={15}/></button>}/>
          <p>Choose which genres appear on the homepage.</p>
          <div className="hm-quick-rows">
            {categories.slice(0,5).map(category=><div className="hm-quick-row" key={category.name}><GripVertical size={14}/><span>{category.name}</span><Toggle checked={category.visible} onChange={()=>toggleCategory(category.name)} label={"Show "+category.name}/></div>)}
          </div>
        </section>
        <section className="hm-panel hm-quick">
          <Header icon={Flame} title="Trending Automation" action={<button type="button" className="hm-link" onClick={()=>selectTab("trending")}>Manage <ArrowRight size={15}/></button>}/>
          <p>Control how trending stories are selected.</p>
          <div className="hm-quick-rows">
            <SelectField label="Selection method" value={rankingMethod} onChange={setRankingMethod} options={[{value:"activity",label:"Reader activity"},{value:"ratings",label:"Ratings"},{value:"follows",label:"New followers"}]}/>
            <SelectField label="Update frequency" value={trendingFrequency} onChange={setTrendingFrequency} options={[{value:"6 hours",label:"Every 6 hours"},{value:"12 hours",label:"Every 12 hours"},{value:"24 hours",label:"Daily"}]}/>
            <SelectField label="Number of titles" value={trendingLimit} onChange={setTrendingLimit} options={[{value:"5",label:"5 titles"},{value:"10",label:"10 titles"},{value:"15",label:"15 titles"}]}/>
            <div className="hm-quick-row"><span>Auto-refresh trending</span><Toggle checked={autoTrending} onChange={setAutoTrending} label="Auto-refresh trending"/></div>
          </div>
        </section>
        <section className="hm-panel hm-quick">
          <Header icon={UsersRound} title="Community Visibility" action={<button type="button" className="hm-link" onClick={()=>selectTab("community")}>Manage <ArrowRight size={15}/></button>}/>
          <p>Choose which community highlights readers see.</p>
          <div className="hm-quick-rows">
            <div className="hm-quick-row"><Heart size={15}/><span>Latest comments</span><Toggle checked={showComments} onChange={setShowComments} label="Show latest comments"/></div>
            <div className="hm-quick-row"><Star size={15}/><span>Top-rated titles</span><Toggle checked={showTopRated} onChange={setShowTopRated} label="Show top-rated titles"/></div>
            <div className="hm-quick-row"><UsersRound size={15}/><span>Community highlights</span><Toggle checked={showHighlights} onChange={setShowHighlights} label="Show community highlights"/></div>
          </div>
        </section>
      </div>
    </>}

    {section==="categories"&&<div className="hm-main-layout">
      <section className="hm-panel">
        <Header icon={Layers3} title="Genres & Categories" action={<span className="hm-count">{includedCategories.length} visible</span>}/>
        <div className="hm-search"><Search size={16}/><input value={categoryQuery} onChange={event=>setCategoryQuery(event.target.value)} placeholder="Find a category" aria-label="Find category"/></div>
        <div className="hm-category-items">{categories.filter(category=>category.name.toLowerCase().includes(categoryQuery.toLowerCase())).map(category=><div className="hm-category-item" key={category.name}><span className="hm-category-icon"><Layers3 size={17}/></span><span className="hm-category-name"><strong>{category.name}</strong><small lang="ja">{category.jp||"ジャンル"}</small></span><Toggle checked={category.visible} onChange={()=>toggleCategory(category.name)} label={"Show "+category.name}/></div>)}</div>
        <form className="hm-add-category" onSubmit={event=>{event.preventDefault();addCategory()}}><input value={newCategory} onChange={event=>setNewCategory(event.target.value)} placeholder="Category name" aria-label="New category name"/><button type="submit" disabled={!newCategory.trim()}><Plus size={16}/> Add category</button></form>
      </section>
      <section className="hm-panel">
        <Header icon={Eye} title="Homepage Category Grid"/>
        <p className="hm-description">Visible categories are shown in the homepage discovery section.</p>
        <div className="hm-category-preview">{includedCategories.map(category=><div key={category.name}><Layers3 size={21}/><strong>{category.name}</strong><small lang="ja">{category.jp}</small></div>)}</div>
        {includedCategories.length===0&&<p className="hm-empty">No categories are currently visible.</p>}
      </section>
    </div>}

    {section==="trending"&&<div className="hm-main-layout">
      <section className="hm-panel">
        <Header icon={Flame} title="Trending Manga & Light Novels" action={<span className="hm-count">{ranked.length} titles</span>}/>
        <div className="hm-trending-toolbar"><div className="hm-small-tabs"><button type="button" className={trendingPeriod==="7 days"?"is-active":""} onClick={()=>setTrendingPeriod("7 days")}>7 days</button><button type="button" className={trendingPeriod==="30 days"?"is-active":""} onClick={()=>setTrendingPeriod("30 days")}>30 days</button></div><div className="hm-search"><Search size={16}/><input value={trendQuery} onChange={event=>setTrendQuery(event.target.value)} placeholder="Search rankings" aria-label="Search rankings"/></div></div>
        <div className="hm-ranking-list">{ranked.map((book,index)=><div key={book.title} className="hm-ranking-row"><span className={"hm-rank hm-rank--"+(index+1)}>{String(index+1).padStart(2,"0")}</span><MiniCover book={book}/><span className="hm-ranking-info"><strong>{book.title}</strong><small>{book.type} · {book.tags.join(" / ")}</small></span><span className="hm-rising"><TrendingUp size={14}/> {book.change}</span></div>)}</div>
      </section>
      <section className="hm-panel">
        <Header icon={Settings2} title="Ranking Controls"/>
        <div className="hm-settings-list">
          <div><span>Ranking period</span><strong>{trendingPeriod}</strong></div><div><span>Selection method</span><strong>{rankingMethod==="activity"?"Reader activity":rankingMethod==="ratings"?"Ratings":"New followers"}</strong></div><div><span>Update frequency</span><strong>{trendingFrequency}</strong></div><div><span>Titles displayed</span><strong>{trendingLimit}</strong></div><div><span>Automatic refresh</span><strong>{autoTrending?"Enabled":"Disabled"}</strong></div>
        </div>
        <label className="hm-exclusion-label">Exclude a title from trending<select value="" onChange={event=>excludeTitle(event.target.value)}><option value="">Select a title</option>{books.filter(book=>!excluded.includes(book.title)).map(book=><option key={book.title} value={book.title}>{book.title}</option>)}</select></label>
        {excluded.map(title=><div className="hm-excluded" key={title}><span>{title}</span><button type="button" onClick={()=>setExcluded(previous=>previous.filter(item=>item!==title))} aria-label={"Remove "+title+" from excluded titles"}><X size={16}/></button></div>)}
      </section>
    </div>}

    {section==="community"&&<div className="hm-main-layout">
      <section className="hm-panel">
        <Header icon={Star} title="Community & Ratings" action={<button type="button" className="hm-link" onClick={()=>onNavigate("reviews")}>View reviews <ArrowRight size={15}/></button>}/>
        <div className="hm-score"><Star size={27} fill="currentColor"/><strong>4.8</strong><span>/ 5.0</span></div>
        <div className="hm-distribution">{ratingBars.map((count,index)=><div key={index}><span>{5-index} ★</span><div><i style={{width:count+"%"}}/></div><span>{count}%</span></div>)}</div>
        <h3 className="hm-subhead">Recent reader feedback</h3>
        {publicReviews.slice(0,3).map(review=><div className="hm-review" key={review.id}><div><strong>{review.user}</strong><span>{"★".repeat(review.rating)}</span></div><small>{review.title}</small><p>{review.body}</p></div>)}
      </section>
      <section className="hm-panel">
        <Header icon={Eye} title="Community Display"/>
        <div className="hm-community-switches">
          <div><span><strong>Community & Ratings section</strong><small>Display ratings on the homepage</small></span><Toggle checked={communityVisible} onChange={setCommunityVisible} label="Show Community & Ratings section"/></div>
          <div><span><strong>Latest comments</strong><small>Show recent reader feedback</small></span><Toggle checked={showComments} onChange={setShowComments} label="Show latest comments"/></div>
          <div><span><strong>Top-rated stories</strong><small>Highlight reader favorites</small></span><Toggle checked={showTopRated} onChange={setShowTopRated} label="Show top-rated stories"/></div>
          <div><span><strong>Community highlights</strong><small>Show reader participation</small></span><Toggle checked={showHighlights} onChange={setShowHighlights} label="Show community highlights"/></div>
        </div>
        <div className="hm-community-note"><WandSparkles size={18}/><span>Ratings reflect reader submissions and cannot be manually changed.</span></div>
      </section>
    </div>}
  </div>;
}
