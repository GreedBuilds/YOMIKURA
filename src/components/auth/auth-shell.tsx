"use client";

import Link from "next/link";
import { ArrowLeft, Bell, BookOpenText, Feather, Heart, ScrollText, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { StoryMangaScene } from "@/components/auth/story-manga-scene";
import { CatalogFooter } from "@/components/catalog-navigation";
import "@/app/home-experience.css";
import "@/app/qa-readability.css";
import type { ReactNode } from "react";

export type AuthMode = "login" | "register" | "forgot" | "verify" | "reset" | "author";

const adornments = [
  { icon: BookOpenText, title: "Read", caption: "Discover manga and light novels." },
  { icon: Heart, title: "Save", caption: "Build and manage your library." },
  { icon: Bell, title: "Follow", caption: "Get updates on your favorite series." },
  { icon: Feather, title: "Publish", caption: "Share original works as an approved author." },
];

export function AuthShell({
  mode,
  label,
  title,
  subtitle,
  children,
}: {
  mode: AuthMode;
  label: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className={`site-page auth-page auth-page--${mode}`}>
      <SiteHeader />
      <div className="auth-body">
        <aside className="story-pane" aria-label="Yomikura story illustration">
          <div className="story-pane-top">
            <span className="story-index">STORY 01 — 読み蔵</span>
            <span className="sticker">物語を、ここから。</span>
          </div>
          <div className="story-art">
            <StoryMangaScene />
            <div className="story-illustration wash" role="img" aria-label="Original manga-style reading illustration in paper tones" />
            <div className="story-illustration sumi" role="img" aria-label="Original manga-style reading illustration in dark tones" />
            <span className="art-halo" aria-hidden="true" />
            <span className="art-caption" lang="ja">一緒に、読もう。</span>
          </div>
          <div className="story-pane-copy">
            <span className="eyebrow"><Sparkles size={14} /> YOUR STORIES, YOUR SPACE</span>
            <h2>Find a world <em>between the pages.</em></h2>
            <p>Read, collect, and connect through manga and light novels. Every great story deserves a home.</p>
            <div className="story-features">
              {adornments.map(({ icon: Icon, title, caption }) => (
                <div key={title}><Icon size={19}/><span><strong>{title}</strong><small>{caption}</small></span></div>
              ))}
            </div>
          </div>
          <span className="story-pane-number">01 — 物語</span>
        </aside>

        <main className="auth-workspace">
          <div className="auth-ambient sakura-ambient" aria-hidden="true" />
          <div className="auth-ambient halftone-ambient" aria-hidden="true" />
          <div className="auth-topline">
            <Link href="/explore" className="back-link"><ArrowLeft size={16} /> Back to explore</Link>
            <span className="preview-chip">DESIGN PREVIEW · v0.1</span>
          </div>
          <section className="paper-card" aria-labelledby="auth-title">
            <div className="paper-edge edge-nw" /><div className="paper-edge edge-se" />
            <div className="paper-label"><ScrollText size={15} /> {label} <span lang="ja">・ 読み蔵</span></div>
            <span className="brush-hatch" aria-hidden="true" />
            <h1 id="auth-title">{title}</h1>
            <p className="auth-subtitle">{subtitle}</p>
            {children}
          </section>
          {mode !== "author" && <p className="auth-trust">Preview interface · No credentials are transmitted or saved.</p>}
        </main>
      </div>
      <div className="ym-home ym-auth-footer-skin"><CatalogFooter/></div>
    </div>
  );
}
