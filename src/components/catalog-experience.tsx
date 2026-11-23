"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Layers, Star } from "lucide-react";
import { CatalogHeader, CatalogFooter } from "@/components/catalog-navigation";
import { SakugaFormatTabs, type FormatFilter } from "@/components/sakuga-experiences";
import { books, genres } from "@/lib/catalog-preview";
import "@/app/home-experience.css";
import "@/app/qa-readability.css";
import "@/app/qa-clean-art-and-sakuga.css";
import "@/app/qa-header-carousel.css";
import "@/app/qa-sakuga-hero-nav.css";
import "@/app/qa-interaction-coverage.css";
import "@/app/catalog-pages.css";

type Section="explore"|"latest"|"genres";
const config={
  explore:{eyebrow:"LIBRARY DISCOVERY · 作品を探す",title:"Explore Stories",sub:"Discover manga and light novels across genres. Find a title that feels like your next favorite chapter."},
  latest:{eyebrow:"CHAPTER UPDATES · 最新の更新",title:"Latest Chapters",sub:"Browse the latest sample chapters and explore upcoming reading experiences."},
  genres:{eyebrow:"STORY CATEGORIES · ジャンル",title:"Explore by Genre",sub:"Choose what you enjoy reading. Genre selection filters this page without changing your scroll position."},
};

export function CatalogExperience({section}:{section:Section}){
  const [search,setSearch]=useState("");
  const [genre,setGenre]=useState("All");
  const [format,setFormat]=useState<FormatFilter>("all");
  const entries=useMemo(()=>books.filter(b=>{
    return (genre==="All"||b.tags.some(t=>t.toLowerCase()===genre.toLowerCase()))
      && (format==="all"||(format==="manga"?b.type==="Manga":b.type==="Light Novel"))
      && (!search||[b.title,b.jp,b.chapter,...b.tags].some(t=>t.toLowerCase().includes(search.trim().toLowerCase())));
  }),[genre,format,search]);
  const meta=config[section];
  const genresBlock=<section className="ym-catalog-genres" aria-labelledby="catalog-genres-label">
    <div className="ym-catalog-subhead"><h2 id="catalog-genres-label">Genres <span lang="ja">ジャンル</span></h2><span>Choose a category</span></div>
    <div className="ym-cat-row">
      <button type="button" data-sakuga-ink="panel" className={genre==="All"?"ym-category is-active":"ym-category"}
        aria-pressed={genre==="All"} onClick={()=>setGenre("All")}><Layers size={22}/><span>All Genres</span><small lang="ja">すべて</small></button>
      {genres.map(({name,jp,Icon})=><button type="button" data-sakuga-ink="panel" key={name}
        className={genre===name?"ym-category is-active":"ym-category"} aria-pressed={genre===name}
        onClick={()=>setGenre(genre===name?"All":name)}><Icon size={22}/><span>{name}</span><small lang="ja">{jp}</small></button>)}
    </div>
  </section>;
  return <div className="ym-home ym-catalog-view">
    <CatalogHeader search={search} onSearchChange={setSearch}/>
    <main className="ym-catalog-main">
      <header className="ym-catalog-intro">
        <span className="ym-catalog-eyebrow">{meta.eyebrow}</span>
        <h1>{meta.title}</h1>
        <p>{meta.sub}</p>
        <span className="ym-catalog-stamp" aria-hidden="true">読 蔵</span>
      </header>
      {section==="genres"&&genresBlock}
      <section className="ym-catalog-results" aria-labelledby="catalog-results-label">
        <div className="ym-catalog-subhead">
          <h2 id="catalog-results-label">{section==="latest"?"Recent Chapter Previews":section==="genres"?"Matching Stories":"Discover the Collection"}
            <span lang="ja"> {section==="latest"?"更新": "作品"}</span></h2>
          <span role="status" aria-live="polite">{entries.length} sample {entries.length===1?"title":"titles"}</span>
        </div>
        <SakugaFormatTabs value={format} onChange={setFormat}/>
        {section!=="genres"&&genresBlock}
        {(genre!=="All"||format!=="all"||search)&&
          <div className="ym-catalog-current" role="status">
            <span>Showing {entries.length} matching sample {entries.length===1?"title":"titles"}{genre!=="All"?" in "+genre:""}{search?" for “"+search+"”":""}.</span>
            <button type="button" onClick={()=>{setGenre("All");setFormat("all");setSearch("");}}>Clear filters</button>
          </div>}
        {entries.length===0
          ? <div className="ym-catalog-empty">No sample stories match your filters. Try another genre or search.</div>
          : section==="latest"
            ? <div className="ym-catalog-chapters">{entries.map(b=><Link href="/login" data-sakuga-ink="card" className="ym-catalog-chapter" key={b.title}>
                <span className={`ym-catalog-cover ym-cover ym-cover--${b.art}`} aria-hidden="true"/>
                <span className="ym-catalog-chapter-info"><strong>{b.title}</strong><small lang="ja">{b.jp}</small><em>{b.chapter}</em></span>
                <span className="ym-catalog-demo-tag">SAMPLE</span><ArrowRight size={19}/>
              </Link>)}</div>
            : <div className="ym-catalog-book-grid">{entries.map(b=><Link href="/login" data-sakuga-ink="card" className="ym-catalog-book" key={b.title}>
                <span className={`ym-catalog-book-art ym-cover ym-cover--${b.art}`} aria-hidden="true"/>
                <span className="ym-catalog-book-body">
                  <span className="ym-catalog-book-type"><BookOpen size={14}/>{b.type}</span>
                  <strong>{b.title}</strong><small lang="ja">{b.jp}</small>
                  <span className="ym-catalog-book-tags">{b.tags.map(t=><em key={t}>{t}</em>)}</span>
                  <span className="ym-catalog-book-rating"><Star size={15} fill="currentColor"/>{b.rating}<small>sample rating</small></span>
                </span>
              </Link>)}</div>}
        <p className="ym-catalog-note">Design preview with fictional sample content. Actual reading, chapters and account-linked collections are not yet connected.</p>
      </section>
    </main>
    <CatalogFooter/>
  </div>;
}
