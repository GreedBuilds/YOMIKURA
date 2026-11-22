"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { SakugaThemeToggle } from "@/components/sakuga-theme-toggle";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="YOMIKURA home">
        <span className="brand-mark"><BrandMark size={56}/></span>
        <span className="brand-wordmark">YOMIKURA <span lang="ja">読み蔵</span></span>
      </Link>
      <nav className="header-links" aria-label="Main navigation">
        <Link href="/explore">Explore <ArrowUpRight size={14} /></Link>
        <Link href="/login">Log in</Link>
        <Link href="/register" className="header-join">Join Yomikura</Link>
      </nav>
      <SakugaThemeToggle placement="auth" />
    </header>
  );
}
