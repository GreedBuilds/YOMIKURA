"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpenText, Sparkles } from "lucide-react";
import { CatalogHeader, CatalogFooter } from "@/components/catalog-navigation";

type Section = {
  slug: string;
  title: string;
  jp: string;
  eyebrow: string;
  heading: string;
  body: string;
  note: string;
};

export function InfoPreview({ section }: { section: Section }) {
  const [query, setQuery] = useState("");
  return (
    <div className="ym-home ym-info-page">
      <CatalogHeader search={query} onSearchChange={setQuery}/>
      <main className="ym-info-main">
        <div className="ym-info-inner">
          <nav className="ym-info-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Yomikura</Link><span aria-hidden="true">/</span><span aria-current="page">{section.title}</span>
          </nav>
          <section className="ym-info-hero" aria-labelledby="ym-info-title">
            <div className="ym-info-hero-art" aria-hidden="true"/>
            <div className="ym-info-copy">
              <div className="ym-info-symbol"><BookOpenText size={22}/><Sparkles size={16}/></div>
              <span className="ym-info-eyebrow">{section.eyebrow}</span>
              <h1 id="ym-info-title">{section.title}<small lang="ja">{section.jp}</small></h1>
              <h2>{section.heading}</h2>
              <p>{section.body}</p>
              <div className="ym-info-status" role="status">
                <span className="ym-info-status-mark" aria-hidden="true"/>
                <div><strong>Page in preparation</strong><span>{section.note}</span></div>
              </div>
              <div className="ym-info-actions">
                <Link href="/" className="ym-info-home"><ArrowLeft size={16}/> Return to Yomikura</Link>
                <Link href="/explore" className="ym-info-explore">Browse Titles <ArrowRight size={16}/></Link>
              </div>
            </div>
          </section>
        </div>
      </main>
      <CatalogFooter/>
    </div>
  );
}
