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

type ReaderSection = "home" | "library" | "reading" | "history";
type AdminSection = "overview" | "catalog" | "chapters" | "members" | "reviews" | "moderation" | "settings";

type FooterProps =
  | { role: "reader"; current: ReaderSection; onNavigate: (section: ReaderSection) => void }
  | { role: "admin"; current: AdminSection; onNavigate: (section: AdminSection) => void };

/**
 * The platform footer stays owned by CatalogFooter; the dashboard footer has
 * the same brand language but links only to sections of its actual role.
 * No generic links to unrelated Author or Reader public destinations.
 */
export function RolePreviewFooter(props: FooterProps) {
  const reader = props.role === "reader";
  return <footer className="rp-footer rp-branded-footer" aria-label={reader ? "Reader workspace footer" : "Admin workspace footer"}>
    <div className="rp-footer-identity">
      <BrandMark size={39}/>
      <span><strong>YOMIKURA <i lang="ja">読み蔵</i></strong><small>{reader ? "Reader Space · 読書室" : "Admin Control Room · 管理画面"}</small></span>
    </div>
    <nav aria-label={reader ? "Reader footer navigation" : "Admin footer navigation"} className="rp-footer-links">
      {props.role === "reader" ? <>
        <button type="button" aria-current={props.current === "home" ? "page" : undefined} onClick={() => props.onNavigate("home")}>Overview</button>
        <button type="button" aria-current={props.current === "library" ? "page" : undefined} onClick={() => props.onNavigate("library")}>My Library</button>
        <button type="button" aria-current={props.current === "reading" ? "page" : undefined} onClick={() => props.onNavigate("reading")}>Reading Room</button>
        <button type="button" aria-current={props.current === "history" ? "page" : undefined} onClick={() => props.onNavigate("history")}>Reading History</button>
      </> : <>
        <button type="button" aria-current={props.current === "overview" ? "page" : undefined} onClick={() => props.onNavigate("overview")}>Overview</button>
        <button type="button" aria-current={props.current === "catalog" ? "page" : undefined} onClick={() => props.onNavigate("catalog")}>Titles & Series</button>
        <button type="button" aria-current={props.current === "chapters" ? "page" : undefined} onClick={() => props.onNavigate("chapters")}>Chapters</button>
        <button type="button" aria-current={props.current === "reviews" ? "page" : undefined} onClick={() => props.onNavigate("reviews")}>Reviews</button>
      </>}
    </nav>
    <div className="rp-footer-legal">
      <span>© 2026 YOMIKURA 読み蔵</span>
      <small>{reader ? "Reader design preview · Fictional titles" : "Admin design preview · Fictional records"}</small>
    </div>
  </footer>;
}
