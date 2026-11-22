"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, House, Compass, Layers, Zap, Menu, Moon, Sun, Search } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { useTheme } from "@/components/theme-provider";
import { SakugaSearch } from "@/components/sakuga-experiences";

const destinations = [
  {href:"/",label:"Home",Icon:House},
  {href:"/explore",label:"Explore",Icon:Compass},
  {href:"/library",label:"Library",Icon:BookOpen},
  {href:"/latest",label:"Latest",Icon:Zap},
  {href:"/genres",label:"Genres",Icon:Layers},
] as const;

/** Site navigation always routes to pages, never surprise-scrolls. */
export function CatalogHeader({search,onSearchChange}:{search:string;onSearchChange:(next:string)=>void}) {
  const pathname=usePathname();
  const {theme,setTheme}=useTheme();
  const [open,setOpen]=useState(false);
  const dark=theme==="dark";
  return <header className="ym-nav">
    <Link href="/" data-sakuga-ink="compact" className="ym-brand" aria-label="YOMIKURA homepage">
      <span className="ym-brand-icon"><BrandMark size={56}/></span>
      <span className="ym-brand-copy"><b>YOMIKURA <i lang="ja">読み蔵</i></b><small>Manga & Light Novel Platform</small></span>
    </Link>
    <nav id="ym-primary-navigation" className={open?"ym-navlinks is-open":"ym-navlinks"} aria-label="Main navigation">
      {destinations.map(({href,label,Icon})=><Link
        data-sakuga-ink="tab" key={href} href={href} onClick={()=>setOpen(false)}
        className={pathname===href?"ym-nav-selected":undefined}
        aria-current={pathname===href?"page":undefined}
      ><Icon size={17}/><span>{label}</span></Link>)}
    </nav>
    <label className="ym-search"><Search size={18}/><SakugaSearch value={search} onChange={onSearchChange}/><kbd>/</kbd></label>
    <button type="button" data-sakuga-ink="compact" className="ym-theme" onClick={()=>setTheme(dark?"light":"dark")}
      aria-label={dark?"Switch to Washi Light":"Switch to Sumi Dark"}
      title={dark?"Switch to Washi Light":"Switch to Sumi Dark"}>
      {dark?<Moon size={18}/>:<Sun size={18}/>}<span>{dark?"Sumi Dark":"Washi Light"}</span>
    </button>
    <Link className="ym-user" href="/login" title="Log in to Yomikura" aria-label="Log in"><span>読</span></Link>
    <button data-sakuga-ink="compact" className="ym-mobile-menu" type="button" onClick={()=>setOpen(!open)} aria-label="Toggle navigation"
      aria-controls="ym-primary-navigation" aria-expanded={open}><Menu size={24}/></button>
  </header>;
}

export function CatalogFooter(){
  return <footer className="ym-footer"><div className="ym-footer-inner">
    <div className="ym-footer-top">
      <div className="ym-footer-brand">
        <div className="ym-footer-mark"><BrandMark size={74}/></div>
        <div><b>YOMIKURA <span lang="ja">読み蔵</span></b><p>Where stories find their readers.</p>
          <small>Discover manga and light novels in a calm, artful reading space.</small></div>
      </div>
      <nav className="ym-footer-columns" aria-label="Footer navigation">
        <div className="ym-footer-col"><h3>Explore <span lang="ja">探す</span></h3>
          <Link href="/explore">Browse Titles</Link><Link href="/genres">Genres & Categories</Link><Link href="/latest">Latest Chapters</Link></div>
        <div className="ym-footer-col"><h3>Readers <span lang="ja">読む</span></h3>
          <Link href="/library">My Library</Link><Link href="/library">Continue Reading</Link><Link href="/register">Create Account</Link></div>
        <div className="ym-footer-col"><h3>Creators <span lang="ja">作る</span></h3>
          <Link href="/author/apply">Become an Author</Link><Link href="/register">Join the Community</Link><Link href="/">Home</Link></div>
      </nav>
    </div>
    <div className="ym-footer-bottom"><small>© 2026 YOMIKURA 読み蔵. Original YOMIKURA interface.</small>
      <span>UI preview · Fictional showcase titles · Only authorized content will be published.</span>
    </div>
  </div></footer>;
}
