"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, House, Compass, Layers, Zap, Menu, Search, LogIn } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { SakugaThemeToggle } from "@/components/sakuga-theme-toggle";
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
  const [open,setOpen]=useState(false);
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
    <label className="ym-search"><Search size={18}/><SakugaSearch value={search} onChange={onSearchChange}/></label>
    <SakugaThemeToggle placement="catalog" />
    <Link className="ym-user ym-login-link" href="/login" aria-label="Log in to Yomikura"><LogIn size={17} aria-hidden="true"/><span>Log in</span></Link>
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
      <div className="ym-footer-columns">
        <nav className="ym-footer-col" aria-label="Discover titles">
          <h3>Explore <span lang="ja">探す</span></h3>
          <Link href="/explore">Browse Titles</Link>
          <Link href="/genres">Genres &amp; Categories</Link>
          <Link href="/latest">Latest Chapters</Link>
        </nav>
        <section className="ym-footer-col" aria-label="Yomikura information">
          <h3>Yomikura <span lang="ja">読み蔵</span></h3>
          <span className="ym-footer-info-label">Our Story</span>
          <span className="ym-footer-info-label">Platform Overview</span>
          <span className="ym-footer-info-label">General Inquiries</span>
        </section>
        <section className="ym-footer-col" aria-label="Support information">
          <h3>Support <span lang="ja">サポート</span></h3>
          <span className="ym-footer-info-label">Help &amp; FAQ</span>
          <span className="ym-footer-info-label">Privacy Policy</span>
          <span className="ym-footer-info-label">Terms of Service</span>
        </section>
      </div>
    </div>
    <div className="ym-footer-bottom"><small>© 2026 YOMIKURA 読み蔵. Original YOMIKURA interface.</small>
      <span>UI preview · Fictional showcase titles · Only authorized content will be published.</span>
    </div>
  </div></footer>;
}
