"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, BookOpen, BookOpenText, BookMarked, Bookmark,
  CheckCircle2, ChevronDown, Compass, FileText, Heart,
  HelpCircle, Layers3, LibraryBig, LockKeyhole, Mail, MessageCircle,
  PenLine, Search, ShieldCheck, Sparkles, Sprout, Target, Users,
  WandSparkles, Zap, Clock3, SlidersHorizontal, MonitorSmartphone,
  Send, Star, ScrollText
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { CatalogHeader, CatalogFooter } from "@/components/catalog-navigation";
import { books } from "@/lib/catalog-preview";

type Section = { slug: string; title: string; jp: string; eyebrow: string; heading: string; body: string; note: string; };

function SectionHeading({ label, title, subtitle, center=false }:{label?:string;title:string;subtitle?:string;center?:boolean}) {
  return <div className={"ym-info-section-title"+(center?" is-centered":"")}>
    {label&&<small>{label}</small>}<h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}
  </div>;
}
function Hero({section, subtitle, description, compact=false, children}:{section:Section;subtitle:string;description:string;compact?:boolean;children?:React.ReactNode}) {
  return <header className={"ym-info-hero"+(compact?" ym-info-hero--compact":"")}>
    <div className="ym-info-hero-art" aria-hidden="true"/>
    <div className="ym-info-hero-ink" aria-hidden="true"/>
    <div className="ym-info-hero-content">
      <div className="ym-info-hero-mark"><BookOpenText size={21}/><Sparkles size={16}/></div>
      <span className="ym-info-eyebrow">{section.eyebrow}</span>
      <h1>{section.title}</h1>
      <span className="ym-info-jp" lang="ja">{section.jp}</span>
      <h2>{subtitle}</h2>
      <p>{description}</p>
      {children&&<div className="ym-info-hero-actions">{children}</div>}
    </div>
  </header>;
}
function ExploreLink({children="Browse Titles"}:{children?:React.ReactNode}) {
  return <Link href="/explore" className="ym-info-btn ym-info-btn--primary">{children}<ArrowRight size={17}/></Link>;
}
function StoryPage({section}:{section:Section}) {
  const principles = [
    {Icon:Layers3,title:"Clarity & Focus",description:"A clean and organized layout that keeps the reading experience simple and distraction-free.",isTorii:false},
    {Icon:null,title:"Japanese Aesthetic",description:"A visual identity inspired by Japanese literature, culture, and traditional atmospheres.",isTorii:true},
    {Icon:Users,title:"Reader-Centered",description:"Thoughtful features and structure designed around what readers need and enjoy.",isTorii:false},
    {Icon:Sprout,title:"Continuous Growth",description:"A platform that evolves with feedback, new ideas, and the growing reading community.",isTorii:false}
  ];
  return <>
    <Hero section={section} subtitle="A reading space shaped by stories." description="Discover the story behind Yomikura, from its Filipino novel roots to a Japanese-inspired reading experience."/>
    <section className="ym-info-story-intro ym-info-split">
      <div className="ym-info-books-scene">
        <img
          className="ym-info-books-approved"
          src="/art/our-story-approved-books-hq.webp"
          alt="Approved Yomikura illustration: a sakura-decorated storybook resting with other books beneath cherry blossoms."
          width={1242}
          height={627}
        />
      </div>
      <div className="ym-info-prose">
        <SectionHeading title="What is Yomikura?"/>
        <p><strong>Yomikura (読み蔵)</strong> is an evolving manga and light novel reading platform designed around discovery, comfortable reading, and keeping stories organized. Its name combines <strong>Yomi</strong> (読み, to read) and <strong>Kura</strong> (蔵, a storehouse or library), expressing the goal of creating a welcoming digital library where stories can be discovered, followed, and appreciated.</p>
      </div>
    </section>
    <section className="ym-info-purpose-grid" aria-label="Purpose and vision">
      <article className="ym-info-feature-tile ym-info-feature-tile--landscape ym-info-purpose-card">
        <div className="ym-info-landscape-heading">
          <Target size={35} aria-hidden="true"/>
          <h3>Our Purpose <small lang="ja">私たちの目的</small></h3>
        </div>
        <p>To provide a focused and comfortable reading experience for manga and light novel enthusiasts through a clean, organized, and reader-friendly platform.</p>
      </article>
      <article className="ym-info-feature-tile ym-info-feature-tile--landscape ym-info-vision-card">
        <div className="ym-info-landscape-heading">
          <Sprout size={35} aria-hidden="true"/>
          <h3>Our Vision <small lang="ja">私たちのビジョン</small></h3>
        </div>
        <p>To become a trusted reading hub for the community — a platform where stories, genres, and readers connect and continue to grow together.</p>
      </article>
    </section>
    <section className="ym-info-origin ym-info-split">
      <div className="ym-info-origin-art" role="img" aria-label="Approved Yomikura artwork showing a cat beside books and a glowing lantern, looking at a moonlit pagoda through a cherry-blossom-framed window" />
      <div className="ym-info-prose">
        <SectionHeading label="FROM FILIPINO NOVELS TO JAPANESE STORYTELLING" title="The Origin of Yomikura"/>
        <p>Yomikura began as <strong>NovelaArchive</strong>, an earlier platform concept focused primarily on Filipino novels. Its goal was to give readers an organized place to discover literary works.</p>
        <p>As the project evolved, its focus shifted toward <strong>Japanese-inspired manga and light novels</strong>. The transition brought a new name, a distinct visual identity, and a more immersive reading interface.</p>
        <p>The content focus changed, but the original intention remained: build a space where stories are easy to discover, follow, and enjoy.</p>
      </div>
    </section>
    <section className="ym-info-philosophy" aria-labelledby="ym-philosophy-title">
      <header className="ym-info-philosophy-heading">
        <h2 id="ym-philosophy-title">Our Design Philosophy</h2>
        <div className="ym-info-philosophy-ornament">
          <span className="ym-info-philosophy-rule" aria-hidden="true"/>
          <div className="ym-info-philosophy-jp" lang="ja">デザインの考え方<span className="ym-info-philosophy-diamond" aria-hidden="true"/></div>
          <span className="ym-info-philosophy-rule" aria-hidden="true"/>
        </div>
      </header>
      <div className="ym-info-four-grid">{principles.map(({Icon,title,description,isTorii})=>
        <article className="ym-info-feature-tile ym-info-feature-tile--center" key={title}>
          {isTorii
            ? <svg className="ym-info-torii" viewBox="0 0 48 48" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 10 Q24 16 44 10 L42.5 15 Q24 21 5.5 15Z" stroke="none" fill="currentColor"/>
                <path d="M8 21H40M13 26H35M15.5 21V43M32.5 21V43M13 43H19M29 43H35"/>
              </svg>
            : Icon ? <Icon size={33} aria-hidden="true"/> : null}
          <h3>{title}</h3>
          <p>{description}</p>
        </article>
      )}</div>
    </section>
    <section className="ym-info-story-cta">
      <h2>A Home for Readers</h2>
      <p>More than just a platform, Yomikura is a growing library of stories built for readers, by readers.</p>
      <div className="ym-info-cta-actions">
        <Link href="/explore" className="ym-info-btn ym-info-btn--outline ym-info-cta-browse">Browse Titles <ArrowRight size={16}/></Link>
        <Link href="/info/platform-overview" className="ym-info-btn ym-info-btn--primary ym-info-cta-platform"><BookOpenText size={16}/> Explore the Platform</Link>
      </div>
    </section>
  </>;
}
function PlatformPage({section}:{section:Section}) {
  const libraryPreviewBooks=[books[5],books[1],books[2]];
  const features=[
    {Icon:BookOpen,title:"Read Manga & Light Novels",body:"Dedicated layouts and chapter navigation support a focused reading experience."},
    {Icon:Compass,title:"Discover New Titles",body:"Explore sample titles by genre, latest chapters, and curated selections."},
    {Icon:LibraryBig,title:"Organize Your Library",body:"A planned personal library for saving stories and keeping reading progress in one place."},
    {Icon:Sparkles,title:"Creator Workspaces",body:"Author and publishing interfaces are being designed to help creators manage works."}
  ];
  const steps=[
    {n:"01",title:"Explore",description:"Browse titles, categories, and featured stories."},
    {n:"02",title:"Choose",description:"Select a work and view its available chapters."},
    {n:"03",title:"Read",description:"Enjoy the dedicated manga or novel reader."},
    {n:"04",title:"Organize",description:"Use future library features to follow your reading."}
  ];
  return <>
    <Hero section={section} subtitle="Discover, read, and organize stories you love." description="Yomikura brings manga and light novels together with thoughtful discovery, comfortable reading layouts, and library tools designed for the next stage of the platform.">
      <ExploreLink/><a href="#how-it-works" className="ym-info-btn ym-info-btn--outline">How It Works <ArrowRight size={16}/></a>
    </Hero>
    <section className="ym-info-platform-features">
      <SectionHeading center label="PLATFORM FEATURES" title="What Yomikura Offers" subtitle="A clear, cohesive reading experience — from discovery to the final page."/>
      <div className="ym-info-four-grid">{features.map(({Icon,title,body})=><article className="ym-info-feature-tile ym-info-feature-tile--platform" key={title}><Icon size={27}/><h3>{title}</h3><p>{body}</p></article>)}</div>
    </section>
    <section className="ym-info-platform-showcase ym-info-split">
      <div className="ym-info-prose">
        <SectionHeading label="THE READING EXPERIENCE" title="A Comfortable Way to Read"/>
        <p>Reading is at the center of Yomikura's design. The manga reader focuses on artwork, intuitive chapter selection, and viewing controls; the light novel interface emphasizes clear, readable text.</p>
        <ul className="ym-info-check-list">
          <li><CheckCircle2 size={17}/> Focused, distraction-conscious interface</li>
          <li><CheckCircle2 size={17}/> Clear chapter navigation</li>
          <li><CheckCircle2 size={17}/> Zoom controls for manga previews</li>
          <li><CheckCircle2 size={17}/> Consistent desktop and mobile layouts</li>
        </ul>
      </div>
      <div className="ym-info-reader-mock" aria-label="Preview of the Yomikura manga reader">
        <div className="ym-info-reader-mock__top">
          <BookOpenText size={18} aria-hidden="true"/>
          <div className="ym-info-reader-mock__story"><b>The Sakura Archive</b><small>Manga · Chapter 42</small></div>
          <span className="ym-info-reader-mock__chapter">42 · The Promise</span>
          <Link className="ym-info-reader-mock__link" href="/preview/reader">View Reader <ArrowRight size={14}/></Link>
        </div>
        <div className="ym-info-reader-mock__canvas"><img src="/art/auth-manga-single-spread.webp" alt="Original Yomikura Sakura Archive artwork displayed fully without cropping"/></div>
        <div className="ym-info-reader-mock__bottom"><span>Chapter 42 of 44</span><span className="ym-info-reader-mock__view">Fit to page · 100%</span><span>Page 1 of 3</span></div>
      </div>
    </section>
    <section className="ym-info-platform-showcase ym-info-split ym-info-platform-showcase--reverse">
      <div className="ym-info-library-mock" aria-label="Sample My Library interface showing the same titles and reading progress as the Yomikura Reader">
        <div className="ym-info-library-side">
          <div className="ym-info-library-brand"><BookOpenText size={21} aria-hidden="true"/><b>My Library</b><small lang="ja">本棚</small></div>
          <div className="ym-info-library-navigation">
            <span className="is-current"><BookOpen size={15} aria-hidden="true"/>Reading</span>
            <span><Heart size={15} aria-hidden="true"/>Favorites</span>
            <span><Bookmark size={15} aria-hidden="true"/>Bookmarks</span>
          </div>
          <small className="ym-info-library-preview-label">SAMPLE COLLECTION</small>
        </div>
        <div className="ym-info-library-shelf">
          <header className="ym-info-library-shelf-heading">
            <div><small>YOUR READING SHELF</small><strong>Continue Reading</strong></div>
            <span>03 stories</span>
          </header>
          <div className="ym-info-library-cards">
            {libraryPreviewBooks.map(book=><article className="ym-info-library-book-card" key={book.title}>
              <div className={"ym-info-library-book-cover ym-info-library-book-cover--"+book.art} role="img" aria-label={"Artwork for "+book.title}><span>{book.type}</span></div>
              <div className="ym-info-library-book-description">
                <h3 title={book.title}>{book.title}</h3>
                <small>{book.chapter.split(" — ")[0]}</small>
                <div className="ym-info-library-book-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={book.progress} aria-label={"Reading progress for "+book.title}><i style={{width:book.progress+"%"}}/></div>
              </div>
            </article>)}
          </div>
          <footer className="ym-info-library-shelf-footer"><span>Sample reading progress</span><Link href="/preview/reader">View Library <ArrowRight size={13}/></Link></footer>
        </div>
      </div>
      <div className="ym-info-prose">
        <SectionHeading label="DISCOVERY & ORGANIZATION" title="Find, Keep, and Continue"/>
        <p>Genres, search, and the latest chapter feed make it easier to find something new. Library and progress-tracking interfaces are designed to make returning to stories effortless.</p>
        <ul className="ym-info-check-list">
          <li><CheckCircle2 size={17}/> Discover stories by category</li>
          <li><CheckCircle2 size={17}/> Collect favorites in a personal library</li>
          <li><CheckCircle2 size={17}/> Follow chapter and reading progress</li>
          <li><CheckCircle2 size={17}/> Continue from where you left off</li>
        </ul>
        <small className="ym-info-inline-note">Library persistence and account services are planned, not yet live.</small>
      </div>
    </section>
    <section className="ym-info-platform-steps" id="how-it-works">
      <SectionHeading center title="How Yomikura Works" subtitle="Four simple stages of the intended reading journey."/>
      <div className="ym-info-steps-grid">{steps.map(step=><article key={step.n} className="ym-info-step"><span>{step.n}</span><div><h3>{step.title}</h3><p>{step.description}</p></div></article>)}</div>
    </section>
    <section className="ym-info-story-cta">
      <h2>Start Your Yomikura Journey</h2>
      <p>Explore the current showcase and discover the reading experience taking shape.</p>
      <div className="ym-info-cta-actions"><ExploreLink/></div>
    </section>
  </>;
}
const inquiryCategories=[
  {Icon:BookOpen,title:"Account & Access",body:"Questions about planned accounts, sign-in, and profile features."},
  {Icon:Layers3,title:"Content & Titles",body:"Questions about manga, light novels, and chapter showcases."},
  {Icon:Sparkles,title:"Feedback & Suggestions",body:"Ideas for improving discovery, reading, or visual design."},
  {Icon:SlidersHorizontal,title:"Technical Concerns",body:"Report layout problems, navigation issues, or accessibility concerns."},
  {Icon:ShieldCheck,title:"Policies & Guidelines",body:"Questions about future platform policies and creator guidelines."},
  {Icon:MessageCircle,title:"Other Inquiries",body:"General questions that do not fit another category."}
];
function InquiriesPage({section}:{section:Section}) {
  const [kind,setKind]=useState("");
  const [message,setMessage]=useState("");
  const [showPreview,setShowPreview]=useState(false);
  return <>
    <Hero section={section} subtitle="Questions, suggestions, and platform feedback." description="Find the right inquiry category and prepare feedback about Yomikura's interfaces and planned services." compact/>
    <div className="ym-info-inquiry-layout">
      <div>
        <SectionHeading title="Inquiry Categories" subtitle="Choose the area that best matches your question or suggestion."/>
        <div className="ym-info-inquiry-categories">{inquiryCategories.map(({Icon,title,body})=><article key={title} className="ym-info-feature-tile"><Icon size={26}/><div><h3>{title}</h3><p>{body}</p></div></article>)}</div>
        <div className="ym-info-inquiry-extras">
          <article className="ym-info-feature-tile"><Mail size={27}/><div><h3>Official Contact</h3><p>A verified public email or contact channel has not yet been released. We won't display an unverified address.</p></div></article>
          <article className="ym-info-feature-tile"><Clock3 size={27}/><div><h3>Response Expectations</h3><p>Response times and support schedules will be announced when a contact service is available.</p></div></article>
        </div>
      </div>
      <section className="ym-info-inquiry-form" aria-labelledby="inquiry-heading">
        <div className="ym-info-form-heading"><Send size={29}/><div><h2 id="inquiry-heading">Prepare an Inquiry</h2><p>Local preview only — nothing is submitted or stored online.</p></div></div>
        <label htmlFor="ym-inquiry-category">Inquiry type</label>
        <select id="ym-inquiry-category" value={kind} onChange={e=>{setKind(e.target.value);setShowPreview(false);}}>
          <option value="">Select an inquiry category</option>
          {inquiryCategories.map(x=><option key={x.title}>{x.title}</option>)}
        </select>
        <label htmlFor="ym-inquiry-message">Message draft</label>
        <textarea id="ym-inquiry-message" rows={7} value={message} maxLength={1600} onChange={e=>{setMessage(e.target.value);setShowPreview(false);}} placeholder="Describe your question or feedback without including sensitive information."/>
        <button type="button" className="ym-info-btn ym-info-btn--primary ym-info-preview-btn" disabled={!kind||!message.trim()} onClick={()=>setShowPreview(true)}>Preview Inquiry <ArrowRight size={16}/></button>
        {showPreview&&<div className="ym-info-inquiry-preview" role="status"><strong>{kind}</strong><p>{message}</p><small>Preview only. Your message was not sent.</small></div>}
        <p className="ym-info-form-disclaimer"><LockKeyhole size={16}/> No backend inquiry service is connected. This form is for reviewing the interface and preparing a draft, not contacting Yomikura.</p>
      </section>
    </div>
  </>;
}
const faqs=[
 {category:"Account Guidance",Icon:Users,caption:"Account availability and profile features.",items:[
  ["Can I create a Yomikura account?","Registration and login interfaces exist as design previews. Fully connected account services are not yet available."],
  ["How do I reset my password?","Password recovery screens are in the interface preview, but live account recovery is not yet connected to a user database."],
  ["Will I have a personal library?","The planned library is intended to store favorites and reading progress once account persistence is implemented."]]},
 {category:"Reading Guidance",Icon:BookOpen,caption:"Reading manga, novels, and changing chapters.",items:[
  ["How do I open a manga chapter?","Open the Reader preview and use the chapter selector or bottom navigation to move between available sample chapters."],
  ["Can I adjust the manga view?","The manga reader preview offers a fullscreen layout and zoom controls, within the configured viewing range."],
  ["Can I read light novels?","Yomikura includes a light novel reading preview with text-first chapter presentation."]]},
 {category:"Finding Books",Icon:Search,caption:"Explore titles, categories, and recent chapters.",items:[
  ["Where can I find titles?","Browse the Explore catalog, Genres & Categories, and Latest Chapters pages."],
  ["Are all showcase titles published books?","No. Some titles and artwork are fictional or original showcase content used to demonstrate the interface."]]},
 {category:"Library & Saving",Icon:Bookmark,caption:"Organizing titles and reading progress.",items:[
  ["Can I save favorites today?","The saved-library experience is demonstrated in the UI, but permanent account-based saving is not yet connected."],
  ["Will my reading progress sync across devices?","Cross-device synchronization is a possible future platform feature; it is not active in the current preview."]]},
 {category:"Navigation",Icon:Compass,caption:"Using Yomikura on desktop and mobile.",items:[
  ["Is Yomikura responsive?","The design supports desktop and mobile layouts, with ongoing interface testing and refinement."],
  ["How do I return to the homepage?","Use the Yomikura logo in the header or the Return to Yomikura link on informational pages."]]},
 {category:"Troubleshooting",Icon:SlidersHorizontal,caption:"Preview limitations and interface feedback.",items:[
  ["Why doesn't a feature save my changes?","Yomikura's current environment is a design preview. Features that require a backend may not persist data."],
  ["Why can't I load a chapter?","The current reader uses sample chapter previews. Try refreshing the page or checking your connection. If a specific preview still fails, note the chapter and device details for future support."],
  ["Where can I report a design issue?","Visit General Inquiries for the available inquiry categories. An official submission channel has not yet launched."]]}
];
const helpCategoryCards = [
  {category:"Account Guidance",title:"Account",description:"Manage your account and profile.",Icon:Users},
  {category:"Reading Guidance",title:"Reading",description:"How to read manga and light novels.",Icon:BookOpen},
  {category:"Finding Books",title:"Finding Books",description:"Search and discover titles.",Icon:Search},
  {category:"Library & Saving",title:"Library & Saving",description:"Organize and keep track of your reading.",Icon:Bookmark},
  {category:"Navigation",title:"Navigation",description:"Learn the platform layout and features.",Icon:Compass},
  {category:"Troubleshooting",title:"Troubleshooting",description:"Fix common issues and errors.",Icon:SlidersHorizontal}
];
const helpPopularTopics = [
  {label:"Create account",query:"create"},
  {label:"Start reading",query:"manga chapter"},
  {label:"Find a title",query:"titles"},
  {label:"Save to Library",query:"save"},
  {label:"Can't load chapter",query:"load a chapter"}
];
function HelpPage({section}:{section:Section}) {
  const [term,setTerm] = useState("");
  const [activeCategory,setActiveCategory] = useState<string|null>(null);
  const [expandedGroups,setExpandedGroups] = useState<Record<string,boolean>>({"Account Guidance":true});
  const [expandedAnswers,setExpandedAnswers] = useState<Record<string,boolean>>({"Can I create a Yomikura account?":true});
  const filtered = useMemo(()=>{
    const search = term.trim().toLowerCase();
    return faqs
      .filter(group=>!activeCategory||group.category===activeCategory)
      .map(group=>({
        ...group,
        items:group.items.filter(([question,answer])=>
          !search||[question,answer,group.category].join(" ").toLowerCase().includes(search)
        )
      }))
      .filter(group=>group.items.length>0);
  },[term,activeCategory]);
  const answerCount=filtered.reduce((count,group)=>count+group.items.length,0);
  const revealResults=()=>{
    document.getElementById("questions")?.scrollIntoView({behavior:"smooth",block:"start"});
  };
  const chooseCategory=(category:string)=>{
    const next=activeCategory===category?null:category;
    setActiveCategory(next);
    setTerm("");
    if(next)setExpandedGroups(prev=>({...prev,[next]:true}));
    revealResults();
  };
  const choosePopular=(query:string)=>{
    setActiveCategory(null);
    setTerm(query);
    setExpandedGroups(Object.fromEntries(faqs.map(group=>[group.category,true])));
    revealResults();
  };
  return <div className="ym-help-experience">
    <header className="ym-help-hero" aria-labelledby="ym-help-title">
      <div className="ym-help-hero-art" aria-hidden="true"/>
      <div className="ym-help-hero-shade" aria-hidden="true"/>
      <div className="ym-help-hero-copy">
        <div className="ym-help-hero-mark" aria-hidden="true"><BookOpenText size={24}/><Sparkles size={17}/></div>
        <span className="ym-help-hero-eyebrow">HELP CENTER</span>
        <h1 id="ym-help-title">Help &amp; FAQ</h1>
        <span className="ym-help-hero-jp" lang="ja">サポート</span>
        <h2>Find answers, get guidance, and make<br className="ym-help-break"/> the most of Yomikura.</h2>
        <p>Explore common questions, helpful guidance, and information about reading and using the platform preview.</p>
      </div>
      <div className="ym-help-search-area">
        <form className="ym-help-search-form" role="search" onSubmit={(event)=>{event.preventDefault();revealResults();}}>
          <Search size={22} aria-hidden="true"/>
          <input type="search" aria-label="Search Yomikura help topics" placeholder="Search for help topics, questions, or keywords..." value={term}
            onChange={(event)=>{setTerm(event.target.value);setActiveCategory(null);
              if(event.target.value.trim())setExpandedGroups(Object.fromEntries(faqs.map(group=>[group.category,true])));
            }}/>
          <button type="submit">Search</button>
        </form>
        <div className="ym-help-popular" aria-label="Popular help searches">
          <span>Popular:</span>
          {helpPopularTopics.map(topic=><button key={topic.label} type="button" onClick={()=>choosePopular(topic.query)}>{topic.label}</button>)}
        </div>
      </div>
    </header>
    <nav className="ym-help-categories" aria-label="Help categories">
      {helpCategoryCards.map(({category,title,description,Icon})=>
        <button key={category} type="button" className={"ym-help-category-card"+(activeCategory===category?" is-active":"")}
          aria-pressed={activeCategory===category} onClick={()=>chooseCategory(category)}>
          <Icon size={31} strokeWidth={1.8} aria-hidden="true"/>
          <strong>{title}</strong>
          <span>{description}</span>
        </button>
      )}
    </nav>
    <section id="questions" className="ym-help-questions" aria-labelledby="ym-help-questions-title">
      <div className="ym-help-questions-heading">
        <span>FREQUENTLY ASKED QUESTIONS</span>
        <h2 id="ym-help-questions-title">Common Questions</h2>
        <p>Browse questions by category or search for a specific topic above.</p>
        {(term||activeCategory)&&<div className="ym-help-filter-status" role="status">
          Showing {answerCount} {answerCount===1?"answer":"answers"}
          <button type="button" onClick={()=>{setTerm("");setActiveCategory(null);}}>Clear filters</button>
        </div>}
      </div>
      <div className="ym-help-groups">
        {filtered.map(group=>{
          const opened=expandedGroups[group.category]??false;
          return <section className={"ym-help-group"+(opened?" is-expanded":"")} key={group.category}>
            <button type="button" className="ym-help-group-toggle" aria-expanded={opened}
              onClick={()=>setExpandedGroups(prev=>({...prev,[group.category]:!opened}))}>
              <group.Icon size={29} strokeWidth={1.7} aria-hidden="true"/>
              <span className="ym-help-group-label"><strong>{group.category}</strong><small>{group.caption}</small></span>
              <ChevronDown size={21} className="ym-help-accordion-chevron" aria-hidden="true"/>
            </button>
            {opened&&<div className="ym-help-group-body">
              {group.items.map(([question,answer])=>{
                const answerOpen=expandedAnswers[question]??false;
                return <div className={"ym-help-question"+(answerOpen?" is-expanded":"")} key={question}>
                  <button type="button" aria-expanded={answerOpen} onClick={()=>setExpandedAnswers(prev=>({...prev,[question]:!answerOpen}))}>
                    <strong>{question}</strong><ChevronDown size={18} className="ym-help-accordion-chevron" aria-hidden="true"/>
                  </button>
                  {answerOpen&&<p>{answer}</p>}
                </div>;
              })}
            </div>}
          </section>;
        })}
        {!filtered.length&&<div className="ym-help-empty">
          <HelpCircle size={27}/><strong>No matching questions found</strong>
          <p>Try a different keyword or browse all help topics.</p>
          <button type="button" onClick={()=>{setTerm("");setActiveCategory(null);}}>Show all FAQs</button>
        </div>}
      </div>
    </section>
    <aside className="ym-help-contact" aria-label="Additional Yomikura support">
      <HelpCircle size={31} aria-hidden="true"/>
      <div><h2>Still need help?</h2><p>Can't find the answer you need? Explore the General Inquiries page for available guidance and future contact options.</p></div>
      <Link href="/info/general-inquiries">Go to General Inquiries <ArrowRight size={17}/></Link>
    </aside>
  </div>;
}
const privacy=[
 ["Purpose of This Page","This document outlines the subjects an official Yomikura privacy policy will need to address. The platform is still in development, so this is a design-stage draft rather than an operative notice."],
 ["Information Categories","Future account, reading, inquiry, and technical features may process different information. The final policy must identify each category that the actual system collects; none is confirmed by this draft."],
 ["Reasons for Processing","An eventual privacy notice will explain the purposes for processing information, such as operating accounts, providing features, responding to inquiries, and maintaining security where those functions exist."],
 ["Cookies & Analytics","The platform's actual cookie, hosting, and analytics configurations must be audited before any statements about data collection, tracking, or user choices can be published."],
 ["Service Providers","If third-party providers process information, their roles and any applicable disclosures must be accurately documented when the services are established."],
 ["Storage & Retention","The official policy should describe retention periods and deletion practices based on actual operational requirements, rather than promising unimplemented controls."],
 ["Your Rights & Choices","An official privacy notice will explain applicable rights and how visitors can make authorized privacy requests, subject to relevant laws and the platform's real processes."],
 ["Security Practices","Security explanations must reflect safeguards actually implemented and verified in the deployed system."],
 ["Policy Updates","When a finalized policy exists, it should carry an effective date and explain how meaningful revisions are communicated."],
 ["Privacy Inquiries","An official privacy contact method will be published after it has been verified and configured. The General Inquiries page currently provides development-stage information."]
];
/* Reader-facing platform-use information for Yomikura's currently accessible experiences. */
const termsSections = [
  {
    "title": "Introduction",
    "label": "THE PLATFORM",
    "paragraphs": [
      "Yomikura (読み蔵) is a manga and light novel reading platform built around discovering stories, exploring chapters, and enjoying a clear, comfortable interface. This page explains the expectations associated with using the platform and interacting with its content and features.",
      "Yomikura includes public browsing experiences and interactive demonstrations. Access to a preview screen does not mean every service displayed on that screen is connected or available for persistent use. The guidance here should be read in the context of the features actually accessible on the website."
    ],
    "points": [
      "A reading space for manga and light novels",
      "Thoughtful discovery and navigation",
      "Respect for readers and creative works"
    ]
  },
  {
    "title": "Service Scope",
    "label": "WHAT YOMIKURA PROVIDES",
    "paragraphs": [
      "Available experiences may include title listings, genre browsing, featured works, sample chapters, and reader interfaces. Some showcased titles and artwork are original examples used to demonstrate the product design rather than a complete public publishing catalog.",
      "Additional areas, including saved libraries, user accounts, and creator tools, may be presented as interface previews. Availability and persistence depend on whether the associated services have been connected and activated."
    ],
    "points": [
      "Catalog discovery and reading previews",
      "Navigation between sample titles and chapters",
      "Library and creator interface demonstrations"
    ]
  },
  {
    "title": "Accounts & Access",
    "label": "PERSONAL ACCOUNT USE",
    "paragraphs": [
      "Where operational account services are available, readers should provide accurate required information and maintain the security of their credentials. Account access should be used only by the person authorized to use it.",
      "Login, registration, or password-recovery pages may also be shown as interface previews. A visible button or form does not itself establish that account creation, authentication, password resets, or personal data storage is active."
    ],
    "points": [
      "Keep credentials private when accounts are supported",
      "Use only accounts you are authorized to access",
      "Review available account features before relying on saved settings"
    ]
  },
  {
    "title": "Acceptable Use",
    "label": "COMMUNITY RESPONSIBILITIES",
    "paragraphs": [
      "Yomikura should be used in a way that respects other readers, creators, and the platform itself. Users should not attempt unauthorized access, interfere with site functionality, impersonate others, or misuse available interfaces.",
      "Activities that compromise privacy, disrupt availability, or infringe on someone else's creative rights are inconsistent with the purpose of a responsible reading community. Access to public pages does not authorize testing or interfering with protected systems."
    ],
    "points": [
      "Respect other people and their works",
      "Do not disrupt the platform or attempt unauthorized access",
      "Use available features for their intended reading or discovery purposes"
    ]
  },
  {
    "title": "Creative Works & Rights",
    "label": "STORIES AND OWNERSHIP",
    "paragraphs": [
      "Manga, light novels, illustrations, logos, and other materials may be protected by the rights of their respective creators or owners. Viewing content through Yomikura does not transfer ownership of that material to the reader.",
      "Unless permission is provided by the relevant rights holder or applicable law permits it, readers should not reproduce, republish, or redistribute creative material outside its authorized context. Some images and titles shown in previews are original demonstration content."
    ],
    "points": [
      "Respect creator attribution and ownership",
      "Do not redistribute works without authorization",
      "Recognize original Yomikura examples as illustrative content where identified"
    ]
  },
  {
    "title": "Content & Publishing",
    "label": "CREATOR PARTICIPATION",
    "paragraphs": [
      "Yomikura's creator-oriented interfaces illustrate how authors and contributors might organize titles, chapters, and publication details. These screens should not be taken as confirmation that public content submission is currently open.",
      "If content contributions are enabled, creators should share only works they are entitled to publish, provide accurate information about their content, and respect the rights and privacy of other users. Review and moderation processes must align with the publishing functionality made available."
    ],
    "points": [
      "Publish content only when authorized",
      "Describe submitted works accurately",
      "Use available author tools responsibly"
    ]
  },
  {
    "title": "Features & Availability",
    "label": "SERVICE EXPERIENCE",
    "paragraphs": [
      "The website may change as its reading and platform features evolve. User interface experiments, catalog examples, and sample chapters can be updated, reorganized, or removed as part of the development and maintenance process.",
      "Some interactive previews may reset between sessions or not preserve the choices a reader makes. Readers should not assume that a feature stores information unless the connected functionality is clearly available."
    ],
    "points": [
      "Sample titles and chapters may change",
      "Preview interactions may not persist",
      "Availability depends on operational features and maintenance"
    ]
  },
  {
    "title": "Reader Expectations",
    "label": "CLEAR PLATFORM INFORMATION",
    "paragraphs": [
      "The website aims to present reading and discovery experiences in an understandable format. Descriptions, samples, and demonstrations explain the intended interface; they are not promises that every future feature is already delivered.",
      "Readers should distinguish accessible functions from illustrations of planned services. Information about a title or capability should be considered in light of the actual page and functionality available when it is viewed."
    ],
    "points": []
  },
  {
    "title": "Responsibilities & Limitations",
    "label": "BALANCED USE",
    "paragraphs": [
      "Readers are responsible for using the features available to them lawfully and for respecting the rights of others. They should avoid sharing personal information through interfaces that do not clearly offer a working submission channel.",
      "Website content and interface demonstrations can have limitations, including incomplete integrations or temporary availability changes. Any operational responsibilities and legally applicable limitations depend on the actual services provided and relevant law."
    ],
    "points": []
  },
  {
    "title": "Account Restrictions",
    "label": "PROTECTING ACCESS",
    "paragraphs": [
      "Operational accounts may require access restrictions when serious misuse or security issues arise. Appropriate controls should be proportionate to the service and consistent with the procedures available to its users.",
      "Preview account screens do not themselves establish active enforcement, suspension, appeal, or deletion workflows. Readers should rely on the features and procedures actually offered by the platform."
    ],
    "points": []
  },
  {
    "title": "Updates & Platform Information",
    "label": "CONTINUING IMPROVEMENT",
    "paragraphs": [
      "Yomikura's features and informational pages may be revised as the project develops. Changes to available reading options, creator functions, or connected services can affect the way readers interact with the platform.",
      "Visitors can review the latest available pages and platform information to understand the current reading experience. Information about a future service should not be interpreted as an announcement that the service is already operating."
    ],
    "points": []
  },
  {
    "title": "Questions & Inquiries",
    "label": "GETTING GUIDANCE",
    "paragraphs": [
      "For questions about platform functions, browsing, reading previews, or account availability, the Help & FAQ page provides organized guidance. General Inquiries describes relevant topics and the availability of contact options.",
      "Only a clearly identified and operational contact channel should be used for submitting messages. A sample interface or inquiry category alone does not mean that a message will reach the Yomikura team."
    ],
    "points": [
      "Browse Help & FAQ for common reading questions",
      "Use General Inquiries to review contact options"
    ]
  }
];

