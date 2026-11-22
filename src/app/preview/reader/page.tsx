"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowRight, BookOpenText, Bookmark, Check, ChevronLeft, ChevronRight,
  Clock3, Compass, Heart, LibraryBig, PanelLeft, Play, Search,
  Settings2, SlidersHorizontal, Sparkles, Star, TrendingUp, Type,
} from "lucide-react";
import { RolePreviewHeader, RolePreviewFooter } from "@/components/preview/role-preview-shell";
import { books, type Book } from "@/lib/catalog-preview";
import "../role-preview.css";

type Area = "home" | "library" | "reading" | "history" | "settings";
type Format = "manga" | "novel";
const sampleShelf = [books[5], books[1], books[2], books[0], books[7], books[8]];
const progressTitles = [books[5], books[2], books[1], books[0]];

function Cover({ book, className = "" }: { book: Book; className?: string }) {
  return <div className={"rp-cover rp-cover--" + book.art + " " + className} role="img" aria-label={"Cover illustration: " + book.title}/>;
}

const readerPages = [
  {
    name: "The Promise",
    lead: "The library opened only when the last petals had fallen.",
    body: "At the edge of the old city stood a reading room that no map remembered. Its windows glowed after sunset, although nobody had entered for years. On the steps, a single book waited beneath the cherry blossoms."
  },
  {
    name: "A Letter in Spring",
    lead: "Between its pages was a letter addressed to tomorrow.",
    body: "She turned the paper carefully. The handwriting was unfamiliar, but the place it described felt like a memory she had not yet made. Outside, the wind carried a quiet promise through the courtyard."
  },
  {
    name: "The Unwritten Page",
    lead: "Some stories begin the moment someone chooses to read them.",
    body: "The final page was empty. As the lanterns flickered, a new line appeared in the margin: Every ending is another place to begin."
  }
];

