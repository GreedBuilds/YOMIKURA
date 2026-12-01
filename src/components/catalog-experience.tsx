"use client";
import {useState,useEffect} from "react";
import Link from "next/link";
import {ArrowRight,BookOpen,Layers,ChevronLeft,ChevronRight,Star} from "lucide-react";
import {CatalogHeader,CatalogFooter} from "@/components/catalog-navigation";
import {SakugaFormatTabs,type FormatFilter} from "@/components/sakuga-experiences";
import {genres} from "@/lib/catalog-preview";
import {useCatalog} from "@/lib/catalog/use-catalog";
import {formatLabel,safeCover,type Series,type ChapterSummary,type RatingSummary} from "@/lib/catalog/live-types";
import "@/app/home-experience.css";
import "@/app/qa-readability.css";
import "@/app/qa-clean-art-and-sakuga.css";
import "@/app/qa-header-carousel.css";
import "@/app/qa-sakuga-hero-nav.css";
import "@/app/qa-interaction-coverage.css";
import "@/app/catalog-pages.css";
import "@/app/catalog-live.css";

type Section="home"|"explore"|"latest"|"genres";
const config={
 home:{eyebrow:"YOMIKURA · 読み蔵",title:"Discover your next story.",sub:"Explore manga and light novels, and build a reading library of your own."},
 explore:{eyebrow:"LIBRARY DISCOVERY · 作品を探す",title:"Explore Stories",sub:"Discover published manga and light novels across genres."},
 latest:{eyebrow:"CHAPTER UPDATES · 最新の更新",title:"Latest Chapters",sub:"Find the most recent published chapters."},
 genres:{eyebrow:"STORY CATEGORIES · ジャンル",title:"Explore by Genre",sub:"Choose what you enjoy reading."},
};
export function RatingLabel({rating}:{rating?:RatingSummary|null}){
 return <span className="ym-catalog-book-rating"><Star size={14} aria-hidden="true" fill={rating?.count?"currentColor":"none"}/><span>{!rating?"Ratings unavailable":rating.count&&rating.average!==null?rating.average.toFixed(1)+" / 5":"Not rated yet"}</span>{rating&&<small>({rating.count})</small>}</span>
}
export function SeriesCover({series,className=""}:{series:Pick<Series,"title"|"cover_url">;className?:string}){
 const url=safeCover(series.cover_url);const [failedUrl,setFailedUrl]=useState<string|null>(null);
 return <span className={className+" ym-live-cover"}>{url&&failedUrl!==url?<>{className.includes("ym-catalog-book-art")&&<img className="ym-catalog-cover-backdrop" src={url} alt="" aria-hidden="true" loading="lazy" referrerPolicy="no-referrer"/>}<img onError={()=>setFailedUrl(url)} src={url} alt={"Cover of "+series.title} loading="lazy" referrerPolicy="no-referrer" style={{width:"100%",height:"100%",objectFit:"cover"}}/></>:<span className="ym-live-cover-placeholder" aria-label="No cover available"><BookOpen size={38}/></span>}</span>;
}
export function CatalogExperience({section,initialSearch=""}:{section:Section;initialSearch?:string}){
 const [search,setSearch]=useState(initialSearch);
 const [query,setQuery]=useState(initialSearch);
 useEffect(()=>{const t=window.setTimeout(()=>setQuery(search),250);return()=>window.clearTimeout(t)},[search]);
 const [genre,setGenre]=useState("All");
 const [format,setFormat]=useState<FormatFilter>("all");
 const [offset,setOffset]=useState(0);
 const pageSize=12;
 const params=new URLSearchParams({offset:String(offset),limit:String(pageSize)});
 if(query.trim())params.set("q",query.trim());
 if(genre!=="All")params.set("genre",genre);
 if(format!=="all")params.set("format",format==="manga"?"manga":"light_novel");
 const isLatest=section==="latest";
 const catalog=useCatalog<Series|ChapterSummary>((isLatest?"/api/catalog/latest":"/api/catalog")+"?"+params.toString());
 const waiting=search.trim()!==query.trim();
 const data=waiting?null:catalog.data,error=!waiting&&catalog.error,retry=catalog.retry;
 const meta=config[section];
 const filters=<section className="ym-catalog-genres" aria-labelledby="catalog-genres-label"><div className="ym-catalog-subhead"><h2 id="catalog-genres-label">Genres <span lang="ja">ジャンル</span></h2><span>Choose a category</span></div><div className="ym-cat-row"><button type="button" className={genre==="All"?"ym-category is-active":"ym-category"} aria-pressed={genre==="All"} onClick={()=>{setGenre("All");setOffset(0)}}><Layers size={22}/><span>All Genres</span><small lang="ja">すべて</small></button>{genres.map(({name,jp,Icon})=><button type="button" key={name} className={genre===name?"ym-category is-active":"ym-category"} aria-pressed={genre===name} onClick={()=>{setGenre(genre===name?"All":name);setOffset(0)}}><Icon size={22}/><span>{name}</span><small lang="ja">{jp}</small></button>)}</div></section>;
 return <div className="ym-home ym-catalog-view">
 <CatalogHeader search={search} onSearchChange={value=>{setSearch(value);setOffset(0)}}/>
 {section==="home"&&<section className="ym-hero" data-featured="violet" aria-label="Welcome to Yomikura"><div className="ym-hero-scenery" aria-hidden="true"><span className="ym-hero-moon"/><span className="ym-hero-art"/><span className="ym-hero-petals"/><span className="ym-hero-kanji">物語を開こう</span></div><div className="ym-hero-copy"><span className="ym-featured-label">YOMIKURA · 読み蔵</span><h1>Discover your<br/>next story.</h1><p className="ym-hero-description">{meta.sub}</p><div className="ym-hero-actions"><Link href="/explore" className="ym-btn ym-btn-primary"><BookOpen size={18}/> Browse Collection <ArrowRight size={17}/></Link><Link href="/library" className="ym-btn ym-btn-secondary">My Library</Link></div></div></section>}
 <main className="ym-catalog-main live-area-enter">
 {section!=="home"&&<header className="ym-catalog-intro"><span className="ym-catalog-eyebrow">{meta.eyebrow}</span><h1>{meta.title}</h1><p>{meta.sub}</p><span className="ym-catalog-stamp" aria-hidden="true">読 蔵</span></header>}
 {filters}
 <section className="ym-catalog-results" aria-labelledby="catalog-results-label">
 <div className="ym-catalog-subhead"><h2 id="catalog-results-label">{isLatest?"Recent Chapters":section==="home"?"Discover the Collection":"Matching Stories"} <span lang="ja">作品</span></h2><span role="status">{data?data.total+" "+(isLatest?"chapters":"titles"):""}</span></div>
 <SakugaFormatTabs value={format} onChange={value=>{setFormat(value);setOffset(0)}}/>
 {(genre!=="All"||format!=="all"||search)&&<div className="ym-catalog-current"><span>Filtered results</span><button type="button" onClick={()=>{setGenre("All");setFormat("all");setSearch("");setOffset(0)}}>Clear filters</button></div>}
 {error?<div className="ym-catalog-empty" role="alert">Unable to load the catalog. <button type="button" onClick={retry}>Try again</button></div>:!data?<div className="ym-catalog-empty ym-catalog-loading" role="status"><span className="ym-loading-mark" aria-hidden="true"/>Loading {isLatest?"chapters":"stories"}…</div>:data.items.length===0?<div className="ym-catalog-empty">{search||genre!=="All"||format!=="all"?"No published stories match these filters.":isLatest?"No chapters have been published yet.":"No stories have been published yet. Check back for new releases."}</div>:isLatest?<div className="ym-catalog-chapters">{(data.items as ChapterSummary[]).map(ch=><Link href={"/series/"+encodeURIComponent(ch.series.slug)} className="ym-catalog-chapter" key={ch.id}><SeriesCover series={ch.series} className="ym-catalog-cover ym-cover"/><span className="ym-catalog-chapter-info"><strong>{ch.series.title}</strong><em>Chapter {ch.chapter_number} — {ch.title}</em></span><ArrowRight size={19}/></Link>)}</div>:<div className="ym-catalog-book-grid">{(data.items as Series[]).map(b=><Link href={"/series/"+encodeURIComponent(b.slug)} className="ym-catalog-book" key={b.id}><SeriesCover series={b} className="ym-catalog-book-art ym-cover"/><span className="ym-catalog-book-body"><span className="ym-book-meta-row"><span className="ym-catalog-book-type"><BookOpen size={12} aria-hidden="true"/>{formatLabel(b.format,b.external_creator)}</span><span className="ym-book-stamp" lang="ja" aria-hidden="true">読</span></span><span className="ym-book-identity"><strong>{b.title}</strong>{b.external_creator&&<small>{b.external_creator}</small>}</span><span className="ym-catalog-book-tags">{(b.genres??[]).map(t=><em key={t}>{t}</em>)}</span><span className="ym-book-card-footer"><span className="ym-book-score" aria-label={!b.rating?"Ratings unavailable":b.rating.average===null?"Not rated yet":b.rating.average.toFixed(1)+" out of 5, "+b.rating.count+" ratings"}><Star size={13} aria-hidden="true" fill={b.rating?.count?"currentColor":"none"}/><span>{!b.rating?"Unavailable":b.rating.average===null?"Unrated":b.rating.average.toFixed(1)}</span>{b.rating&&<small>({b.rating.count})</small>}</span><span className="ym-book-card-action">View story <ArrowRight size={15} aria-hidden="true"/></span></span></span></Link>)}</div>}
 {data&&data.total>pageSize&&<nav aria-label="Catalog pages" className="ym-catalog-current"><button type="button" disabled={offset===0} onClick={()=>setOffset(n=>Math.max(0,n-pageSize))}><ChevronLeft size={15}/> Previous</button><span>Page {Math.floor(offset/pageSize)+1} of {Math.ceil(data.total/pageSize)}</span><button type="button" disabled={offset+pageSize>=data.total} onClick={()=>setOffset(n=>n+pageSize)}>Next <ChevronRight size={15}/></button></nav>}
 </section></main><CatalogFooter/></div>;
}
