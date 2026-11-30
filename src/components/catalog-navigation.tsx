"use client";
import { useState } from "react";
import { useAccount, useAccountStatus } from "@/lib/auth/use-account";
import { homeForRole } from "@/lib/auth/roles";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, House, Compass, Layers, Zap, Menu, X, Search, LogIn, UserRound } from "lucide-react";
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
export function CatalogHeader({search="",onSearchChange,hideSearch=false}:{search?:string;onSearchChange?:(next:string)=>void;hideSearch?:boolean}) {
  const pathname=usePathname();
  const account=useAccount();
  const accountStatus=useAccountStatus();
  const destination=account?(account.role==="reader"&&!account.onboardingChoice?"/onboarding":homeForRole(account.role)):"/login";
  const [open,setOpen]=useState(false);
  return <>
  <header className="ym-nav">
    <Link href="/" data-sakuga-ink="compact" className="ym-brand" aria-label="YOMIKURA homepage">
      <span className="ym-brand-icon"><BrandMark size={56}/></span>
      <span className="ym-brand-copy"><b>YOMIKURA <i lang="ja">読み蔵</i></b><small>Manga & Light Novel Platform</small></span>
    </Link>
    <nav id="ym-primary-navigation" className={open?"ym-navlinks is-open":"ym-navlinks"} aria-label="Main navigation">
      {destinations.map(({href,label,Icon})=><Link
        data-sakuga-ink="tab" key={href} href={href} prefetch={href==="/library"?false:undefined} onClick={()=>setOpen(false)}
        className={pathname===href?"ym-nav-selected":undefined}
        aria-current={pathname===href?"page":undefined}
      ><Icon size={17}/><span>{label}</span></Link>)}
    </nav>
    {!hideSearch&&onSearchChange&&<label className="ym-search"><Search size={18}/><SakugaSearch value={search} onChange={onSearchChange}/></label>}
    <SakugaThemeToggle placement="catalog" />
    <Link data-sakuga-ink="compact" className="ym-user ym-login-link" href={accountStatus==="denied"?"/account-unavailable":destination} prefetch={false} aria-label={account?"Open your dashboard":accountStatus==="guest"?"Log in to Yomikura":"Open account"}>{account?<UserRound size={17} aria-hidden="true"/>:<LogIn size={17} aria-hidden="true"/>}<span>{account?"My Account":accountStatus==="guest"?"Log in":"Account"}</span></Link>
    <button data-sakuga-ink="compact" className="ym-mobile-menu" type="button" onClick={()=>setOpen(!open)} aria-label={open?"Close navigation":"Open navigation"}
      aria-controls="ym-primary-navigation" aria-expanded={open}>{open?<X size={23}/>:<Menu size={23}/>}</button>
    <div className="ym-mobile-guest-actions" aria-label="Account actions">
      {account?<Link href={destination} prefetch={false}>My Account</Link>:accountStatus==="guest"?<><Link href="/login" prefetch={false}>Sign In</Link><Link href="/register" prefetch={false}>Sign Up</Link></>:<Link href={accountStatus==="denied"?"/account-unavailable":"/login"} prefetch={false}>Account</Link>}
    </div>

  </header>
    <nav className="ym-public-mobile-tabs" aria-label="Mobile navigation">
      <Link href="/" aria-current={pathname==="/"?"page":undefined} className={pathname==="/"?"is-active":""}><House size={19}/><span>Home</span></Link>
      <Link href="/explore" aria-current={pathname==="/explore"?"page":undefined} className={pathname==="/explore"?"is-active":""}><Compass size={19}/><span>Discover</span></Link>
      <Link href="/library" aria-current={pathname==="/library"?"page":undefined} className={pathname==="/library"?"is-active":""}><BookOpen size={19}/><span>Library</span></Link>
      <Link href="/genres" aria-current={pathname==="/genres"?"page":undefined} className={pathname==="/genres"?"is-active":""}><Layers size={19}/><span>Genres</span></Link>
      <Link href="/latest" aria-current={pathname==="/latest"?"page":undefined} className={pathname==="/latest"?"is-active":""}><Zap size={19}/><span>Latest</span></Link>
    </nav>
  </>;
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
          <Link href="/info/our-story">Our Story</Link>
          <Link href="/info/platform-overview">Platform Overview</Link>
          <Link href="/info/general-inquiries">General Inquiries</Link>
        </section>
        <section className="ym-footer-col" aria-label="Support information">
          <h3>Support <span lang="ja">サポート</span></h3>
          <Link href="/info/help-faq">Help &amp; FAQ</Link>
          <Link href="/info/privacy-policy">Privacy Policy</Link>
          <Link href="/info/terms-of-service">Terms of Service</Link>
        </section>
      </div>
    </div>
    <div className="ym-footer-bottom"><small>© 2026 YOMIKURA 読み蔵. Original YOMIKURA interface.</small>
      <span>Only authorized content will be published.</span>
    </div>
  </div></footer>;
}