export default function ReaderPreview() {
  const [area, setArea] = useState<Area>("home");
  const [format, setFormat] = useState<Format>("manga");
  const [page, setPage] = useState(1);
  const [fontSize, setFontSize] = useState(18);
  const [filter, setFilter] = useState<"all" | "manga" | "novel">("all");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<string[]>(["The Sakura Archive", "Echoes of the Last Library"]);
  const [compact, setCompact] = useState(false);
  const chapterRef = useRef<HTMLElement | null>(null);
  const resetScroll = () => window.scrollTo({top:0,behavior:"instant" as ScrollBehavior});
  const showArea = (next: Area) => { setArea(next); resetScroll(); };
  const changePage = (next: number) => {
    setPage(Math.min(3,Math.max(1,next)));
    requestAnimationFrame(() => chapterRef.current?.scrollIntoView({block:"start",behavior:"instant" as ScrollBehavior}));
  };
  const filteredBooks = useMemo(
    () => sampleShelf.filter(book => (filter === "all" || (filter === "manga" ? book.type === "Manga" : book.type === "Light Novel")) && book.title.toLowerCase().includes(query.toLowerCase())),
    [filter, query]
  );
  const nav: { id: Area; label: string; Icon: typeof LibraryBig }[] = [
    {id:"home",label:"Overview",Icon:Compass},
    {id:"library",label:"My Library",Icon:LibraryBig},
    {id:"reading",label:"Reading Room",Icon:BookOpenText},
    {id:"history",label:"Reading History",Icon:Clock3},
    {id:"settings",label:"Preferences",Icon:Settings2}
  ];
  const goRead = (next: Format = "manga") => { setFormat(next); setPage(1); showArea("reading"); };
  const toggleSaved = (title: string) => setSaved(previous => previous.includes(title) ? previous.filter(item => item !== title) : [...previous,title]);

  return <div className={"ym-home ym-role-preview" + (compact ? " rp-compact" : "")}>
    <RolePreviewHeader role="reader"/>
    <div className="rp-workspace">
      <aside className="rp-sidebar" aria-label="Reader navigation">
        <div className="rp-sidebar-label">READER SPACE <span lang="ja">読書室</span></div>
        <div className="rp-profile"><div className="rp-avatar"><BookOpenText size={22}/></div><div><strong>Guest Reader</strong><small>Design preview profile</small></div><span className="rp-profile-dot"/></div>
        <div className="rp-sidebar-section">YOUR SPACE</div>
        <nav className="rp-side-links">
          {nav.map(({id,label,Icon}) => <button type="button" key={id} className={area === id ? "is-active" : ""} aria-current={area === id ? "page" : undefined} onClick={() => showArea(id)}><Icon size={18}/><span>{label}</span>{area === id && <span className="rp-active-pip"/>}</button>)}
        </nav>
        <div className="rp-sidebar-bottom">
          <span className="rp-sidebar-mini-art" aria-hidden="true"/>
          <strong>Stories stay with you.</strong>
          <small>Your library, a chapter at a time.</small>
          <span className="rp-preview-annotation">DEMO · NO SIGN-IN</span>
        </div>
      </aside>
      <main className="rp-main">
        {area === "home" && <>
          <div className="rp-heading"><div><span className="rp-eyebrow">YOUR PERSONAL LIBRARY <span lang="ja">· 私の本棚</span></span><h1>A little more story,<br/><em>every day.</em></h1><p>Pick up where you left off. Your next chapter is waiting.</p></div><span className="rp-heading-stamp">読</span></div>
          <section className="rp-reader-hero">
            <div className="rp-reader-hero-copy">
              <span className="rp-pill rp-pill-rose"><Sparkles size={13}/> CONTINUE READING</span>
              <span className="rp-hero-jp" lang="ja">桜のアーカイブ</span>
              <h2>The Sakura<br/>Archive</h2>
              <p>Ch. 42 — The Promise at the Old Library</p>
              <div className="rp-progress-rail"><div><span>Reading progress</span><strong>72%</strong></div><i><b style={{width:"72%"}}/></i></div>
              <button type="button" className="rp-primary" onClick={() => goRead("manga")}><Play size={15} fill="currentColor"/> Continue chapter <ArrowRight size={17}/></button>
            </div>
            <div className="rp-reader-hero-art" role="img" aria-label="Sakura Archive original story artwork"/>
          </section>
          <div className="rp-stat-row">
            <div className="rp-stat"><BookOpenText size={19}/><div><strong>04</strong><span>In progress</span></div></div>
            <div className="rp-stat"><Bookmark size={19}/><div><strong>{String(saved.length).padStart(2,"0")}</strong><span>Saved titles</span></div></div>
            <div className="rp-stat"><Clock3 size={19}/><div><strong>08</strong><span>Chapters explored</span></div></div>
          </div>
          <div className="rp-section-title"><div><span className="rp-section-icon"><LibraryBig size={21}/></span><h2>From your shelf <small lang="ja">本棚</small></h2></div><button type="button" className="rp-textlink" onClick={() => showArea("library")}>View library <ArrowRight size={16}/></button></div>
          <div className="rp-shelf-grid">
            {sampleShelf.slice(0,4).map(book => <button type="button" className="rp-shelf-card" key={book.title} onClick={() => goRead(book.type === "Manga" ? "manga" : "novel")}><Cover book={book}/><span className="rp-shelf-meta"><small>{book.type}</small><strong>{book.title}</strong><span>{book.chapter}</span></span><ArrowRight size={15} className="rp-shelf-arrow"/></button>)}
          </div>
          <div className="rp-bottom-two">
            <section className="rp-panel rp-queue"><div className="rp-panel-top"><h3>Currently reading <span lang="ja">続きを読む</span></h3><button className="rp-textlink" type="button" onClick={() => showArea("history")}>History <ArrowRight size={15}/></button></div>
              {progressTitles.slice(0,3).map(book => <button className="rp-queue-row" key={book.title} type="button" onClick={() => goRead(book.type === "Manga" ? "manga" : "novel")}><Cover book={book}/><span><strong>{book.title}</strong><small>{book.chapter}</small><i className="rp-mini-progress"><b style={{width:book.progress + "%"}}/></i></span><em>{book.progress}%</em></button>)}
            </section>
            <section className="rp-panel rp-discovery"><span className="rp-discovery-symbol"><Sparkles size={26}/></span><span className="rp-eyebrow">CURATED FOR YOUR SHELF</span><h3>Find your next<br/><em>favorite world.</em></h3><p>Explore sample manga and light novel titles from the Yomikura collection.</p><button className="rp-secondary" type="button" onClick={() => showArea("library")}>Explore the shelf <ArrowRight size={16}/></button></section>
          </div>
        </>}

        {area === "library" && <>
          <div className="rp-heading rp-heading-inline"><div><span className="rp-eyebrow">YOUR COLLECTION · 本棚</span><h1>My Library</h1><p>A quiet place for all your stories. These titles are sample entries.</p></div><span className="rp-heading-stamp">本</span></div>
          <div className="rp-library-toolbar">
            <div className="rp-tabgroup" role="group" aria-label="Filter by format">
              {(["all","manga","novel"] as const).map(v => <button key={v} type="button" aria-pressed={filter === v} className={filter === v ? "is-selected" : ""} onClick={() => setFilter(v)}>{v === "all" ? "All titles" : v === "manga" ? "Manga" : "Light Novels"}</button>)}
            </div>
            <label className="rp-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search your shelf..." aria-label="Search sample books"/></label>
          </div>
          <div className="rp-library-grid">{filteredBooks.map(book => <article className="rp-library-card" key={book.title}><Cover book={book}/><div className="rp-library-info"><small>{book.type} · {book.tags.join(" / ")}</small><h3>{book.title}</h3><p lang="ja">{book.jp}</p><div className="rp-library-actions"><button type="button" className="rp-secondary" onClick={() => goRead(book.type === "Manga" ? "manga" : "novel")}>Read preview <ArrowRight size={15}/></button><button className="rp-icon-btn" type="button" aria-label={(saved.includes(book.title) ? "Remove saved " : "Save ") + book.title} aria-pressed={saved.includes(book.title)} onClick={() => toggleSaved(book.title)}>{saved.includes(book.title) ? <Check size={18}/> : <Bookmark size={18}/>}</button></div></div></article>)}</div>
          {filteredBooks.length === 0 && <div className="rp-empty">No sample titles match your search.</div>}
        </>}

        {area === "reading" && <>
          <div className="rp-heading rp-heading-inline"><div><span className="rp-eyebrow">READING ROOM · 閲覧室</span><h1>Your reading room</h1><p>Try both layouts without logging in or saving anything.</p></div><span className="rp-heading-stamp">読</span></div>
          <div className="rp-reading-toolbar">
            <div className="rp-tabgroup" role="group" aria-label="Choose reading mode">
              <button type="button" aria-pressed={format === "manga"} className={format === "manga" ? "is-selected" : ""} onClick={() => {setFormat("manga");setPage(1)}}><PanelLeft size={16}/> Manga</button>
              <button type="button" aria-pressed={format === "novel"} className={format === "novel" ? "is-selected" : ""} onClick={() => {setFormat("novel");setPage(1)}}><Type size={16}/> Light Novel</button>
            </div>
            <div className="rp-reader-tools">{format === "novel" && <><button type="button" className="rp-icon-btn" aria-label="Smaller text" disabled={fontSize<=15} onClick={() => setFontSize(x=>Math.max(15,x-1))}><Type size={15}/>−</button><button type="button" className="rp-icon-btn" aria-label="Larger text" disabled={fontSize>=24} onClick={() => setFontSize(x=>Math.min(24,x+1))}><Type size={18}/>+</button></>}<span className="rp-pill">PREVIEW ONLY</span></div>
          </div>
          <div className="rp-reading-layout">
            <section className="rp-chapter-stage" ref={chapterRef}>
              <div className="rp-chapter-head"><div><small>{format === "manga" ? "MANGA · CHAPTER 42" : "LIGHT NOVEL · VOLUME 01"}</small><h2>{format === "manga" ? "The Sakura Archive" : "Echoes of the Last Library"}</h2><p>{readerPages[page-1].name}</p></div><Bookmark size={21}/></div>
              {format === "manga" ? <div className="rp-manga-page"><div className="rp-manga-art" role="img" aria-label="Sample Sakura story illustration"/><div className="rp-manga-bottom"><strong lang="ja">物語を、ここから。</strong><span>Original Yomikura concept art · page {page}</span></div></div>
              : <div className="rp-novel-page" style={{fontSize:fontSize + "px"}}><div className="rp-novel-ornament">✿</div><small>CHAPTER {String(page).padStart(2,"0")}</small><h3>{readerPages[page-1].name}</h3><p className="rp-novel-lead">{readerPages[page-1].lead}</p><p>{readerPages[page-1].body}</p><p>And, somewhere beyond the window, another story was beginning.</p><div className="rp-novel-flourish">＊ ＊ ＊</div></div>}
              <div className="rp-page-controls"><button type="button" disabled={page<=1} onClick={() => changePage(page-1)}><ChevronLeft size={17}/> Previous</button><span>Page {page} of 3</span><button type="button" disabled={page>=3} onClick={() => changePage(page+1)}>Next <ChevronRight size={17}/></button></div>
            </section>
            <aside className="rp-panel rp-chapter-aside"><span className="rp-eyebrow">CURRENT STORY</span><Cover book={format === "manga" ? books[5] : books[1]}/><h3>{format === "manga" ? "The Sakura Archive" : "Echoes of the Last Library"}</h3><p>{format === "manga" ? "Romance · Fantasy" : "Fantasy · Adventure"}</p><div className="rp-chapters-list"><strong>Chapter list</strong>{readerPages.map((ch,i)=><button type="button" key={ch.name} className={page===i+1 ? "is-selected" : ""} onClick={() => changePage(i+1)}><span>{String(i+1).padStart(2,"0")}</span>{ch.name}</button>)}</div><small>All reading content is illustrative. Nothing is stored.</small></aside>
          </div>
        </>}

        {area === "history" && <>
          <div className="rp-heading rp-heading-inline"><div><span className="rp-eyebrow">READING HISTORY · 履歴</span><h1>Where you left off</h1><p>Illustrative reading progress for UI review.</p></div><span className="rp-heading-stamp">栞</span></div>
          <div className="rp-history-list">{progressTitles.map(book => <div className="rp-history-card" key={book.title}><Cover book={book}/><div><small>{book.type}</small><h3>{book.title}</h3><p>{book.chapter}</p><div className="rp-progress-rail"><div><span>Sample progress</span><strong>{book.progress}%</strong></div><i><b style={{width:book.progress + "%"}}/></i></div></div><button className="rp-secondary" type="button" onClick={()=>goRead(book.type==="Manga"?"manga":"novel")}>Continue <ArrowRight size={16}/></button></div>)}</div>
        </>}

        {area === "settings" && <>
          <div className="rp-heading rp-heading-inline"><div><span className="rp-eyebrow">READING PREFERENCES · 設定</span><h1>Make it yours</h1><p>Local preview controls to inspect the reader experience.</p></div><span className="rp-heading-stamp">設</span></div>
          <div className="rp-settings-grid">
            <section className="rp-panel"><div className="rp-settings-icon"><Type size={22}/></div><h2>Reading typography</h2><p>Try different sizes in the Light Novel reading view.</p><label className="rp-range-label" htmlFor="rp-reader-font">Text size <strong>{fontSize}px</strong></label><input id="rp-reader-font" type="range" min="15" max="24" value={fontSize} onChange={e=>setFontSize(Number(e.target.value))}/><button className="rp-secondary" type="button" onClick={()=>goRead("novel")}>Preview typography <ArrowRight size={16}/></button></section>
            <section className="rp-panel"><div className="rp-settings-icon"><SlidersHorizontal size={22}/></div><h2>Layout density</h2><p>Adjust spacing in this demo workspace.</p><div className="rp-tabgroup"><button type="button" aria-pressed={!compact} className={!compact ? "is-selected":""} onClick={()=>setCompact(false)}>Comfortable</button><button type="button" aria-pressed={compact} className={compact?"is-selected":""} onClick={()=>setCompact(true)}>Compact</button></div></section>
            <section className="rp-panel"><div className="rp-settings-icon"><Heart size={22}/></div><h2>Favorite stories</h2><p>{saved.length} titles saved locally for this preview session.</p><button className="rp-secondary" type="button" onClick={()=>setArea("library")}>Manage sample shelf <ArrowRight size={16}/></button></section>
          </div>
        </>}
        <div className="rp-sample-disclaimer"><Sparkles size={14}/> Interactive design preview · Sample stories and progress only · No login required</div>
      </main>
    </div>
    <RolePreviewFooter/>
  </div>;
}
