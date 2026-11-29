"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight, BookOpenText, Bookmark, Check, ChevronLeft, ChevronRight,
  ChevronDown, Clock3, Compass, LibraryBig, Maximize2, Minimize2, Minus, PanelLeft, Play, Plus, Search, Sparkles, Type,
} from "lucide-react";
import { useAccount } from "@/lib/auth/use-account";
import { RolePreviewHeader, RolePreviewFooter, ReturnToYomikura } from "@/components/preview/role-preview-shell";
import { RoleMobileBottomNav, useMobileWorkspaceMenu } from "@/components/preview/role-mobile-navigation";
import { BrandMark } from "@/components/brand-mark";
import { ReaderSakugaVFX } from "@/components/preview/reader-sakuga-vfx";
import { books, type Book } from "@/lib/catalog-preview";
import "../role-preview.css";
import "../mobile-role.css";

type Area = "home" | "library" | "reading" | "history";
type Format = "manga" | "novel";
const sampleShelf = [books[5], books[1], books[2], books[0], books[7], books[8]];
const progressTitles = [books[5], books[2], books[1], books[0]];
// Fictional Reader preview dates. Real timestamps require a connected reading backend.
const sampleHistoryDates:Record<string,{started:string;lastRead:string;startedISO:string;lastReadISO:string}> = {
  sakura:{started:"Nov 16, 2026",lastRead:"Nov 22, 2026",startedISO:"2026-11-16",lastReadISO:"2026-11-22"},
  school:{started:"Nov 15, 2026",lastRead:"Nov 21, 2026",startedISO:"2026-11-15",lastReadISO:"2026-11-21"},
  echo:{started:"Nov 12, 2026",lastRead:"Nov 19, 2026",startedISO:"2026-11-12",lastReadISO:"2026-11-19"},
  night:{started:"Nov 10, 2026",lastRead:"Nov 22, 2026",startedISO:"2026-11-10",lastReadISO:"2026-11-22"}
};
const LIBRARY_PAGE_SIZE = 4;
const HISTORY_PAGE_SIZE = 2;
// UI-only blurbs for the fictional Reader catalog; not publisher descriptions.
const librarySynopses: Record<string,string> = {
  sakura: "A forgotten library beneath falling blossoms holds a promise no one remembers making.",
  echo: "A sealed reading room hides the last trace of a world written out of memory.",
  school: "One school festival brings two unfinished conversations back into the light.",
  night: "An oath beneath the moon draws a reluctant guardian into an unseen conflict.",
  summer: "Letters from a quiet seaside summer reconnect two friends across the years.",
  moonlit: "A mysterious pact begins to unravel as secrets surface beneath the moon."
};

/**
 * The old ranked cover strips contain permanently drawn # badges and black
 * frame bars. Reader previews use clean, full-frame Yomikura concept art
 * instead. These are display crops only: no nonuniform image scaling.
 * This mapping remains Reader-only; other role and landing art is untouched.
 */
const readerCoverArt: Record<string,{src:string;position:string}> = {
  sakura: {src:"/art/yomikura-hero-light.webp", position:"83% 44%"},
  echo: {src:"/art/auth-washi.webp", position:"55% 49%"},
  school: {src:"/art/home-hero-light.webp", position:"83% 47%"},
  night: {src:"/art/yomikura-hero-dark.webp", position:"82% 44%"},
  summer: {src:"/art/auth-scenery-sakura.webp", position:"50% 44%"},
  moonlit: {src:"/art/home-hero-dark.webp", position:"80% 44%"}
};

