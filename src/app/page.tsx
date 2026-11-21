"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Bookmark, ChevronLeft, ChevronRight, Flame, Layers, Star, Zap, Users, PlayCircle } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { SakugaAction } from "@/components/sakuga-action";
import { SakugaFormatTabs, SakugaRatingDemo, type FormatFilter } from "@/components/sakuga-experiences";
import { CatalogHeader, CatalogFooter } from "@/components/catalog-navigation";
import { books, genres, darkSelection, lightSelection, type Book } from "@/lib/catalog-preview";
import "./home-experience.css";
import "./qa-readability.css";
import "./qa-clean-art-and-sakuga.css";
import "./qa-header-carousel.css";
import "./qa-sakuga-hero-nav.css";
import "./qa-interaction-coverage.css";
import "./catalog-pages.css";

function SampleCover({ book, small=false }: {book: Book; small?: boolean}) {
  return <span className={`ym-cover ym-cover--${book.art}${small ? " ym-cover--mini" : ""}`} role="img" aria-label={`Illustrated concept art for ${book.title}`}><span className="ym-cover-glimmer" /></span>;
}
function MockTitleCard({ book, rank, layout }: {book:Book; rank:number; layout:"dark"|"light"}) {
  return <Link href="/login" data-sakuga-ink="card" className={`ym-title-card ym-title-card--${layout}`} aria-label={`Preview ${book.title}; log in to explore upcoming reader features`}>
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
  const {theme} = useTheme();
  const router = useRouter();
  const [search,setSearch] = useState("");
  const [genre,setGenre] = useState("All");
  const [format,setFormat] = useState<FormatFilter>("all");
  const [featuredIndex,setFeaturedIndex] = useState(0);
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
      <CatalogHeader search={search} onSearchChange={setSearch}/>
      <main id="top">
        <section className="ym-hero" aria-label="Featured reading concept" aria-roledescription="carousel">
          <div className="ym-hero-scenery" aria-hidden="true"><span className="ym-hero-moon"/><span className="ym-hero-art"/><span className="ym-hero-petals"/><span className="ym-hero-kanji">物語を開こう</span></div>
          <div className="ym-hero-copy" aria-live="polite" aria-atomic="true">
            <span className="ym-featured-label">FEATURED <span lang="ja">— 注目作品</span></span>
            <h1>{featuredBook.title}</h1>
            <p className="ym-hero-jp" lang="ja">{featuredBook.jp}</p>
            {dark&&<p className="ym-hero-meta"><BookOpen size={15}/> Manga <span>Fantasy / Action / Drama</span></p>}
            <p className="ym-hero-description">{featuredBook.summary}</p>
            <div className="ym-hero-actions"><SakugaAction type="button" onClick={()=>router.push("/explore")}><BookOpen size={18}/> {dark?"Start Reading":"Read Now"} <ArrowRight size={17}/></SakugaAction><Link href={dark?"/explore":"/library"} className="ym-btn ym-btn-secondary"><Bookmark size={17}/> {dark?"Browse Collection":"Add to Library"}</Link></div>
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
            <button type="button" data-sakuga-ink="panel" className={genre==="All"?"ym-category is-active":"ym-category"} onClick={()=>setGenre("All")} aria-pressed={genre==="All"}><Layers size={22}/><span>All Genres</span><small lang="ja">すべて</small></button>
            {genres.map(({name,jp,Icon})=><button type="button" data-sakuga-ink="panel" key={name} className={genre===name?"ym-category is-active":"ym-category"} onClick={()=>setGenre(genre===name?"All":name)} aria-pressed={genre===name}><Icon size={22}/><span>{name}</span><small lang="ja">{jp}</small></button>)}
          </div>
          {genre!=="All"&&<p className="ym-category-feedback" role="status" aria-live="polite">
            <strong>{genre}</strong> selected — {filtered.length} matching sample {filtered.length===1?"title":"titles"} in Trending below. No automatic scrolling.
            {" "}<Link href="/genres">Browse the full genres page</Link>
          </p>}
        </section>
        <section className="ym-trending" id="trending">
          <SectionHeading title={dark?"Trending Manga":"Trending Titles"} jp={dark?"トレンド作品":""} icon={Flame} extra={dark?undefined:"The most popular manga right now on YOMIKURA."} href="/explore" />
          <SakugaFormatTabs value={format} onChange={setFormat}/>
          {search||genre!=="All"||format!=="all"?<div className="ym-filter-summary">Showing demo results {genre!=="All"?`for ${genre}`:""}{search?` matching “${search}”`:""}{format!=="all"?` · ${format==="manga"?"Manga":"Light novels"}`:""} <button type="button" data-sakuga-ink="compact" onClick={()=>{setSearch("");setGenre("All");setFormat("all")}}>Clear filters</button></div>:null}
          {filtered.length>0?<div className="ym-title-grid">{filtered.map((book,i)=><MockTitleCard key={book.title} book={book} rank={i+1} layout={dark?"dark":"light"}/>)}</div>:<p className="ym-empty">No sample titles match. Try another category or keyword.</p>}
        </section>
        <div className="ym-dashboard">
          <section className="ym-reading" id="reading"><SectionHeading title="Continue Reading" jp={dark?"続きを読む":""} icon={BookOpen} extra={dark?undefined:"Pick up where you left off."} href="/library"/>
            <div className="ym-reading-list">{(dark?[books[2],books[1],books[0],books[4]]:[books[5],books[6],books[7]]).map(b=><Link key={b.title} href="/login" className="ym-reading-item"><SampleCover book={b} small/><div><b>{b.title}</b><small>{b.chapter}</small><span className="ym-progress"><i style={{width:`${b.progress}%`}}/></span></div><span className="ym-reading-percent">{b.progress}%</span><PlayCircle className="ym-play" size={22}/></Link>)}</div>
            <small className="ym-demo-note">Illustrative reading progress — sign in to save your own history.</small>
          </section>
          <section className="ym-updates" id="updates"><SectionHeading title="Latest Chapters" jp={dark?"最新の更新":""} icon={Zap} extra={dark?undefined:"New chapters from your favorite series."} href="/latest"/>
            <div className="ym-update-list">{[books[3],books[4],books[0],books[1],books[2]].slice(0,dark?5:3).map((b,i)=><Link href="/login" className="ym-update-item" key={b.title}><SampleCover book={b} small/><span><strong>{b.title}</strong><small>{b.chapter}</small></span><em>NEW</em><time>{[12,26,41,60,120][i]} min ago</time></Link>)}</div>
          </section>
          <section className="ym-community"><div className="ym-community-image" aria-hidden="true"/><div className="ym-community-content"><SectionHeading title={dark?"Community & Ratings":"Join the YOMIKURA Community"} jp={dark?"コミュニティ・評価":""} icon={Users}/><p>{dark?"Join the discussion. Rate, review, and follow your favorite creators.":"Rate, review, discuss, and connect with fellow manga fans from around the world."}</p><div className="ym-community-score"><Star fill="currentColor" size={23}/><strong>4.8<span> / 5</span></strong></div><small>Concept-only sample rating</small><SakugaRatingDemo/><Link href="/register" className="ym-btn ym-btn-primary"><Users size={18}/> Join the Community <ArrowRight size={17}/></Link></div></section>
        </div>
      </main>
      <CatalogFooter/>
    </div>
  );
}
