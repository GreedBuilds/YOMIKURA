"use client";
import {useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {ArrowRight,Bookmark,BookOpen} from "lucide-react";
import {CatalogHeader,CatalogFooter} from "@/components/catalog-navigation";
import {SeriesCover} from "@/components/catalog-experience";
import {formatLabel,type Series} from "@/lib/catalog/live-types";
export function SeriesDetail({series,chapters,failed,canSave,initialSaved,saveUnavailable}:{series:Series;chapters:{id:string;title:string;chapter_number:number;published_at:string|null}[];failed:boolean;canSave:boolean;initialSaved:boolean;saveUnavailable:boolean}){
 const [saved,setSaved]=useState(initialSaved),[busy,setBusy]=useState(false),[error,setError]=useState(""),[search,setSearch]=useState("");
 const router=useRouter();
 async function toggle(){
  if(busy)return;setBusy(true);setError("");
  try{const r=await fetch("/api/reader/library",{method:saved?"DELETE":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({seriesId:series.id})});if(!r.ok)throw Error("Unable to update your library.");setSaved(v=>!v);}catch(e){setError(e instanceof Error?e.message:"Unable to update your library.");}finally{setBusy(false);}
 }
 return <div className="ym-home ym-catalog-view"><CatalogHeader search={search} onSearchChange={setSearch}/><main className="ym-catalog-main"><Link href="/explore">Back to collection</Link><header className="ym-catalog-intro" style={{marginTop:18}}><span className="ym-catalog-eyebrow">{formatLabel(series.format,series.external_creator)}</span><h1>{series.title}</h1>{series.external_creator&&<p>Original author: {series.external_creator}</p>}<p>{series.synopsis||"No synopsis available."}</p></header><section className="ym-catalog-results"><div style={{display:"flex",gap:20,alignItems:"start",flexWrap:"wrap"}}><SeriesCover series={series} className="ym-catalog-book-art"/><div><p>{(series.genres??[]).join(" · ")}</p>{series.import_rights&&<p>{series.import_rights}</p>}{series.import_source_url?.startsWith("https://")&&<p><a href={series.import_source_url} target="_blank" rel="noopener noreferrer">Original source and edition</a></p>}{canSave?<button type="button" className="ym-btn ym-btn-primary" onClick={()=>void toggle()} disabled={busy||saveUnavailable}><Bookmark size={17}/>{saved?"Remove from library":"Save to library"}</button>:<Link href="/login" className="ym-btn ym-btn-secondary">Log in to save</Link>}{saveUnavailable&&<p>Library unavailable.</p>}{error&&<p role="alert">{error}</p>}</div></div><div className="ym-catalog-subhead"><h2>Published Chapters</h2><span>{chapters.length} chapters</span></div>{failed?<p role="alert">Chapters unavailable. <button onClick={()=>router.refresh()}>Try again</button></p>:chapters.length?<div className="ym-catalog-chapters">{chapters.filter(c=>!search||c.title.toLowerCase().includes(search.toLowerCase())).map(c=><Link className="ym-catalog-chapter" href={"/read/"+c.id} key={c.id}><BookOpen size={20}/><span className="ym-catalog-chapter-info"><strong>Chapter {c.chapter_number}</strong><em>{c.title}</em></span><ArrowRight size={19}/></Link>)}</div>:<div className="ym-catalog-empty">No chapters published yet.</div>}</section></main><CatalogFooter/></div>;
}
