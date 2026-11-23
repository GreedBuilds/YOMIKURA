"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight, BarChart3, BookOpenText, Check, CheckCircle2, ChevronLeft,
  Eye, Feather, FilePlus2, FileText, Layers3, LayoutDashboard,
  LibraryBig, MessageSquareText, PenLine, Plus, RefreshCw, Save, Search, Sparkles,
  TrendingUp, UsersRound
} from "lucide-react";
import { RolePreviewHeader, RolePreviewFooter, ReturnToYomikura } from "@/components/preview/role-preview-shell";
import { ReaderSakugaVFX } from "@/components/preview/reader-sakuga-vfx";
import "../role-preview.css";
import "./creator.css";

type Area = "overview" | "stories" | "editor" | "drafts" | "feedback" | "insights";
type StoryStatus = "Published" | "Draft" | "In Progress";
type Story = {
  id: string; title: string; japanese: string; format: string; genres: string;
  status: StoryStatus; chapters: number; reads: string; updated: string;
  image: string; position: string; chaptersDescription: string;
};
const initialStories:Story[] = [
  { id:"sakura", title:"The Sakura Archive", japanese:"桜のアーカイブ",
    format:"Manga",genres:"Romance / Fantasy",status:"Published",chapters:42,
    reads:"12.8k",updated:"Nov 20, 2026",
    image:"/art/yomikura-hero-light.webp",position:"78% 42%",
    chaptersDescription:"Ch. 43 — The Lantern Path" },
  { id:"echo", title:"Echoes of the Last Library", japanese:"最後の図書館の残響",
    format:"Light Novel",genres:"Fantasy / Adventure",status:"In Progress",chapters:7,
    reads:"6.4k",updated:"Nov 18, 2026",
    image:"/art/auth-manga-single-spread.webp",position:"43% 48%",
    chaptersDescription:"Vol. 2 · Ch. 8 — A Quiet Oath" },
  { id:"summer", title:"Blue Summer Letters", japanese:"青い夏の手紙",
    format:"Manga",genres:"Slice of Life / Romance",status:"Draft",chapters:2,
    reads:"—",updated:"Nov 15, 2026",
    image:"/art/home-hero-light.webp",position:"78% 48%",
    chaptersDescription:"Ch. 3 — Unsent Words" }
];
const sampleFeedback = [
  {id:1,name:"Reader 014",story:"The Sakura Archive",chapter:"Chapter 42",message:"The quiet library scene was my favorite part of this chapter.",date:"Nov 21",liked:true},
  {id:2,name:"Reader 028",story:"Echoes of the Last Library",chapter:"Volume 2 · Chapter 7",message:"Looking forward to discovering what happens next in the archive.",date:"Nov 19",liked:false},
  {id:3,name:"Reader 009",story:"The Sakura Archive",chapter:"Chapter 41",message:"Beautiful pacing and atmosphere throughout the story.",date:"Nov 17",liked:false}
];
const defaultChapter = [
  "The lanterns were still glowing when she returned to the library.",
  "A soft breeze carried the scent of cherry blossoms through the open doorway. Somewhere beyond the shelves, a familiar voice called her name.",
  "She opened the book to the page she had marked yesterday. There was a new sentence written in the margin, as though the story itself had been waiting."
].join("\n\n");
type SectionNav = {id:Area;label:string;Icon:typeof LayoutDashboard};
const navigation:SectionNav[] = [
  {id:"overview",label:"Overview",Icon:LayoutDashboard},
  {id:"stories",label:"My Stories",Icon:LibraryBig},
  {id:"editor",label:"Chapter Studio",Icon:PenLine},
  {id:"drafts",label:"Drafts",Icon:FileText},
  {id:"feedback",label:"Reader Feedback",Icon:MessageSquareText},
  {id:"insights",label:"Insights",Icon:BarChart3}
];
const activity = [37,49,43,66,59,77,71];

