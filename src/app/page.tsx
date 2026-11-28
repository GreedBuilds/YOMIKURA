"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Bookmark, ChevronLeft, ChevronRight, Flame, Layers, Star, Zap, Users, PlayCircle } from "lucide-react";
import { SakugaAction } from "@/components/sakuga-action";
import { SakugaFormatTabs, type FormatFilter } from "@/components/sakuga-experiences";
import { CatalogHeader, CatalogFooter } from "@/components/catalog-navigation";
import { books, genres, type Book } from "@/lib/catalog-preview";
import "./home-experience.css";
import "./qa-readability.css";
import "./qa-clean-art-and-sakuga.css";
import "./qa-header-carousel.css";
import "./qa-sakuga-hero-nav.css";
import "./qa-interaction-coverage.css";
import "./catalog-pages.css";
import "./light-novel-mockup.css";
import "./mobile-public.css";

function SampleCover({ book, small=false }: {book: Book; small?: boolean}) {
  return <span className={`ym-cover ym-cover--${book.art}${small ? " ym-cover--mini" : ""}`} role="img" aria-label={`Illustrated concept art for ${book.title}`}><span className="ym-cover-glimmer" /></span>;
}
function MockTitleCard({ book, rank }: {book:Book; rank:number}) {
  return <Link href="/login" data-sakuga-ink="card" className="ym-title-card ym-title-card--poster" aria-label={`Preview ${book.title}; log in to explore upcoming reader features`}>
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
/*
 * Themes change presentation only. Homepage copy, artwork selection,
 * book ordering, reading history previews, and navigation never depend
 * on whether the visitor chooses Washi Light or Sumi Dark.
 * All titles are fictional design previews (no backend yet).
 */
const featuredStories = [
  {
    key: "violet",
    title: "The Violet Blade Chronicle",
    jp: "紫乃刃の年代記",
    format: "Manga",
    genres: "Fantasy / Action / Drama",
    summary: "A wandering swordswoman and a world on the brink of collapse. A grand fantasy of blades, bonds, and the price of salvation."
  },
  {
    key: "sakura",
    title: "The Sakura Archive",
    jp: "桜のアーカイブ",
    format: "Manga",
    genres: "Romance / Fantasy",
    summary: "A quiet girl, a forgotten library, and a book that can rewrite time. A romantic fantasy about memory, loss, and second chances."
  }
] as const;
/**
 * The featured slide belongs to the reader's browsing state, not to a theme.
 * A shared localStorage key keeps existing tabs and refreshes in sync.
 */
const featuredStorageKey = "yomikura-featured-story";
const featuredChangeEvent = "yomikura-featured-change";

function getFeaturedIndex(): number {
  if (typeof window === "undefined") return 0;
  try {
    const saved = window.localStorage.getItem(featuredStorageKey);
    return saved === "sakura" ? 1 : 0;
  } catch {
    return 0;
  }
}

function subscribeFeaturedChange(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(featuredChangeEvent, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(featuredChangeEvent, notify);
  };
}

function selectFeatured(index: number) {
  const next = featuredStories[((index % featuredStories.length) + featuredStories.length) % featuredStories.length].key;
  try {
    window.localStorage.setItem(featuredStorageKey, next);
  } catch {
    // Browsers with storage blocked still retain the default carousel view.
  }
  window.dispatchEvent(new Event(featuredChangeEvent));
}

const trendingSelection = books.slice(0, 5);
const readingSelection = [books[2], books[1], books[0], books[4]];
const latestSelection = [books[3], books[4], books[0], books[1], books[2]];

export default function Home() {
  const router = useRouter();
  const [search,setSearch] = useState("");
  const [genre,setGenre] = useState("All");
  const [format,setFormat] = useState<FormatFilter>("all");
  const featuredIndex = useSyncExternalStore(subscribeFeaturedChange, getFeaturedIndex, () => 0);
  const filtered = useMemo(()=> trendingSelection.filter(b=>(genre==="All"||b.tags.some(t=>t.toLowerCase()===genre.toLowerCase()))&&(format==="all" || (format==="manga" ? b.type === "Manga" : b.type === "Light Novel"))&&(b.title.toLowerCase().includes(search.toLowerCase())||b.tags.some(t=>t.toLowerCase().includes(search.toLowerCase())))),[genre,search,format]);
  const featuredBook = featuredStories[featuredIndex % featuredStories.length];
  return (
    <div className="ym-home">
      <CatalogHeader search={search} onSearchChange={setSearch}/>
      <main id="top">
        <section className="ym-mobile-welcome" aria-labelledby="ym-mobile-welcome-title">
          <div className="ym-mobile-welcome-art" aria-hidden="true"/>
          <div className="ym-mobile-welcome-copy">
            <span className="ym-mobile-kicker">YOMIKURA · 読み蔵</span>
            <h1 id="ym-mobile-welcome-title">Welcome to <em>Yomikura.</em></h1>
            <p>Discover manga and light novels, find your next favorite chapter, and explore new worlds.</p>
            <Link className="ym-mobile-welcome-cta" href="/explore"><BookOpen size={18}/> Start Reading <ArrowRight size={17}/></Link>
          </div>
        </section>
        <div className="ym-mobile-featured-title"><h2>Featured This Week</h2><Link href="/explore">View all <ArrowRight size={15}/></Link></div>
        <section className="ym-hero" data-featured={featuredBook.key} aria-label="Featured reading concept" aria-roledescription="carousel">
          <div className="ym-hero-scenery" aria-hidden="true"><span className="ym-hero-moon"/><span className="ym-hero-art"/><span className="ym-hero-petals"/><span className="ym-hero-kanji">物語を開こう</span></div>
          <div className="ym-hero-copy" aria-live="polite" aria-atomic="true">
            <span className="ym-featured-label">FEATURED <span lang="ja">— 注目作品</span></span>
            <h1>{featuredBook.title}</h1>
            <p className="ym-hero-jp" lang="ja">{featuredBook.jp}</p>
            <p className="ym-hero-meta"><BookOpen size={15}/> {featuredBook.format} <span>{featuredBook.genres}</span></p>
            <p className="ym-hero-description">{featuredBook.summary}</p>
            <div className="ym-hero-actions"><SakugaAction type="button" onClick={()=>router.push("/explore")}><BookOpen size={18}/> Start Reading <ArrowRight size={17}/></SakugaAction><Link href="/explore" className="ym-btn ym-btn-secondary"><Bookmark size={17}/> Browse Collection</Link></div>
          </div>
          <div className="ym-hero-edge-nav" role="group" aria-label="Featured story navigation">
            <div className="ym-hero-arrow ym-hero-arrow--prev">
              <SakugaAction type="button" variant="secondary" onClick={()=>selectFeatured(featuredIndex - 1)}>
                <ChevronLeft size={22} aria-hidden="true"/>
                <span className="ym-visually-hidden">Previous featured story</span>
              </SakugaAction>
            </div>
            <div className="ym-hero-arrow ym-hero-arrow--next">
              <SakugaAction type="button" variant="secondary" onClick={()=>selectFeatured(featuredIndex + 1)}>
                <ChevronRight size={22} aria-hidden="true"/>
                <span className="ym-visually-hidden">Next featured story</span>
              </SakugaAction>
            </div>
          </div>
          <div className="ym-hero-indicators" role="group" aria-label="Choose featured story">
            {featuredStories.map((story,i)=><button
              key={story.title} type="button"
              className={i===featuredIndex?"is-current":""}
              onClick={()=>selectFeatured(i)}
              aria-label={`Show featured story ${i+1}: ${story.title}`}
              aria-current={i===featuredIndex?"true":undefined}
            ><span className="ym-hero-indicator-dot" aria-hidden="true"/></button>)}
          </div>
        </section>
        <section className="ym-categories" id="genres">
          <div className="ym-cat-intro"><h2>Explore by Category</h2><p>Browse manga and light novels by genre.</p></div>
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
          <SectionHeading title="Trending Manga & Light Novels" jp="トレンド作品" icon={Flame} extra="Popular preview titles from the YOMIKURA collection." href="/explore" />
          <SakugaFormatTabs value={format} onChange={setFormat}/>
          {search||genre!=="All"||format!=="all"?<div className="ym-filter-summary">Showing demo results {genre!=="All"?`for ${genre}`:""}{search?` matching “${search}”`:""}{format!=="all"?` · ${format==="manga"?"Manga":"Light novels"}`:""} <button type="button" data-sakuga-ink="compact" onClick={()=>{setSearch("");setGenre("All");setFormat("all")}}>Clear filters</button></div>:null}
          {filtered.length>0?<div className="ym-title-grid">{filtered.map((book,i)=><MockTitleCard key={book.title} book={book} rank={i+1}/>)}</div>:<p className="ym-empty">No sample titles match. Try another category or keyword.</p>}
        </section>
        <div className="ym-dashboard">
          <section className="ym-reading" id="reading"><SectionHeading title="Continue Reading" jp="続きを読む" icon={BookOpen} extra="Pick up where you left off." href="/library"/>
            <div className="ym-reading-list">{readingSelection.map(b=><Link key={b.title} href="/login" className="ym-reading-item"><SampleCover book={b} small/><div><b>{b.title}</b><small>{b.chapter}</small><span className="ym-progress"><i style={{width:`${b.progress}%`}}/></span></div><span className="ym-reading-percent">{b.progress}%</span><PlayCircle className="ym-play" size={22}/></Link>)}</div>
            <small className="ym-demo-note">Illustrative reading progress — sign in to save your own history.</small>
          </section>
          <section className="ym-updates" id="updates"><SectionHeading title="Latest Chapters" jp="最新の更新" icon={Zap} extra="New chapter previews from your favorite series." href="/latest"/>
            <div className="ym-update-list">{latestSelection.map((b,i)=><Link href="/login" className="ym-update-item" key={b.title}><SampleCover book={b} small/><span><strong>{b.title}</strong><small>{b.chapter}</small></span><em>NEW</em><time>{[12,26,41,60,120][i]} min ago</time></Link>)}</div>
          </section>
          <section className="ym-community">
            <div className="ym-community-image" aria-hidden="true">
              <div className="ym-book-volume">
                <div className="ym-book-pages"/>
                <div className="ym-book-spine"><span>桜のアーカイブ</span><i>01</i></div>
                <div className="ym-book-cover">
                  
                  <span className="ym-book-cover-title"><strong>The Sakura Archive</strong><small lang="ja">桜のアーカイブ</small></span>
                </div>
              </div>
            </div>
            <div className="ym-community-content"><SectionHeading title="Community & Ratings" jp="コミュニティ・評価" icon={Users}/><p>Join the discussion. Rate, review, and connect with other manga and light novel readers.</p><div className="ym-community-score"><Star fill="currentColor" size={23}/><strong>4.8<span> / 5</span></strong></div><small>Concept-only sample rating</small><Link href="/register" className="ym-btn ym-btn-primary"><Users size={18}/> Join the Community <ArrowRight size={17}/></Link></div></section>
        </div>
      </main>
      <CatalogFooter/>
    </div>
  );
}
