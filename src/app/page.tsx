"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, BookOpenText, Bookmark, ChevronDown, ChevronLeft, ChevronRight, House, Compass, Drama, Flame, Heart, Layers, Menu, Moon, Search, Star, Sun, Sword, WandSparkles, Zap, Coffee, Smile, Telescope, Ghost, Users, PlayCircle } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { SakugaAction } from "@/components/sakuga-action";
import { SakugaSearch, SakugaFormatTabs, SakugaRatingDemo, type FormatFilter } from "@/components/sakuga-experiences";
import "./home-experience.css";
import "./qa-readability.css";
import "./qa-clean-art-and-sakuga.css";
import "./qa-header-carousel.css";
import "./qa-sakuga-hero-nav.css";
import "./qa-interaction-coverage.css";

type Book = { title: string; jp: string; tags: string[]; type: "Manga" | "Light Novel"; rating: string; change: string; art: string; chapter: string; progress: number };
const books: Book[] = [
  {title:"Nightbound Contract",jp:"夜奏のレイヴン",tags:["Action","Supernatural"],type:"Manga",rating:"4.9",change:"32%",art:"night",chapter:"Ch. 56 — Oath",progress:88},
  {title:"Echoes of the Last Library",jp:"最後の図書館の残響",tags:["Fantasy","Adventure"],type:"Light Novel",rating:"4.8",change:"28%",art:"echo",chapter:"Vol. 2 Ch. 7 — The Sealed Room",progress:45},
  {title:"After School, Still You",jp:"放課後、また君と",tags:["Romance","School"],type:"Manga",rating:"4.9",change:"21%",art:"school",chapter:"Ch. 24 — The Festival Night",progress:72},
  {title:"Re:World Craftsman",jp:"リ・ワールドの職人",tags:["Isekai","Slice of Life"],type:"Light Novel",rating:"4.7",change:"19%",art:"craft",chapter:"Ch. 41 — The City of Artisans",progress:60},
  {title:"The Daughter of the Crimson Clan",jp:"紅蓮の娘",tags:["Historical","Drama"],type:"Manga",rating:"4.8",change:"16%",art:"crimson",chapter:"Ch. 67 — A Choice in the Rain",progress:65},
  {title:"The Sakura Archive",jp:"桜のアーカイブ",tags:["Romance","Fantasy"],type:"Manga",rating:"4.9",change:"24%",art:"sakura",chapter:"Ch. 42 — The Promise at the Old Library",progress:72},
  {title:"Crimson Vow",jp:"紅の誓い",tags:["Action","Drama"],type:"Manga",rating:"4.8",change:"23%",art:"vow",chapter:"Ch. 18 — What I Left Behind",progress:45},
  {title:"Blue Summer Letters",jp:"青い夏の手紙",tags:["Slice of Life","Romance"],type:"Manga",rating:"4.8",change:"20%",art:"summer",chapter:"Ch. 27 — A Letter for You",progress:88},
  {title:"Moonlit Contract",jp:"月の契約",tags:["Fantasy","Mystery"],type:"Manga",rating:"4.7",change:"18%",art:"moonlit",chapter:"Ch. 67 — Under the Same Moon",progress:36},
  {title:"Rising Striker",jp:"ライジング・ストライカー",tags:["Sports","Action"],type:"Manga",rating:"4.7",change:"16%",art:"striker",chapter:"Ch. 92 — Final Whistle",progress:34},
  {title:"Quiet Snowfall",jp:"静かな降雪",tags:["Drama","Romance"],type:"Manga",rating:"4.6",change:"14%",art:"snow",chapter:"Ch. 12 — First Snow",progress:17},
];
const darkSelection = books.slice(0,5);
const lightSelection = books.slice(5,11);
const genres = [
  {name:"Action",jp:"アクション",Icon:Sword}, {name:"Fantasy",jp:"ファンタジー",Icon:WandSparkles},
  {name:"Romance",jp:"恋愛",Icon:Heart}, {name:"Slice of Life",jp:"日常",Icon:Coffee},
  {name:"Mystery",jp:"ミステリー",Icon:Search}, {name:"Sci-Fi",jp:"SF",Icon:Telescope},
  {name:"Drama",jp:"ドラマ",Icon:Drama}, {name:"Comedy",jp:"コメディ",Icon:Smile},
  {name:"Isekai",jp:"異世界",Icon:Ghost}
];
function SampleCover({ book, small=false }: {book: Book; small?: boolean}) {
  return <span className={`ym-cover ym-cover--${book.art}${small ? " ym-cover--mini" : ""}`} role="img" aria-label={`Illustrated concept art for ${book.title}`}><span className="ym-cover-glimmer" /></span>;
}
function MockTitleCard({ book, rank, layout }: {book:Book; rank:number; layout:"dark"|"light"}) {
  return <Link href="/login" className={`ym-title-card ym-title-card--${layout}`} aria-label={`Preview ${book.title}; log in to explore upcoming reader features`}>
    <span className="ym-rank">{rank}</span>
    <SampleCover book={book} />
    <span className="ym-title-info">
      <strong>{book.title}</strong><small className="ym-title-jp" lang="ja">{book.jp}</small>
      <span className="ym-title-tags">{book.tags.map(t=><em key={t}>{t}</em>)}</span>
      <span className="ym-score"><Star size={12} fill="currentColor"/> {book.rating}<span className="ym-rise">↑ {book.change}</span></span>
    </span>
  </Link>;
}
function SectionHeading({ icon:Icon, title, jp, extra, href }: {icon:typeof BookOpen; title:string; jp:string; extra?:string; href?:string}) {
  return <div className="ym-section-heading">
    <span className="ym-section-symbol"><Icon size={23} strokeWidth={1.8}/></span>
    <div><h2>{title} <span lang="ja">{jp}</span></h2>{extra&&<p>{extra}</p>}</div>
    {href&&<a href={href} className="ym-section-more">View All <ArrowRight size={15}/></a>}
  </div>;
}
export default function Home() {
  const {theme,setTheme} = useTheme();
  const [search,setSearch] = useState("");
  const [genre,setGenre] = useState("All");
  const [format,setFormat] = useState<FormatFilter>("all");
  const [featuredIndex,setFeaturedIndex] = useState(0);
  const [menu,setMenu] = useState(false);
  const dark = theme === "dark";
  const selection = dark ? darkSelection : lightSelection;
  const filtered = useMemo(()=> selection.filter(b=>(genre==="All"||b.tags.some(t=>t.toLowerCase()===genre.toLowerCase()))&&(format==="all" || (format==="manga" ? b.type === "Manga" : b.type === "Light Novel"))&&(b.title.toLowerCase().includes(search.toLowerCase())||b.tags.some(t=>t.toLowerCase().includes(search.toLowerCase())))),[selection,genre,search,format]);
  const featured = dark ? [
    {title:"The Violet Blade Chronicle", jp:"紫乃刃の年代記", summary:"A wandering swordswoman and a world on the brink of collapse. A grand fantasy of blades, bonds, and the price of salvation."},
    {title:"The Moonlit Alchemist",jp:"月下の錬金術師",summary:"Alchemy, secrets, and the wonders beneath a moonlit sky."}
  ] : [
    {title:"The Sakura Archive",jp:"桜のアーカイブ",summary:"A quiet girl, a forgotten library, and a book that can rewrite time. A romantic fantasy about memory, loss, and second chances."},
    {title:"Blue Summer Letters",jp:"青い夏の手紙",summary:"An unexpected letter reopens a summer of treasured memories."}
  ];
  const featuredBook = featured[featuredIndex % featured.length];
  return (
    <div className="ym-home">
      <header className="ym-nav">
        <Link href="/" className="ym-brand" aria-label="YOMIKURA homepage"><span className="ym-brand-icon"><BookOpenText size={30}/></span><span><b>YOMIKURA <i lang="ja">読み蔵</i></b><small>Manga & Light Novel Platform</small></span></Link>
        <nav className={menu ? "ym-navlinks is-open" : "ym-navlinks"} aria-label="Main navigation">
          <a className="ym-nav-selected" href="#top"><House size={17}/> <span>Home</span></a>
          <a href="#trending"><Compass size={17}/> <span>Explore</span></a>
          <Link href="/login"><BookOpen size={17}/> <span>Library</span></Link>
          <a href="#updates"><Zap size={17}/> <span>Latest</span></a>
          <a href="#genres"><Layers size={17}/> <span>Genres</span><ChevronDown size={14}/></a>
        </nav>
        <label className="ym-search"><Search size={18}/><SakugaSearch value={search} onChange={setSearch}/><kbd>/</kbd></label>
        <button type="button" className="ym-theme" onClick={()=>setTheme(dark?"light":"dark")} aria-label={dark?"Switch to Washi Light":"Switch to Sumi Dark"} title={dark?"Switch to Washi Light":"Switch to Sumi Dark"}>{dark?<Moon size={18}/>:<Sun size={18}/>}<span>{dark?"Sumi Dark":"Washi Light"}</span></button>
        <Link className="ym-user" href="/login" title="Log in to Yomikura" aria-label="Log in"><span>読</span></Link>
        <button className="ym-mobile-menu" onClick={()=>setMenu(!menu)} aria-label="Toggle navigation" aria-expanded={menu}><Menu size={24}/></button>
      </header>
      <main id="top">
        <section className="ym-hero" aria-label="Featured reading concept" aria-roledescription="carousel">
          <div className="ym-hero-scenery" aria-hidden="true"><span className="ym-hero-moon"/><span className="ym-hero-art"/><span className="ym-hero-petals"/><span className="ym-hero-kanji">物語を開こう</span></div>
          <div className="ym-hero-copy" aria-live="polite" aria-atomic="true">
            <span className="ym-featured-label">FEATURED <span lang="ja">— 注目作品</span></span>
            <h1>{featuredBook.title}</h1>
            <p className="ym-hero-jp" lang="ja">{featuredBook.jp}</p>
            {dark&&<p className="ym-hero-meta"><BookOpen size={15}/> Manga <span>Fantasy / Action / Drama</span></p>}
            <p className="ym-hero-description">{featuredBook.summary}</p>
            <div className="ym-hero-actions"><SakugaAction type="button" onClick={()=>document.getElementById("trending")?.scrollIntoView({behavior:"smooth"})}><BookOpen size={18}/> {dark?"Start Reading":"Read Now"} <ArrowRight size={17}/></SakugaAction><Link href="/login" className="ym-btn ym-btn-secondary"><Bookmark size={17}/> {dark?"Browse Collection":"Add to Library"}</Link></div>
          </div>
          <div className="ym-hero-edge-nav" role="group" aria-label="Featured story navigation">
            <div className="ym-hero-arrow ym-hero-arrow--prev">
              <SakugaAction type="button" variant="secondary" onClick={()=>setFeaturedIndex(i=>(i+featured.length-1)%featured.length)}>
                <ChevronLeft size={22} aria-hidden="true"/>
                <span className="ym-visually-hidden">Previous featured story</span>
              </SakugaAction>
            </div>
            <div className="ym-hero-arrow ym-hero-arrow--next">
              <SakugaAction type="button" variant="secondary" onClick={()=>setFeaturedIndex(i=>(i+1)%featured.length)}>
                <ChevronRight size={22} aria-hidden="true"/>
                <span className="ym-visually-hidden">Next featured story</span>
              </SakugaAction>
            </div>
          </div>
          <div className="ym-hero-indicators" role="group" aria-label="Choose featured story">
            {featured.map((story,i)=><button
              key={story.title} type="button"
              className={i===featuredIndex?"is-current":""}
              onClick={()=>setFeaturedIndex(i)}
              aria-label={`Show featured story ${i+1}: ${story.title}`}
              aria-current={i===featuredIndex?"true":undefined}
            ><span className="ym-hero-indicator-dot" aria-hidden="true"/></button>)}
          </div>
        </section>
        <section className="ym-categories" id="genres">
          <div className="ym-cat-intro"><h2>{dark?"Explore by Category":"Categories"}</h2><p>{dark?"作品カテゴリから探す":"Browse manga by what you love."}</p></div>
          <div className="ym-cat-row">
            <button className={genre==="All"?"ym-category is-active":"ym-category"} onClick={()=>{setGenre("All");document.getElementById("trending")?.scrollIntoView({behavior:"smooth"})}} aria-pressed={genre==="All"}><Layers size={22}/><span>All Genres</span><small lang="ja">すべて</small></button>
            {genres.map(({name,jp,Icon})=><button key={name} className={genre===name?"ym-category is-active":"ym-category"} onClick={()=>{setGenre(genre===name?"All":name);document.getElementById("trending")?.scrollIntoView({behavior:"smooth"})}} aria-pressed={genre===name}><Icon size={22}/><span>{name}</span><small lang="ja">{jp}</small></button>)}
          </div>
        </section>
        <section className="ym-trending" id="trending">
          <SectionHeading title={dark?"Trending Manga":"Trending Titles"} jp={dark?"トレンド作品":""} icon={Flame} extra={dark?undefined:"The most popular manga right now on YOMIKURA."} href="#trending" />
          <SakugaFormatTabs value={format} onChange={setFormat}/>
          {search||genre!=="All"||format!=="all"?<div className="ym-filter-summary">Showing demo results {genre!=="All"?`for ${genre}`:""}{search?` matching “${search}”`:""}{format!=="all"?` · ${format==="manga"?"Manga":"Light novels"}`:""} <button onClick={()=>{setSearch("");setGenre("All");setFormat("all")}}>Clear filters</button></div>:null}
          {filtered.length>0?<div className="ym-title-grid">{filtered.map((book,i)=><MockTitleCard key={book.title} book={book} rank={i+1} layout={dark?"dark":"light"}/>)}</div>:<p className="ym-empty">No sample titles match. Try another category or keyword.</p>}
        </section>
        <div className="ym-dashboard">
          <section className="ym-reading" id="reading"><SectionHeading title="Continue Reading" jp={dark?"続きを読む":""} icon={BookOpen} extra={dark?undefined:"Pick up where you left off."} href="/login"/>
            <div className="ym-reading-list">{(dark?[books[2],books[1],books[0],books[4]]:[books[5],books[6],books[7]]).map(b=><Link key={b.title} href="/login" className="ym-reading-item"><SampleCover book={b} small/><div><b>{b.title}</b><small>{b.chapter}</small><span className="ym-progress"><i style={{width:`${b.progress}%`}}/></span></div><span className="ym-reading-percent">{b.progress}%</span><PlayCircle className="ym-play" size={22}/></Link>)}</div>
            <small className="ym-demo-note">Illustrative reading progress — sign in to save your own history.</small>
          </section>
          <section className="ym-updates" id="updates"><SectionHeading title="Latest Chapters" jp={dark?"最新の更新":""} icon={Zap} extra={dark?undefined:"New chapters from your favorite series."} href="#updates"/>
            <div className="ym-update-list">{[books[3],books[4],books[0],books[1],books[2]].slice(0,dark?5:3).map((b,i)=><Link href="/login" className="ym-update-item" key={b.title}><SampleCover book={b} small/><span><strong>{b.title}</strong><small>{b.chapter}</small></span><em>NEW</em><time>{[12,26,41,60,120][i]} min ago</time></Link>)}</div>
          </section>
          <section className="ym-community"><div className="ym-community-image" aria-hidden="true"/><div className="ym-community-content"><SectionHeading title={dark?"Community & Ratings":"Join the YOMIKURA Community"} jp={dark?"コミュニティ・評価":""} icon={Users}/><p>{dark?"Join the discussion. Rate, review, and follow your favorite creators.":"Rate, review, discuss, and connect with fellow manga fans from around the world."}</p><div className="ym-community-score"><Star fill="currentColor" size={23}/><strong>4.8<span> / 5</span></strong></div><small>Concept-only sample rating</small><SakugaRatingDemo/><Link href="/register" className="ym-btn ym-btn-primary"><Users size={18}/> Join the Community <ArrowRight size={17}/></Link></div></section>
        </div>
      </main>
      <footer className="ym-footer">
        <div className="ym-footer-inner">
          <div className="ym-footer-top">
            <div className="ym-footer-brand">
              <div className="ym-footer-mark"><BookOpenText size={34}/><span lang="ja">読</span></div>
              <div><b>YOMIKURA <span lang="ja">読み蔵</span></b><p>Where stories find their readers.</p><small>Discover manga and light novels in a calm, artful reading space.</small></div>
            </div>
            <nav className="ym-footer-columns" aria-label="Footer navigation">
              <div className="ym-footer-col"><h3>Explore <span lang="ja">探す</span></h3><a href="#trending">Trending Titles</a><a href="#genres">Genres & Categories</a><a href="#updates">Latest Chapters</a></div>
              <div className="ym-footer-col"><h3>Readers <span lang="ja">読む</span></h3><Link href="/login">My Library</Link><Link href="/login">Continue Reading</Link><Link href="/register">Create Account</Link></div>
              <div className="ym-footer-col"><h3>Creators <span lang="ja">作る</span></h3><Link href="/author/apply">Become an Author</Link><Link href="/register">Join the Community</Link><a href="#top">Back to Top</a></div>
            </nav>
          </div>
          <div className="ym-footer-bottom"><small>© 2026 YOMIKURA 読み蔵. Original YOMIKURA interface.</small><span>UI preview · Fictional showcase titles · Only authorized content will be published.</span></div>
        </div>
      </footer>
    </div>
  );
}
