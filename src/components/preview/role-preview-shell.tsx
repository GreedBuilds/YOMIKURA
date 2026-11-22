"use client";

import Link from "next/link";
import { BookOpenText, LayoutDashboard, ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { SakugaThemeToggle } from "@/components/sakuga-theme-toggle";

export function RolePreviewHeader({ role }: { role: "reader" | "admin" }) {
  return (
    <header className="rp-topbar">
      <Link href="/" className="rp-logo" aria-label="Yomikura home">
        <BrandMark size={51}/>
        <span className="rp-logo-copy"><strong>YOMIKURA <i lang="ja">読み蔵</i></strong><small>Manga & Light Novel Platform</small></span>
      </Link>
      <nav className="rp-role-switch" aria-label="Switch design preview">
        <Link href="/preview/reader" aria-current={role === "reader" ? "page" : undefined} className={role === "reader" ? "is-current" : ""}><BookOpenText size={16}/> Reader</Link>
        <Link href="/preview/admin" aria-current={role === "admin" ? "page" : undefined} className={role === "admin" ? "is-current" : ""}><LayoutDashboard size={16}/> Admin</Link>
      </nav>
      <div className="rp-top-actions">
        <Link className="rp-back-site" href="/"><span>Back to website</span><ArrowUpRight size={15}/></Link>
        <SakugaThemeToggle placement="catalog" />
      </div>
    </header>
  );
}

export function RolePreviewFooter() {
  return <footer className="rp-footer rp-branded-footer" aria-label="Yomikura role preview footer">
    <div className="rp-footer-identity">
      <BrandMark size={39}/>
      <span><strong>YOMIKURA <i lang="ja">読み蔵</i></strong><small>Where stories find their readers.</small></span>
    </div>
    <nav aria-label="Yomikura footer links" className="rp-footer-links">
      <Link href="/">Home</Link>
      <Link href="/explore">Explore Stories</Link>
      <Link href="/library">Library</Link>
      <Link href="/author/apply">For Authors</Link>
    </nav>
    <div className="rp-footer-legal">
      <span>© 2026 YOMIKURA 読み蔵</span>
      <small>UI preview · Fictional titles · No sign-in required</small>
    </div>
  </footer>;
}