function StoryArtwork({story,className=""}:{story:Story;className?:string}){
  return <span className={"rc-story-art "+className} role="img" aria-label={"Illustration for "+story.title}
    style={{backgroundImage:"url('"+story.image+"')",backgroundPosition:story.position}}/>;
}
function Status({value}:{value:StoryStatus}){
  return <span className={"rc-status rc-status-"+value.toLowerCase().replace(/\s+/g,"-")}>{value}</span>;
}

export default function CreatorPreview(){
  const [area,setArea]=useState<Area>("overview");
  const [stories,setStories]=useState<Story[]>(initialStories);
  const [filter,setFilter]=useState<"all"|"published"|"draft">("all");
  const [search,setSearch]=useState("");
  const [activeId,setActiveId]=useState("sakura");
  const [chapterTitle,setChapterTitle]=useState(initialStories[0].chaptersDescription);
  const [body,setBody]=useState(defaultChapter);
  const [editorMode,setEditorMode]=useState<"edit"|"preview">("edit");
  const [notice,setNotice]=useState("");
  const [acknowledged,setAcknowledged]=useState<number[]>([]);
  const [checklistCompleted,setChecklistCompleted]=useState<boolean[]>([false,false,true]);
  const checklistDone=checklistCompleted.filter(Boolean).length;
  const [insightPeriod,setInsightPeriod]=useState<"7d"|"30d">("7d");
  const filtered=useMemo(()=>stories.filter(story=>
    (filter==="all" || (filter==="published" ? story.status==="Published" : story.status!=="Published"))
    && (story.title+" "+story.japanese).toLowerCase().includes(search.toLowerCase().trim())
  ),[stories,filter,search]);
  const selected=stories.find(story=>story.id===activeId)||stories[0];
  const words=body.trim()?body.trim().split(/\s+/).length:0;
  const go=(next:Area)=>{setArea(next);setNotice("");window.scrollTo({top:0,behavior:"instant" as ScrollBehavior});};
  const selectStory=(story:Story)=>{setActiveId(story.id);setChapterTitle(story.chaptersDescription);setBody(defaultChapter);setEditorMode("edit");go("editor");};
  const newDraft=()=>{
    const id="new-"+(stories.length+1);
    const draft:Story={id,title:"Untitled Story",japanese:"新しい物語",format:"Light Novel",genres:"Uncategorized",status:"Draft",chapters:0,
      reads:"—",updated:"Just now",image:"/art/yomikura-hero-light.webp",position:"72% 45%",chaptersDescription:"Chapter 1 — Untitled"};
    setStories(previous=>[draft,...previous]);setActiveId(id);
    setChapterTitle(draft.chaptersDescription);setBody("");setEditorMode("edit");go("editor");
  };
  const save=()=>{setStories(previous=>previous.map(story=>story.id===selected.id?{...story,status:story.status==="Published"?"Published":"Draft",chaptersDescription:chapterTitle,updated:"Just now"}:story));setNotice("Draft updated in this preview session. No data was uploaded or permanently saved.");};
  return <div className="ym-home ym-role-preview rp-creator">
    <RolePreviewHeader role="creator"/>
    <ReaderSakugaVFX role="creator"/>
    <div className="rp-workspace">
      <aside className="rp-sidebar" aria-label="Creator studio navigation">
        <div className="rp-sidebar-label">CREATOR STUDIO <span lang="ja">創作室</span></div>
        <div className="rp-profile">
          <div className="rp-avatar rc-avatar"><Feather size={22}/></div>
          <div><strong>Guest Creator</strong><small>Creative workspace</small></div>
          <span className="rp-profile-dot"/>
        </div>
        <div className="rp-sidebar-section">YOUR WORKSPACE</div>
        <nav className="rp-side-links">
          {navigation.map(({id,label,Icon})=><button key={id} type="button" className={area===id?"is-active":""}
            aria-current={area===id?"page":undefined} onClick={()=>go(id)}>
            <Icon size={18}/><span>{label}</span>{area===id&&<span className="rp-active-pip"/>}
          </button>)}
          <ReturnToYomikura/>
        </nav>
        <div className="rp-sidebar-bottom rc-sidebar-feature">
          <span className="rp-sidebar-mini-art" aria-hidden="true"/>
          <strong>Write your next chapter.</strong>
          <small>Every story deserves a beginning.</small>
        </div>
      </aside>
      <main className="rp-main rc-main">
        <div className="rc-pageheading">
          <div><span className="rp-eyebrow">YOMIKURA CREATOR STUDIO <span lang="ja">· 創作室</span></span>
          <h1>{area==="overview"?<>Where stories <em>begin.</em></>:area==="stories"?"My Stories":area==="editor"?"Chapter Studio":area==="drafts"?"Draft Collection":area==="feedback"?"Reader Feedback":"Story Insights"}</h1>
          <p>{area==="overview"?"A thoughtful space to create, organize, and share the worlds you imagine.":
          area==="stories"?"Explore your sample series and continue their next chapters.":
          area==="editor"?"Shape the next page of your story. All edits stay in this preview session.":
          area==="drafts"?"Keep the stories in progress close at hand.":
          area==="feedback"?"See how the community connects with your stories.":
          "A look at illustrative audience activity and publishing trends."}</p></div>
          {area!=="editor"&&<button className="rp-primary rc-new" type="button" onClick={newDraft}><Plus size={16}/> New Draft <ArrowRight size={16}/></button>}
        </div>

        {area==="overview"&&<>
          <section className="rc-spotlight">
            <div className="rc-spotlight-copy">
              <span className="rc-spotlight-label"><Sparkles size={14}/> THE CREATIVE CORNER</span>
              <h2>Every chapter<br/>begins with <em>you.</em></h2>
              <p>Return to your workspace, polish a draft, or explore the stories you are creating.</p>
              <button type="button" className="rp-primary" onClick={()=>selectStory(stories.find(s=>s.id==="sakura")||stories[0])}>
                <PenLine size={16}/> Continue writing <ArrowRight size={15}/>
              </button>
            </div>
            <div className="rc-spotlight-illustration" role="img" aria-label="Yomikura Sakura-inspired creator workspace illustration"/>
          </section>
          <div className="rc-metrics">
            <div className="rc-metric"><LibraryBig size={19}/><span><strong>{String(stories.length).padStart(2,"0")}</strong><small>Story concepts</small></span></div>
            <div className="rc-metric"><BookOpenText size={19}/><span><strong>51</strong><small>Sample chapters</small></span></div>
            <div className="rc-metric"><Eye size={19}/><span><strong>19.2k</strong><small>Illustrative reads</small></span></div>
            <div className="rc-metric"><MessageSquareText size={19}/><span><strong>{String(sampleFeedback.length).padStart(2,"0")}</strong><small>Sample comments</small></span></div>
          </div>
          <div className="rp-section-title rc-section-title"><div><span className="rp-section-icon"><LibraryBig size={21}/></span><h2>Your stories <small lang="ja">作品一覧</small></h2></div><button className="rp-textlink" type="button" onClick={()=>go("stories")}>View stories <ArrowRight size={16}/></button></div>
          <div className="rc-stories-overview">
            {stories.slice(0,3).map(story=><button className="rc-overview-story" key={story.id} type="button" onClick={()=>selectStory(story)}>
              <span className="rc-overview-cover">
                <StoryArtwork story={story}/>
                <span className={"rc-overview-badge rc-overview-badge--"+story.status.toLowerCase().replace(/\s+/g,"-")}>
                  {story.status==="Published"?<Check size={13} aria-hidden="true"/>:story.status==="In Progress"?<RefreshCw size={13} aria-hidden="true"/>:<FileText size={13} aria-hidden="true"/>}
                  {story.status}
                </span>
              </span>
              <span className="rc-overview-story-copy">
                <strong>{story.title}</strong>
                <small className="rc-overview-meta"><BookOpenText size={14} aria-hidden="true"/>{story.format}<span className="rc-overview-meta-separator" aria-hidden="true"/>{story.genres}</small>
                <span className="rc-overview-story-foot">
                  <span className="rc-overview-chapters"><Layers3 size={17} aria-hidden="true"/>{story.chapters} chapters</span>
                  <span className="rc-overview-open" aria-hidden="true"><ArrowRight size={18}/></span>
                </span>
              </span>
            </button>)}
          </div>
          <div className="rc-bottom-grid">
            <section className="rp-panel rc-to-do" aria-labelledby="rc-checklist-heading">
              <div className="rc-checklist-head">
                <div><span className="rp-eyebrow">YOUR NEXT STEPS</span><h2 id="rc-checklist-heading">Creative checklist</h2></div>
                <span className="rc-checklist-count"><strong>{checklistDone}</strong> of 3 completed</span>
              </div>
              <div className="rc-checklist-track" role="progressbar" aria-label="Creative checklist completion" aria-valuemin={0} aria-valuemax={3} aria-valuenow={checklistDone}>
                <span className="rc-checklist-fill" style={{width:(checklistDone/3*100)+"%"}}/>
              </div>
              <div className="rc-checklist-items">
                {[{label:"Continue your current chapter",info:"The Sakura Archive · Chapter 43",target:"editor" as Area,status:"In Progress"},
                  {label:"Review unpublished drafts",info:"Keep your chapter ideas together",target:"drafts" as Area,status:"Pending"},
                  {label:"Read community responses",info:"Three sample conversations",target:"feedback" as Area,status:"Pending"}].map((item,i)=>{
                    const done=checklistCompleted[i];
                    return <div className={"rc-todo-row"+(done?" is-complete":"")} key={item.label}>
                      <label className="rc-todo-check">
                        <input type="checkbox" checked={done} aria-label={"Mark "+item.label+" as completed"} onChange={event=>setChecklistCompleted(current=>current.map((value,index)=>index===i?event.target.checked:value))}/>
                        <span className="rc-todo-check-box" aria-hidden="true"><Check size={15}/></span>
                      </label>
                      <button className="rc-todo-target" type="button" onClick={()=>go(item.target)}>
                        <span className="rc-todo-copy"><strong>{item.label}</strong><small>{item.info}</small></span>
                        <ArrowRight size={15} className="rc-todo-arrow" aria-hidden="true"/>
                      </button>
                      <span className={"rc-todo-status"+(done?" rc-todo-status--done":i===0?" rc-todo-status--active":"")}>{done?"Done":item.status}</span>
                    </div>;
                  })}
              </div>
            </section>
            <section className="rp-panel rc-note-panel"><span className="rp-eyebrow">A NOTE FOR CREATORS</span><span className="rc-note-symbol"><Feather size={28}/></span>
              <h3>Stories grow<br/><em>one page at a time.</em></h3><p>Sketch your next idea in the chapter studio. This is a safe visual sandbox—not a publishing backend.</p>
              <button className="rp-secondary" type="button" onClick={newDraft}>Start a new draft <ArrowRight size={16}/></button>
            </section>
          </div>
        </>}

        {area==="stories"&&<>
          <div className="rc-toolbar">
            <div className="rp-tabgroup" role="group" aria-label="Filter creator stories">
              {(["all","published","draft"] as const).map(value=><button type="button" key={value} aria-pressed={filter===value} className={filter===value?"is-selected":""}
                onClick={()=>setFilter(value)}>{value==="all"?"All Stories":value==="published"?"Published":"Drafts & In Progress"}</button>)}
            </div>
            <label className="rp-search"><Search size={16}/><input value={search} aria-label="Search your sample stories" placeholder="Search your stories..." onChange={event=>setSearch(event.target.value)}/></label>
          </div>
          <div className="rc-story-list">{filtered.map(story=><article className="rc-story-row" key={story.id}>
            <StoryArtwork story={story}/><div className="rc-story-row-info"><div><Status value={story.status}/><small>{story.format} · {story.genres}</small></div>
              <h2>{story.title}</h2><p lang="ja">{story.japanese}</p><span>Updated {story.updated} · {story.chapters} chapters</span></div>
              <button type="button" className="rp-secondary" onClick={()=>selectStory(story)}><PenLine size={15}/> Open studio <ArrowRight size={15}/></button>
          </article>)}</div>
          {!filtered.length&&<div className="rp-empty">No sample stories match your filter or search.</div>}
        </>}

        {area==="editor"&&<>
          <div className="rc-editor-header">
            <button className="rp-textlink" type="button" onClick={()=>go("stories")}><ChevronLeft size={16}/> Back to stories</button>
            <span className="rp-pill">LOCAL DESIGN PREVIEW</span>
          </div>
          <div className="rc-editor-grid">
            <section className="rp-panel rc-editor-panel">
              <div className="rc-editor-panel-top"><div><span className="rp-eyebrow">WRITING DESK <span lang="ja">· 執筆</span></span><h2>{selected.title}</h2><p>{selected.japanese}</p></div><Status value={selected.status}/></div>
              <label className="rc-field-label" htmlFor="rc-chapter-title">Chapter title</label>
              <input id="rc-chapter-title" className="rc-text-input" value={chapterTitle} onChange={event=>{setChapterTitle(event.target.value);setNotice("");}} placeholder="Name this chapter"/>
              <div className="rc-editor-tools">
                <div className="rp-tabgroup" role="group" aria-label="Writing mode">
                  <button type="button" aria-pressed={editorMode==="edit"} className={editorMode==="edit"?"is-selected":""} onClick={()=>setEditorMode("edit")}><PenLine size={14}/> Write</button>
                  <button type="button" aria-pressed={editorMode==="preview"} className={editorMode==="preview"?"is-selected":""} onClick={()=>setEditorMode("preview")}><Eye size={14}/> Preview</button>
                </div><span>{words} words · Session only</span>
              </div>
              {editorMode==="edit"?<textarea className="rc-editor-text" aria-label="Chapter body" value={body} onChange={event=>{setBody(event.target.value);setNotice("");}} placeholder="Once upon a time..." rows={14}/>
              : <div className="rc-reading-proof"><span className="rp-eyebrow">READING PROOF · 閲覧</span><h3>{chapterTitle||"Untitled Chapter"}</h3>
                  {body.split("\n\n").filter(Boolean).map((paragraph,i)=><p key={i}>{paragraph}</p>)}
                  {!body.trim()&&<p className="rc-reading-placeholder">Your words will appear here as you write.</p>}
                </div>}
              <div className="rc-editor-actions">
                <span>Nothing is saved to a server.</span>
                <button type="button" className="rp-primary" onClick={save}><Save size={16}/> Save preview draft <Check size={15}/></button>
              </div>
              {notice&&<div role="status" className="rc-save-notice"><CheckCircle2 size={17}/>{notice}</div>}
            </section>
            <aside className="rp-panel rc-editor-aside">
              <span className="rp-eyebrow">CURRENT PROJECT</span>
              <StoryArtwork story={selected}/><h3>{selected.title}</h3><p>{selected.format} · {selected.genres}</p>
              <div className="rc-editor-detail"><span>Series status</span><Status value={selected.status}/></div>
              <div className="rc-editor-detail"><span>Sample chapters</span><strong>{selected.chapters}</strong></div>
              <div className="rc-editor-detail"><span>Last activity</span><strong>{selected.updated}</strong></div>
              <span className="rc-editor-aside-note">Editor changes are temporary and disappear after a page refresh. Publishing is disabled.</span>
            </aside>
          </div>
        </>}

        {area==="drafts"&&<>
          <div className="rc-section-intro"><span className="rp-eyebrow">WORK IN PROGRESS</span><h2>Ideas worth keeping.</h2><p>Select a draft to continue writing in the Chapter Studio.</p></div>
          <div className="rc-draft-grid">{stories.filter(story=>story.status!=="Published").map(story=><button type="button" className="rc-draft-card" key={story.id} onClick={()=>selectStory(story)}>
            <span className="rc-draft-icon"><FileText size={24}/></span><Status value={story.status}/><strong>{story.title}</strong>
            <small>{story.chaptersDescription}</small><span>Continue draft <ArrowRight size={15}/></span>
          </button>)}</div>
          <button type="button" className="rc-create-inline" onClick={newDraft}><FilePlus2 size={20}/> Create another draft <Plus size={16}/></button>
        </>}

        {area==="feedback"&&<>
          <div className="rp-section-title rc-section-title"><div><span className="rp-section-icon"><MessageSquareText size={22}/></span><h2>From your readers</h2></div><span className="rp-pill">FICTIONAL SAMPLE COMMENTS</span></div>
          <div className="rc-feedback-list">{sampleFeedback.map(entry=><article className="rp-panel rc-feedback-card" key={entry.id}>
            <div className="rc-feedback-head"><span className="rc-feedback-avatar"><UsersRound size={18}/></span><span><strong>{entry.name}</strong><small>{entry.story} · {entry.chapter}</small></span><time>{entry.date}</time></div>
            <p>“{entry.message}”</p>
            <div className="rc-feedback-foot"><span><MessageSquareText size={14}/> Reader feedback preview</span>
              <button type="button" className="rp-secondary" onClick={()=>setAcknowledged(current=>current.includes(entry.id)?current.filter(id=>id!==entry.id):[...current,entry.id])}>
                {acknowledged.includes(entry.id)?<CheckCircle2 size={15}/>:<Check size={15}/>}
                {acknowledged.includes(entry.id)?"Reviewed":"Mark reviewed"}
              </button>
            </div>
          </article>)}</div>
        </>}

        {area==="insights"&&<>
          <div className="rc-metrics rc-insight-metrics">
            <div className="rc-metric"><Eye size={19}/><span><strong>19.2k</strong><small>Sample story reads</small></span></div>
            <div className="rc-metric"><UsersRound size={19}/><span><strong>1.4k</strong><small>Illustrative readers</small></span></div>
            <div className="rc-metric"><MessageSquareText size={19}/><span><strong>32</strong><small>Sample reactions</small></span></div>
            <div className="rc-metric"><TrendingUp size={19}/><span><strong>+12%</strong><small>Demo engagement</small></span></div>
          </div>
          <section className="rp-panel rc-insight-chart">
            <div className="rp-panel-top"><div><span className="rp-eyebrow">ACTIVITY OVERVIEW</span><h2>How your stories are finding readers</h2></div>
            <div className="rp-tabgroup"><button type="button" className={insightPeriod==="7d"?"is-selected":""} aria-pressed={insightPeriod==="7d"} onClick={()=>setInsightPeriod("7d")}>7 days</button>
            <button type="button" className={insightPeriod==="30d"?"is-selected":""} aria-pressed={insightPeriod==="30d"} onClick={()=>setInsightPeriod("30d")}>30 days</button></div></div>
            <div className="rc-chart-stats"><strong>{insightPeriod==="7d"?"4,820":"18,430"}</strong><span>Illustrative chapter views</span></div>
            <div className="rc-chart-bars" role="img" aria-label="Illustrative engagement chart for seven periods">{activity.map((n,i)=><div key={i} className="rc-chart-column">
              <div className="rc-chart-column-bar" style={{height:(insightPeriod==="7d"?n:Math.min(95,n+10+(i%3)*4))+"%"}}/><small>{insightPeriod==="7d"?["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]:["W1","W2","W3","W4","W5","W6","W7"][i]}</small>
            </div>)}</div>
          </section>
          <div className="rc-insight-footnote"><Sparkles size={15}/> All analytics are fictional values for interface review only.</div>
        </>}
        <div className="rp-sample-disclaimer"><Sparkles size={14}/> Creator interface study · Fictional stories and activity · No login or publishing backend</div>
      </main>
    </div>
    <RolePreviewFooter role="creator"/>
  </div>;
}
