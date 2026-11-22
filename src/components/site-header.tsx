"use client";

import Link from "next/link";
import { Moon, Sun, ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { useTheme } from "@/components/theme-provider";

export function SiteHeader() {
  const { theme, setTheme } = useTheme();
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
      <button
        type="button"
        className="theme-button"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        aria-label={theme === "dark" ? "Switch to Washi Light" : "Switch to Sumi Dark"}
        title={theme === "dark" ? "Washi Light" : "Sumi Dark"}
      >
        {theme === "dark" ? <Moon size={17} /> : <Sun size={17} />}
        <span>{theme === "dark" ? "Sumi Dark" : "Washi Light"}</span>
      </button>
    </header>
  );
}