function Cover({ book, className = "" }: { book: Book; className?: string }) {
  const art=readerCoverArt[book.art] ?? readerCoverArt.sakura;
  return <div className={"rp-cover rp-clean-cover " + className}>
    <Image src={art.src} alt={"Story artwork for " + book.title} fill sizes="(max-width: 630px) 100px, (max-width: 1300px) 130px, 170px" style={{objectFit:"cover",objectPosition:art.position}}/>
  </div>;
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
  const account = useAccount();
  const [area, setArea] = useState<Area>("home");
  const [format, setFormat] = useState<Format>("manga");
  const [page, setPage] = useState(1);
  const [fontSize, setFontSize] = useState(18);
  const [filter, setFilter] = useState<"all" | "manga" | "novel" | "favorites">("all");
  const [libraryPage, setLibraryPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const [readingFullscreen, setReadingFullscreen] = useState(false);
  const [fullscreenFallback, setFullscreenFallback] = useState(false);
  const [chapterMenuOpen, setChapterMenuOpen] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<string[]>(["The Sakura Archive", "Echoes of the Last Library"]);
  const mainRef = useRef<HTMLElement | null>(null);
  const chapterRef = useRef<HTMLElement | null>(null);
  const readerContentRef = useRef<HTMLDivElement | null>(null);
  const chapterPickerRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!chapterMenuOpen) return;
    const closeOutside = (event:PointerEvent) => {
      if (event.target instanceof Node && !chapterPickerRef.current?.contains(event.target)) setChapterMenuOpen(false);
    };
    const closeEscape = (event:KeyboardEvent) => {
      if (event.key === "Escape") setChapterMenuOpen(false);
    };
    document.addEventListener("pointerdown",closeOutside);
    document.addEventListener("keydown",closeEscape);
    return () => {
      document.removeEventListener("pointerdown",closeOutside);
      document.removeEventListener("keydown",closeEscape);
    };
  },[chapterMenuOpen]);
  useEffect(() => {
    const syncFullscreen = () => {
      if (document.fullscreenElement === chapterRef.current) {
        setReadingFullscreen(true);
        setFullscreenFallback(false);
      } else if (!fullscreenFallback) {
        setReadingFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange",syncFullscreen);
    return () => document.removeEventListener("fullscreenchange",syncFullscreen);
  },[fullscreenFallback]);
  useEffect(() => {
    if (!fullscreenFallback) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {document.body.style.overflow = oldOverflow;};
  },[fullscreenFallback]);
  useEffect(() => {
    if (!readingFullscreen) return;
    const handleKeyDown = (event:KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (["INPUT","TEXTAREA","SELECT"].includes(target.tagName) || target.closest(".rp-fullscreen-chapter-picker"))) return;
      if (event.key === "Escape" && fullscreenFallback) {
        setReadingFullscreen(false);
        setFullscreenFallback(false);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        setPage(current => Math.min(readerPages.length,Math.max(1,current+(event.key === "ArrowLeft" ? -1 : 1))));
        setZoom(100);
        readerContentRef.current?.scrollTo({top:0,behavior:"instant"});
      }
    };
    window.addEventListener("keydown",handleKeyDown);
    return () => window.removeEventListener("keydown",handleKeyDown);
  },[readingFullscreen,fullscreenFallback]);
  const enterReadingFullscreen = async () => {
    const stage = chapterRef.current;
    if (!stage) return;
    setChapterMenuOpen(false);
    setZoom(100);
    if (stage.requestFullscreen) {
      try {
        await stage.requestFullscreen();
        setReadingFullscreen(true);
        setFullscreenFallback(false);
        readerContentRef.current?.scrollTo({top:0,behavior:"instant"});
        return;
      } catch {
        // On devices that disallow the native API, use an in-page immersive view.
      }
    }
    setFullscreenFallback(true);
    setReadingFullscreen(true);
    readerContentRef.current?.scrollTo({top:0,behavior:"instant"});
  };
  const exitReadingFullscreen = async () => {
    setChapterMenuOpen(false);
    if (document.fullscreenElement === chapterRef.current) {
      try { await document.exitFullscreen(); } catch { /* Allow closing even if the API fails. */ }
    }
    setReadingFullscreen(false);
    setFullscreenFallback(false);
  };
  const resetScroll = () => {mainRef.current?.scrollTo({top:0,behavior:"instant" as ScrollBehavior});window.scrollTo({top:0,behavior:"instant" as ScrollBehavior});};
  const showArea = (next: Area) => { setArea(next); resetScroll(); };
  const changePage = (next: number) => {
    setPage(Math.min(readerPages.length,Math.max(1,next)));
    setZoom(100);
    setChapterMenuOpen(false);
    requestAnimationFrame(() => {
      if (readingFullscreen) readerContentRef.current?.scrollTo({top:0,behavior:"instant"});
      else chapterRef.current?.scrollIntoView({block:"start",behavior:"instant" as ScrollBehavior});
    });
  };
  const filteredBooks = useMemo(() => sampleShelf.filter(book =>
    (filter === "all" || (filter === "favorites" ? saved.includes(book.title) : filter === "manga" ? book.type === "Manga" : book.type === "Light Novel"))
    && book.title.toLowerCase().includes(query.trim().toLowerCase())
  ), [filter, query, saved]);
  const libraryPageCount = Math.max(1, Math.ceil(filteredBooks.length / LIBRARY_PAGE_SIZE));
  const actualLibraryPage = Math.min(libraryPage, libraryPageCount);
  const currentLibraryBooks = filteredBooks.slice((actualLibraryPage - 1) * LIBRARY_PAGE_SIZE, actualLibraryPage * LIBRARY_PAGE_SIZE);
  const chooseFilter = (next: typeof filter) => {setFilter(next);setLibraryPage(1);};
  const historyPageCount = Math.max(1,Math.ceil(progressTitles.length / HISTORY_PAGE_SIZE));
  const actualHistoryPage = Math.min(historyPage,historyPageCount);
  const visibleHistoryTitles = progressTitles.slice((actualHistoryPage-1)*HISTORY_PAGE_SIZE,actualHistoryPage*HISTORY_PAGE_SIZE);
  const goHistoryPage = (next: number) => {setHistoryPage(Math.min(historyPageCount,Math.max(1,next)));resetScroll();};
  const nav: { id: Area; label: string; Icon: typeof LibraryBig }[] = [
    {id:"home",label:"Overview",Icon:Compass},
    {id:"library",label:"My Library",Icon:LibraryBig},
    {id:"reading",label:"Reading Room",Icon:BookOpenText},
    {id:"history",label:"Reading History",Icon:Clock3}
  ];
  const goRead = (next: Format = "manga") => { setFormat(next); setPage(1); showArea("reading"); };
  const toggleSaved = (title: string) => {setSaved(previous => previous.includes(title) ? previous.filter(item => item !== title) : [...previous,title]);setLibraryPage(1);};

  const { mobileMenuOpen, setMobileMenuOpen, closeMobileMenu } = useMobileWorkspaceMenu();
  return <div className="ym-home ym-role-preview rp-reader">
    <RolePreviewHeader role="reader" mobileMenuOpen={mobileMenuOpen} onMobileMenuToggle={() => setMobileMenuOpen(open => !open)}/>
    <ReaderSakugaVFX/>
    <div className="rp-workspace">
      <button className={"ym-workspace-scrim"+(mobileMenuOpen?" is-open":"")} type="button"
        onClick={closeMobileMenu} aria-label="Close Reader navigation" tabIndex={mobileMenuOpen?0:-1}/>
      <aside id="reader-mobile-navigation" className={"rp-sidebar"+(mobileMenuOpen?" is-mobile-open":"")} aria-label="Reader navigation">
        <div className="rp-sidebar-label">READER SPACE <span lang="ja">読書室</span></div>
        <div className="rp-profile"><div className="rp-avatar"><BookOpenText size={22}/></div><div><strong>{account?.user.name || account?.user.email || "Reader"}</strong><small>Your reading space</small></div><span className="rp-profile-dot"/></div>
        <div className="rp-sidebar-section">YOUR SPACE</div>
        <nav className="rp-side-links">
          {nav.map(({id,label,Icon}) => <button type="button" key={id} className={area === id ? "is-active" : ""} aria-current={area === id ? "page" : undefined} onClick={() => {showArea(id);closeMobileMenu();}}><Icon size={18}/><span>{label}</span>{area === id && <span className="rp-active-pip"/>}</button>)}
          <ReturnToYomikura/>
        </nav>
        <div className="rp-sidebar-bottom">
          <span className="rp-sidebar-mini-art" aria-hidden="true"/>
          <strong>Stories stay with you.</strong>
          <small>Your library, a chapter at a time.</small>
        </div>
      </aside>
      <main className="rp-main" ref={mainRef}>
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
            <section className="rp-panel rp-discovery" aria-label="Discover more stories">
              <span className="rp-discovery-scene" aria-hidden="true"/>
              <span className="rp-discovery-wave" aria-hidden="true"/>
              <div className="rp-discovery-content">
                <span className="rp-discovery-symbol"><Sparkles size={26}/></span>
                <span className="rp-eyebrow">CURATED FOR YOUR SHELF</span>
                <h3>Find your next<br/><em>favorite world.</em></h3>
                <p>Explore sample manga and light novel titles from the Yomikura collection.</p>
                <button className="rp-secondary" type="button" onClick={() => showArea("library")}>Explore the shelf <ArrowRight size={16}/></button>
              </div>
            </section>
          </div>
        </>}

        {area === "library" && <>
          <div className="rp-heading rp-heading-inline"><div><span className="rp-eyebrow">YOUR COLLECTION · 本棚</span><h1>My Library</h1><p>A quiet place for all your stories. These titles are sample entries.</p></div><span className="rp-heading-stamp">本</span></div>
          <div className="rp-library-toolbar">
            <div className="rp-tabgroup" role="group" aria-label="Filter by format">
              {(["all","manga","novel","favorites"] as const).map(v => <button key={v} type="button" aria-pressed={filter === v} className={filter === v ? "is-selected" : ""} onClick={() => chooseFilter(v)}>{v === "all" ? "All titles" : v === "manga" ? "Manga" : v === "novel" ? "Light Novels" : "Favorites (" + saved.length + ")"}</button>)}
            </div>
            <label className="rp-search"><Search size={16}/><input value={query} onChange={e => {setQuery(e.target.value);setLibraryPage(1);}} placeholder="Search your shelf..." aria-label="Search sample books"/></label>
          </div>
          <div className="rp-library-grid">{currentLibraryBooks.map(book => {
            const inProgress = progressTitles.some(entry => entry.title === book.title);
            return <article className="rp-library-card" key={book.title}>
              <Cover book={book}/>
              <div className="rp-library-info">
                <small>{book.type} · {book.tags.join(" / ")}</small>
                <h3>{book.title}</h3>
                <p lang="ja" className="rp-library-jp">{book.jp}</p>
                <p className="rp-library-synopsis">{librarySynopses[book.art] ?? "Discover a new story in the Yomikura collection."}</p>
                {inProgress && <div className="rp-progress-rail rp-library-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={book.progress} aria-label={book.title + " reading progress"}>
                  <div><span>{book.chapter.split(" — ")[0]} <span aria-hidden="true">·</span> In Progress</span><strong>{book.progress}%</strong></div>
                  <i aria-hidden="true"><b style={{width:book.progress + "%"}}/></i>
                </div>}
                <div className="rp-library-actions">
                  <button type="button" className="rp-secondary" onClick={() => goRead(book.type === "Manga" ? "manga" : "novel")}>{inProgress ? "Continue Reading" : "Start Reading"} <ArrowRight size={15}/></button>
                  <button className="rp-icon-btn" type="button" aria-label={(saved.includes(book.title) ? "Remove saved " : "Save ") + book.title} aria-pressed={saved.includes(book.title)} onClick={() => toggleSaved(book.title)}>{saved.includes(book.title) ? <Check size={18}/> : <Bookmark size={18}/>}</button>
                </div>
              </div>
            </article>;
          })}</div>
          {filteredBooks.length === 0 && <div className="rp-empty">No titles match this filter or search. Save a title to add it to Favorites.</div>}
          {filteredBooks.length > 0 && <nav className="rp-library-pagination" aria-label="My Library pages">
            <span>Showing {(actualLibraryPage-1)*LIBRARY_PAGE_SIZE+1}–{Math.min(actualLibraryPage*LIBRARY_PAGE_SIZE,filteredBooks.length)} of {filteredBooks.length} titles</span>
            <div className="rp-library-page-controls">
              <button type="button" disabled={actualLibraryPage===1} onClick={()=>setLibraryPage(p=>Math.max(1,p-1))}><ChevronLeft size={15}/> Previous</button>
              {Array.from({length:libraryPageCount},(_,i)=>i+1).map(n=><button key={n} type="button" className={n===actualLibraryPage?"is-current":""} aria-current={n===actualLibraryPage?"page":undefined} aria-label={"Go to library page "+n} onClick={()=>setLibraryPage(n)}>{n}</button>)}
              <button type="button" disabled={actualLibraryPage===libraryPageCount} onClick={()=>setLibraryPage(p=>Math.min(libraryPageCount,p+1))}>Next <ChevronRight size={15}/></button>
            </div>
          </nav>}
        </>}

        {area === "reading" && <>
          <div className="rp-heading rp-heading-inline"><div><span className="rp-eyebrow">READING ROOM · 閲覧室</span><h1>Your reading room</h1><p>Try both layouts without logging in or saving anything.</p></div><span className="rp-heading-stamp">読</span></div>
          <div className="rp-reading-toolbar">
            <div className="rp-tabgroup" role="group" aria-label="Choose reading mode">
              <button type="button" aria-pressed={format === "manga"} className={format === "manga" ? "is-selected" : ""} onClick={() => {setFormat("manga");setPage(1)}}><PanelLeft size={16}/> Manga</button>
              <button type="button" aria-pressed={format === "novel"} className={format === "novel" ? "is-selected" : ""} onClick={() => {setFormat("novel");setPage(1)}}><Type size={16}/> Light Novel</button>
            </div>
            <div className="rp-reader-tools">{format === "novel" && <><button type="button" className="rp-icon-btn" aria-label="Smaller text" disabled={fontSize<=15} onClick={() => setFontSize(x=>Math.max(15,x-1))}><Type size={15}/>−</button><button type="button" className="rp-icon-btn" aria-label="Larger text" disabled={fontSize>=24} onClick={() => setFontSize(x=>Math.min(24,x+1))}><Type size={18}/>+</button></>}<button type="button" className="rp-secondary rp-enter-fullscreen" onClick={enterReadingFullscreen}><Maximize2 size={16}/> Fullscreen Reader</button></div>
          </div>
          <div className="rp-reading-layout">
            <section className={"rp-chapter-stage"+(fullscreenFallback ? " rp-fullscreen-fallback" : "")} ref={chapterRef}>
              {readingFullscreen && <div className="rp-fullscreen-toolbar" role="toolbar" aria-label="Fullscreen reader controls">
                <div className="rp-fullscreen-story">
                  <span className="ym-brand-icon rp-fullscreen-story-brand" aria-hidden="true"><BrandMark size={38}/></span>
                  <span><strong>{format === "manga" ? "The Sakura Archive" : "Echoes of the Last Library"}</strong><small>{format === "manga" ? "Manga" : "Light Novel"} · Chapter {format === "manga" ? page+41 : page+6}</small></span>
                </div>
                <nav className="rp-fullscreen-navigation" aria-label="Chapter navigation">
                  <div className="rp-fullscreen-chapter-picker" ref={chapterPickerRef}>
                    <span className="rp-chapter-picker-label">Choose chapter</span>
                    <button type="button" className="rp-chapter-picker-trigger" aria-label="Choose chapter" aria-haspopup="listbox" aria-expanded={chapterMenuOpen} aria-controls="rp-chapter-options" onClick={() => setChapterMenuOpen(open => !open)}>
                      <span>{format === "manga" ? page+41 : page+6} · {readerPages[page-1].name}</span>
                      <ChevronDown size={17} aria-hidden="true"/>
                    </button>
                    {chapterMenuOpen && <div className="rp-chapter-options" id="rp-chapter-options" role="listbox" aria-label="Available chapters">
                      {readerPages.map((chapter,index) => <button type="button" role="option" aria-selected={page === index+1} className={page === index+1 ? "is-current" : ""} key={chapter.name} onClick={() => changePage(index+1)}>
                        <span>{format === "manga" ? index+42 : index+7} · {chapter.name}</span>
                        {page === index+1 && <Check size={15} aria-hidden="true"/>}
                      </button>)}
                    </div>}
                  </div>
                </nav>
                <div className="rp-fullscreen-actions">
                {format === "manga" && <div className="rp-fullscreen-zoom" role="group" aria-label="Manga zoom controls">
                  <span>Zoom</span>
                  <button type="button" aria-label="Zoom out" disabled={zoom <= 70} onClick={() => setZoom(value => Math.max(70,value-10))}><Minus size={15}/></button>
                  <button type="button" className="rp-zoom-percent" aria-label="Reset zoom to 100 percent" title="Reset zoom to 100%" onClick={() => setZoom(100)}>{zoom}%</button>
                  <button type="button" aria-label="Zoom in" disabled={zoom >= 100} onClick={() => setZoom(value => Math.min(100,value+10))}><Plus size={15}/></button>
                </div>}
                <button type="button" className="rp-fullscreen-exit" onClick={exitReadingFullscreen} aria-label="Exit fullscreen"><Minimize2 size={17}/><span>Exit Fullscreen</span></button>
                </div>
              </div>}
              <div className="rp-reader-content-scroll" ref={readerContentRef}>
              <div className="rp-chapter-head"><div><small>{format === "manga" ? "MANGA · CHAPTER "+(41+page) : "LIGHT NOVEL · VOL. 2 · CHAPTER "+(6+page)}</small><h2>{format === "manga" ? "The Sakura Archive" : "Echoes of the Last Library"}</h2><p>{readerPages[page-1].name}</p></div><Bookmark size={21}/></div>
              {format === "manga" ? <div className="rp-manga-zoom-stage">
              <div className="rp-manga-page" style={readingFullscreen ? {width:zoom+"%"} : undefined}>
                <div className="rp-manga-viewport" aria-label="Manga page; scroll horizontally when zoomed">
                  <div key={"manga-"+page} className="rp-manga-art">
                    <Image src="/art/auth-manga-single-spread.webp" alt="Yomikura Sakura Archive manga concept art" width={1200} height={800} sizes="(max-width: 800px) 100vw, 80vw" style={{display:"block",width:"100%",height:"auto"}}/>
                  </div>
                </div>
                <div className="rp-manga-bottom"><strong lang="ja">物語を、ここから。</strong><span>Original Yomikura concept art · page {page}</span></div>
              </div>
              </div>
              : <div className="rp-novel-page" style={{fontSize:fontSize + "px"}}><div className="rp-novel-ornament">✿</div><small>CHAPTER {String(page).padStart(2,"0")}</small><h3>{readerPages[page-1].name}</h3><p className="rp-novel-lead">{readerPages[page-1].lead}</p><p>{readerPages[page-1].body}</p><p>And, somewhere beyond the window, another story was beginning.</p><div className="rp-novel-flourish">＊ ＊ ＊</div></div>}
              <div className="rp-page-controls"><button type="button" disabled={page<=1} onClick={() => changePage(page-1)}><ChevronLeft size={17}/> Previous chapter</button><span>Chapter {page} of {readerPages.length}</span><button type="button" disabled={page>=readerPages.length} onClick={() => changePage(page+1)}>Next chapter <ChevronRight size={17}/></button></div>
              </div>
            </section>
            <aside className="rp-panel rp-chapter-aside"><span className="rp-eyebrow">CURRENT STORY</span><Cover book={format === "manga" ? books[5] : books[1]}/><h3>{format === "manga" ? "The Sakura Archive" : "Echoes of the Last Library"}</h3><p>{format === "manga" ? "Romance · Fantasy" : "Fantasy · Adventure"}</p><div className="rp-chapters-list"><strong>Chapter list</strong>{readerPages.map((ch,i)=><button type="button" key={ch.name} className={page===i+1 ? "is-selected" : ""} onClick={() => changePage(i+1)}><span>{String(format==="manga"?42+i:7+i).padStart(2,"0")}</span>{ch.name}</button>)}</div><small>All reading content is illustrative. Nothing is stored.</small></aside>
          </div>
        </>}

        {area === "history" && <>
          <div className="rp-heading rp-heading-inline"><div><span className="rp-eyebrow">READING HISTORY · 履歴</span><h1>Where you left off</h1><p>Illustrative reading progress for UI review.</p></div><span className="rp-heading-stamp">栞</span></div>
          <div className="rp-history-list">{visibleHistoryTitles.map(book => {
            const dates = sampleHistoryDates[book.art] ?? sampleHistoryDates.sakura;
            return <div className="rp-history-card" key={book.title}>
              <Cover book={book}/>
              <div className="rp-history-body">
                <div className="rp-history-primary">
                  <small>{book.type}</small>
                  <h3>{book.title}</h3>
                  <p>{book.chapter}</p>
                  <div className="rp-progress-rail"><div><span>Sample progress</span><strong>{book.progress}%</strong></div><i><b style={{width:book.progress + "%"}}/></i></div>
                </div>
                <dl className="rp-history-dates" aria-label={"Reading history dates for " + book.title}>
                  <div><dt>Date Started</dt><dd><time dateTime={dates.startedISO}>{dates.started}</time></dd></div>
                  <div><dt>Last Read</dt><dd><time dateTime={dates.lastReadISO}>{dates.lastRead}</time></dd></div>
                  <div><dt>Date Finished</dt><dd>Not yet completed</dd></div>
                  <div><dt>Reading Status</dt><dd><span className="rp-history-status">In Progress</span></dd></div>
                </dl>
              </div>
              <button className="rp-secondary" type="button" onClick={()=>goRead(book.type==="Manga"?"manga":"novel")}>Continue <ArrowRight size={16}/></button>
            </div>;
          })}</div>
          {progressTitles.length > HISTORY_PAGE_SIZE && <nav className="rp-library-pagination" aria-label="Reading History pages">
            <span>Showing {(actualHistoryPage-1)*HISTORY_PAGE_SIZE+1}–{Math.min(actualHistoryPage*HISTORY_PAGE_SIZE,progressTitles.length)} of {progressTitles.length} reading entries</span>
            <div className="rp-library-page-controls">
              <button type="button" disabled={actualHistoryPage===1} onClick={()=>goHistoryPage(actualHistoryPage-1)}><ChevronLeft size={15}/> Previous</button>
              {Array.from({length:historyPageCount},(_,i)=>i+1).map(n=><button type="button" key={n} className={n===actualHistoryPage?"is-current":""} aria-current={n===actualHistoryPage?"page":undefined} aria-label={"Go to Reading History page "+n} onClick={()=>goHistoryPage(n)}>{n}</button>)}
              <button type="button" disabled={actualHistoryPage===historyPageCount} onClick={()=>goHistoryPage(actualHistoryPage+1)}>Next <ChevronRight size={15}/></button>
            </div>
          </nav>}
        </>}

        <div className="rp-reader-endnote"><BookOpenText size={14} aria-hidden="true"/><span>The stories you return to, all in one place.</span></div>
      </main>
    </div>
    <RoleMobileBottomNav role="reader" active={area} onSelect={id => {showArea(id as Area);closeMobileMenu();}} onMore={() => setMobileMenuOpen(true)}/>
    <RolePreviewFooter role="reader"/>
  </div>;
}