/* Reader-facing privacy information for the current Yomikura platform. */
const privacySections = [
  {
    "title": "About Yomikura & This Page",
    "kicker": "PLATFORM & SCOPE",
    "paragraphs": [
      "Yomikura (読み蔵) is a digital platform for exploring manga and light novels, enjoying chapter previews, and organizing a personal reading experience. The privacy considerations associated with a feature depend on the information that feature uses and the services connected to it.",
      "The public website currently includes reading and browsing previews. Account-based libraries, publishing services, and inquiry interfaces are distinct experiences with additional information requirements when enabled."
    ],
    "points": [
      "Browse manga and light novel titles",
      "Experience chapter and reader previews",
      "Explore personal-library and creator interfaces"
    ]
  },
  {
    "title": "Information & Interactions",
    "kicker": "INFORMATION CATEGORIES",
    "paragraphs": [
      "Different platform functions can involve different types of information. An operational account may use identifiers and profile settings, while a connected personal library may associate bookmarks or reading progress with a user.",
      "Technical information can also arise from accessing a website, including browser characteristics and request records associated with the infrastructure delivering its pages. Specific records depend on the services in use."
    ],
    "points": [
      "Account and profile fields, if account features are active",
      "Bookmarks, saved titles, and progress, if stored",
      "Information voluntarily supplied through an authorized inquiry channel",
      "Technical and diagnostic records connected to website delivery"
    ]
  },
  {
    "title": "Purpose of Information Use",
    "kicker": "PLATFORM FUNCTIONS",
    "paragraphs": [
      "Information associated with a connected feature supports the purpose for which that feature is offered. Examples include access to accounts, personalized library organization, or responding to messages received through an operational contact channel.",
      "Technical and diagnostic information can support platform availability and security. Optional functions, such as analytics or communications, are separate from what is necessary to provide a requested feature."
    ],
    "points": [
      "Providing reading and account functionality",
      "Maintaining saved preferences where enabled",
      "Security and troubleshooting",
      "Responding to submitted inquiries where available"
    ]
  },
  {
    "title": "Accounts & Reading Activity",
    "kicker": "PERSONAL EXPERIENCE",
    "paragraphs": [
      "Yomikura's interfaces include account access, bookmarks, personal libraries, and reading-progress tools. When these services are connected, a reader's selections may be associated with a profile to support continuing and organizing stories.",
      "The appearance of an account or bookmark interface does not itself establish that personal information is being saved. Available controls and storage depend on the functionality actually active in the platform."
    ],
    "points": []
  },
  {
    "title": "Cookies & Browser Technologies",
    "kicker": "WEBSITE FUNCTIONALITY",
    "paragraphs": [
      "Websites may use cookies and browser storage for sessions, display preferences, security functions, or other operational needs. Analytics, embedded content, and third-party tools may involve additional technologies when configured.",
      "Browsers provide controls for reviewing or clearing local information. Some features may require particular storage settings to operate as intended."
    ],
    "points": [
      "Session and security technologies, where used",
      "Display and reading preferences, where stored",
      "Diagnostic and performance tools",
      "Optional analytics or embedded services, where enabled"
    ]
  },
  {
    "title": "External Services & Sharing",
    "kicker": "SERVICE INFRASTRUCTURE",
    "paragraphs": [
      "A digital reading platform can rely on service providers for hosting, databases, authentication, communications, or technical monitoring. The information involved depends on which services are connected and the functions they perform.",
      "Data sharing, legal disclosures, and international processing considerations are separate from visual design. Their scope depends on operational service arrangements and applicable requirements."
    ],
    "points": []
  },
  {
    "title": "Storage, Retention & Deletion",
    "kicker": "INFORMATION LIFECYCLE",
    "paragraphs": [
      "Information is stored for different reasons depending on the feature that creates it. A saved reading preference, an account setting, and a technical diagnostic record have different purposes and may be subject to different retention requirements.",
      "Removing an item from an interface is not necessarily equivalent to deleting information from a connected service. The available deletion options depend on operational features and storage systems."
    ],
    "points": []
  },
  {
    "title": "Security & Access",
    "kicker": "RESPONSIBLE HANDLING",
    "paragraphs": [
      "Privacy and platform security are closely related. Connected account and submission features require appropriate access permissions, careful data handling, and safeguards suited to the systems involved.",
      "Readers can also reduce account risks by protecting their credentials and using available security controls. No online service should be assumed to be completely free of risk."
    ],
    "points": []
  },
  {
    "title": "Your Choices & Privacy Rights",
    "kicker": "READER CONTROL",
    "paragraphs": [
      "Applicable privacy laws may provide rights concerning access, correction, deletion, or other control over personal information. Available requests and procedures depend on the information processed and the legal rules that apply.",
      "Where connected account information is stored, a suitable request process may require confirming the requester's identity. The General Inquiries page explains the currently available inquiry categories and contact-channel information."
    ],
    "points": [
      "Access to information where supported",
      "Correction and deletion options where available",
      "Optional preferences and communication choices",
      "Use of authorized privacy-request channels"
    ]
  },
  {
    "title": "Age-Related Considerations",
    "kicker": "READER ELIGIBILITY",
    "paragraphs": [
      "Manga and light novel experiences may serve readers in different age groups. Personal-information handling should reflect the eligibility requirements and intended audience of each available service.",
      "Age-related protections and consent requirements depend on the features being provided and applicable laws."
    ],
    "points": []
  },
  {
    "title": "Changes & Questions",
    "kicker": "CONTINUING TRANSPARENCY",
    "paragraphs": [
      "Privacy information can change as new features are introduced or existing services evolve. Account features, creator services, and reader preferences each bring distinct considerations when connected to operational systems.",
      "For questions about Yomikura, visit General Inquiries to see the available topics and information about contact options. This page does not accept or submit privacy requests."
    ],
    "points": []
  }
];
function PrivacyPage({section}:{section:Section}) {
  const [activeSection,setActiveSection]=useState(0);
  useEffect(()=>{
    const elements=Array.from(document.querySelectorAll<HTMLElement>("[data-ym-privacy-section]"));
    if(typeof IntersectionObserver==="undefined")return;
    const observer=new IntersectionObserver(entries=>{
      const eligible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);
      if(eligible.length){
        const index=Number(eligible[0].target.getAttribute("data-ym-privacy-section"));
        if(Number.isFinite(index))setActiveSection(index);
      }
    },{rootMargin:"-10% 0px -65% 0px",threshold:0});
    elements.forEach(element=>observer.observe(element));
    return ()=>observer.disconnect();
  },[]);
  return <div className="ym-privacy" id="privacy-top">
    <header className="ym-privacy-hero">
      <div className="ym-privacy-hero-glow" aria-hidden="true"/>
      <div className="ym-privacy-hero-content">
        <div className="ym-privacy-hero-icon"><ShieldCheck size={24}/><Sparkles size={15}/></div>
        <span className="ym-privacy-eyebrow">PRIVACY &amp; TRANSPARENCY</span>
        <h1>{section.title}</h1>
        <span className="ym-privacy-japanese" lang="ja">プライバシーポリシー</span>
        <h2>Respecting stories. Explaining information.</h2>
        <p>Explore privacy considerations across reading, personal libraries, accounts, website technologies, and reader choices.</p>
      </div>
      <div className="ym-privacy-hero-art" aria-hidden="true">
        <div className="ym-privacy-orbit ym-privacy-orbit--outer"/>
        <div className="ym-privacy-orbit ym-privacy-orbit--inner"/>
        <div className="ym-privacy-paper">
          <div className="ym-privacy-paper-top"><ShieldCheck size={39}/><span>読み蔵</span></div>
          <i/><i/><i/><i className="ym-privacy-paper-short"/>
          <div className="ym-privacy-paper-stamp"><LockKeyhole size={22}/></div>
        </div>
        <div className="ym-privacy-orbit-bloom">✦</div>
      </div>
    </header>
    <div className="ym-privacy-principles" aria-label="Privacy information themes">
      <div><BookOpenText size={22}/><span><strong>Clear Information</strong><small>Understand how reading features relate to personal information.</small></span></div>
      <div><ShieldCheck size={22}/><span><strong>Responsible Design</strong><small>Consider privacy alongside reliability and the reader experience.</small></span></div>
      <div><LockKeyhole size={22}/><span><strong>Reader Choices</strong><small>Explore available controls, preferences, and applicable rights.</small></span></div>
    </div>
    <section className="ym-privacy-introduction">
      <div className="ym-privacy-intro-icon"><BookOpenText size={29}/></div>
      <div>
        <h2>Privacy &amp; the Reading Experience</h2>
        <p>Yomikura brings discovery, reading, and personal organization into one experience. This page explains the privacy considerations associated with those functions. The current site includes public reading previews; connected account, publishing, and inquiry features involve their own information requirements when available.</p>
      </div>
    </section>
    <div className="ym-privacy-layout">
      <aside className="ym-privacy-toc">
        <div className="ym-privacy-toc-heading"><BookMarked size={19}/><h2>On this page</h2></div>
        <nav aria-label="Privacy Policy table of contents">
          {privacySections.map((item,index)=>
            <a href={"#privacy-section-"+(index+1)} key={item.title} aria-current={activeSection===index?"location":undefined}
              onClick={()=>setActiveSection(index)}>
              <span>{String(index+1).padStart(2,"0")}</span>{item.title}
            </a>
          )}
        </nav>
        
      </aside>
      <article className="ym-privacy-article" aria-label="Privacy information sections">
        <header className="ym-privacy-article-header">
          <div><span>YOMIKURA • 読み蔵</span><h2>Privacy &amp; Information</h2></div>
          <span className="ym-privacy-article-count">{privacySections.length} SECTIONS</span>
        </header>
        {privacySections.map((item,index)=>
          <section id={"privacy-section-"+(index+1)} data-ym-privacy-section={index} className="ym-privacy-section" key={item.title}>
            <div className="ym-privacy-section-header">
              <div className="ym-privacy-section-number">{String(index+1).padStart(2,"0")}</div>
              <div><span className="ym-privacy-section-kicker">{item.kicker}</span><h3>{item.title}</h3></div>
            </div>
            <div className="ym-privacy-section-content">
              {item.paragraphs.map((paragraph,pIndex)=><p key={pIndex}>{paragraph}</p>)}
              {item.points.length>0&&<ul>{item.points.map(point=><li key={point}>{point}</li>)}</ul>}
              
            </div>
          </section>
        )}

        <div className="ym-privacy-bottom-links">
          <a href="#privacy-top">Back to top <ArrowRight size={16}/></a>
          <Link href="/info/general-inquiries">General Inquiries <ArrowRight size={16}/></Link>
        </div>
      </article>
    </div>
  </div>;
}

function TermsPage({section}:{section:Section}) {
  const [activeSection,setActiveSection] = useState(0);
  useEffect(()=>{
    const sections=Array.from(document.querySelectorAll<HTMLElement>("[data-ym-terms-section]"));
    if(typeof IntersectionObserver==="undefined")return;
    const observer=new IntersectionObserver(entries=>{
      const visible=entries.filter(entry=>entry.isIntersecting)
        .sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);
      if(visible.length){
        const index=Number(visible[0].target.getAttribute("data-ym-terms-section"));
        if(Number.isFinite(index))setActiveSection(index);
      }
    },{rootMargin:"-8% 0px -65% 0px",threshold:0});
    sections.forEach(section=>observer.observe(section));
    return ()=>observer.disconnect();
  },[]);
  return <div className="ym-terms" id="terms-top">
    <header className="ym-terms-hero">
      <div className="ym-terms-hero-copy">
        <div className="ym-terms-hero-mark"><ScrollText size={25}/><Sparkles size={16}/></div>
        <span className="ym-terms-eyebrow">PLATFORM GUIDELINES</span>
        <h1>{section.title}</h1>
        <span className="ym-terms-jp" lang="ja">利用規約</span>
        <h2>Stories to enjoy. A community to respect.</h2>
        <p>Explore Yomikura's available experiences, reader responsibilities, content rights, and platform-use guidance in one organized place.</p>
      </div>
      <div className="ym-terms-hero-art" aria-hidden="true">
        <div className="ym-terms-art-halo"/>
        <div className="ym-terms-art-page ym-terms-art-page--back"/>
        <div className="ym-terms-art-page ym-terms-art-page--front">
          <div className="ym-terms-art-page-head"><ScrollText size={37}/><span>読み蔵</span></div>
          <div className="ym-terms-art-lines"><i/><i/><i/><i/><i/></div>
          <div className="ym-terms-art-seal"><BookOpenText size={23}/></div>
        </div>
        <span className="ym-terms-art-spark ym-terms-art-spark--one">✧</span>
        <span className="ym-terms-art-spark ym-terms-art-spark--two">✦</span>
      </div>
    </header>
    <div className="ym-terms-principles" aria-label="Platform principles">
      <div><BookOpenText size={25}/><span><strong>Respect for Stories</strong><small>Honor creative works and their rights holders.</small></span></div>
      <div><ShieldCheck size={25}/><span><strong>Responsible Reading</strong><small>Use platform features respectfully and securely.</small></span></div>
      <div><Compass size={25}/><span><strong>Clear Expectations</strong><small>Understand the features currently available.</small></span></div>
    </div>
    <div className="ym-terms-intro">
      <div className="ym-terms-intro-icon"><BookMarked size={28}/></div>
      <div>
        <h2>Understanding Platform Use</h2>
        <p>Yomikura brings manga and light novels into a reading experience shaped by discovery and organization. These guidelines explain the scope of that experience, how readers should interact with creative works and platform features, and what to expect from currently accessible services.</p>
      </div>
    </div>
    <div className="ym-terms-layout">
      <aside className="ym-terms-toc">
        <div className="ym-terms-toc-heading"><BookMarked size={20}/><h2>On this page</h2></div>
        <nav aria-label="Terms of Service table of contents">
          {termsSections.map((item,index)=><a key={item.title} href={"#terms-section-"+(index+1)}
            aria-current={activeSection===index?"location":undefined} onClick={()=>setActiveSection(index)}>
            <span>{String(index+1).padStart(2,"0")}</span>{item.title}
          </a>)}
        </nav>
      </aside>
      <article className="ym-terms-article" aria-label="Platform terms and use information">
        <div className="ym-terms-article-heading">
          <div><span>YOMIKURA • 読み蔵</span><h2>Platform Use &amp; Guidelines</h2></div>
          <span className="ym-terms-article-count">{termsSections.length} SECTIONS</span>
        </div>
        {termsSections.map((item,index)=><section className="ym-terms-section" id={"terms-section-"+(index+1)}
          data-ym-terms-section={index} key={item.title}>
          <header className="ym-terms-section-heading">
            <span className="ym-terms-section-number">{String(index+1).padStart(2,"0")}</span>
            <div><span className="ym-terms-section-label">{item.label}</span><h3>{item.title}</h3></div>
          </header>
          <div className="ym-terms-section-body">
            {item.paragraphs.map((paragraph,i)=><p key={i}>{paragraph}</p>)}
            {item.points.length>0&&<ul>{item.points.map(point=><li key={point}>{point}</li>)}</ul>}
          </div>
        </section>)}
        <div className="ym-terms-article-footer">
          <div><BookOpenText size={21}/><span>Continue exploring Yomikura's reading experience.</span></div>
          <div><Link href="/info/help-faq">Help &amp; FAQ <ArrowRight size={16}/></Link><Link href="/info/general-inquiries">General Inquiries <ArrowRight size={16}/></Link></div>
        </div>
        <a className="ym-terms-back-top" href="#terms-top">Back to top <ArrowRight size={15}/></a>
      </article>
    </div>
  </div>;
}

export function InfoPreview({section}:{section:Section}) {
  const [query,setQuery]=useState("");
  return <div className={"ym-home ym-info-page ym-info-page--"+section.slug}><CatalogHeader search={query} onSearchChange={setQuery}/>
    <main className="ym-info-main"><div className="ym-info-inner">
      <nav className="ym-info-breadcrumb" aria-label="Breadcrumb"><Link href="/">Yomikura</Link><span>/</span><span aria-current="page">{section.title}</span></nav>
      {section.slug==="our-story"?<StoryPage section={section}/>:
       section.slug==="platform-overview"?<PlatformPage section={section}/>:
       section.slug==="general-inquiries"?<InquiriesPage section={section}/>:
       section.slug==="help-faq"?<HelpPage section={section}/>:
       section.slug==="privacy-policy"?<PrivacyPage section={section}/>:
       section.slug==="terms-of-service"?<TermsPage section={section}/>:null}
    </div></main><CatalogFooter/>
  </div>;
}
