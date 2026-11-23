"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import {
  ArrowLeft, BookOpen, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleAlert,
  Clock3, CloudUpload, Eye, FileCheck2, FileText, FileUp, FolderOpen,
  Maximize2, MoreHorizontal, PenLine, Plus, Save, Search, Send, Trash2, Upload,
  X
} from "lucide-react";
import { createPortal } from "react-dom";
import "./chapter-studio.css";

type ChapterStatus = "Draft" | "Pending Review" | "Approved" | "Rejected" | "Published";
type Chapter = {
  id: string; number: number; volume: number; title: string;
  status: ChapterStatus; updated: string; pdfName?: string; pdfSize?: number;
};
export type StudioStory = {
  id: string; title: string; japanese: string; format: string; genres: string;
  chapters: number; updated: string; image: string; position: string;
  description: string; chaptersDescription: string; views: number; favorites: number;
};
type PDFSession = { file: File; url: string };
const chapterSessions = new Map<string, Chapter[]>();
const pdfSessions = new Map<string, PDFSession>();
const pageSize = 6;
const formatDate = () => new Date().toLocaleDateString("en-US", {month:"short",day:"numeric",year:"numeric"});
const fileSize = (bytes:number) => bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + " MB" : Math.max(1,Math.round(bytes/1024)) + " KB";

function initialChapters(story:StudioStory):Chapter[] {
  const saved = chapterSessions.get(story.id);
  if (saved) return saved;
  const named: Record<string,Record<number,string>> = {
    sakura: {43:"The Lantern Path",42:"The Promise at the Old Library",41:"A Familiar Voice",40:"The Lost Bookmark",39:"After the Rain",38:"Paper Cranes"},
    echo: {8:"A Quiet Oath",7:"The Broken Seal",6:"Letters in the Dust",5:"The Hidden Wing",4:"Morning at the Library",3:"A Stranger's Book",2:"The First Reader"},
  };
  const total = Math.max(0,Math.min(story.chapters,140));
  const chapters = Array.from({length:total},(_,index) => {
    const number = total - index;
    const name = named[story.id]?.[number] || "Chapter " + number;
    return {id:story.id+"-ch-"+number,number,volume:Math.max(1,Math.ceil(number/20)),
      title:name,status:"Published" as ChapterStatus,updated:story.updated};
  });
  const draftNumber = total + 1;
  const raw = story.chaptersDescription.split("—").pop()?.trim();
  const title = named[story.id]?.[draftNumber] || raw || "Untitled Chapter";
  const draft:Chapter = {id:story.id+"-ch-"+draftNumber,number:draftNumber,volume:Math.max(1,Math.ceil(draftNumber/20)),
    title,status:"Draft",updated:"Not saved"};
  const result = [draft,...chapters];
  chapterSessions.set(story.id,result);
  return result;
}

function ChapterTag({status}:{status:ChapterStatus}) {
  return <span className={"rcs-status rcs-status--"+status.toLowerCase().replace(/\s/g,"-")}>{status}</span>;
}

export default function ChapterStudio({story,stories,onBack,onStoryChange}:{
  story:StudioStory;stories:StudioStory[];onBack:()=>void;onStoryChange:(id:string)=>void;
}) {
  const isManga = story.format.toLowerCase() === "manga";
  const [chapters,setChapters] = useState<Chapter[]>(()=>initialChapters(story));
  const [activeId,setActiveId] = useState<string>(()=>initialChapters(story)[0]?.id || "");
  const [query,setQuery] = useState("");
  const [filter,setFilter] = useState("all");
  const [sort,setSort] = useState("newest");
  const [page,setPage] = useState(1);
  const [menuId,setMenuId] = useState<string|null>(null);
  const [notice,setNotice] = useState("");
  const [error,setError] = useState("");
  const [fullPreview,setFullPreview] = useState(false);
  const [deleteTarget,setDeleteTarget] = useState<string|null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [storyMenuOpen,setStoryMenuOpen] = useState(false);
  const storyMenuRef = useRef<HTMLDivElement>(null);
  const storyTriggerRef = useRef<HTMLButtonElement>(null);
  const formatStories = stories.filter(item=>(item.format.toLowerCase()==="manga")===isManga);
  const portalHost = typeof document === "undefined" ? null : document.querySelector(".ym-home.ym-role-preview.rp-creator");
  const current = chapters.find(ch=>ch.id===activeId) || chapters[0];
  const editable = !!current && (current.status==="Draft" || current.status==="Rejected");
  const activeFile = current ? pdfSessions.get(current.id) : undefined;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return chapters.filter(ch => (filter==="all" || ch.status===filter) &&
      (String(ch.number)+" "+ch.title+" "+ch.volume).toLowerCase().includes(q))
      .sort((a,b)=>sort==="oldest"?a.number-b.number:b.number-a.number);
  },[chapters,query,filter,sort]);
  const pages = Math.max(1,Math.ceil(filtered.length/pageSize));
  const pageNumber = Math.min(pages,page);
  const visible = filtered.slice((pageNumber-1)*pageSize,pageNumber*pageSize);

  useEffect(() => {
    if (!fullPreview) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event:KeyboardEvent)=>{if(event.key==="Escape")setFullPreview(false);};
    document.addEventListener("keydown",onKey);
    return ()=>{
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown",onKey);
    };
  },[fullPreview]);

  useEffect(() => {
    if (!storyMenuOpen) return;
    const onOutside = (event:PointerEvent) => {
      if (!(event.target instanceof Node) || !storyMenuRef.current?.contains(event.target)) setStoryMenuOpen(false);
    };
    const onEscape = (event:KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setStoryMenuOpen(false);
      storyTriggerRef.current?.focus();
    };
    document.addEventListener("pointerdown",onOutside);
    document.addEventListener("keydown",onEscape);
    // Keep the selected story available to keyboard and assistive-technology users.
    storyMenuRef.current?.querySelector<HTMLButtonElement>('[role="option"][aria-selected="true"]')?.focus();
    return () => {
      document.removeEventListener("pointerdown",onOutside);
      document.removeEventListener("keydown",onEscape);
    };
  },[storyMenuOpen]);
  function onStoryOptionsKeyDown(event:ReactKeyboardEvent<HTMLDivElement>) {
    if(!["ArrowDown","ArrowUp","Home","End"].includes(event.key)) return;
    const options = Array.from(storyMenuRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') || []);
    if(!options.length)return;
    const activeIndex = options.findIndex(option=>option===document.activeElement);
    const next = event.key==="Home"?0:event.key==="End"?options.length-1:
      event.key==="ArrowDown"?(activeIndex+1)%options.length:(activeIndex+options.length-1)%options.length;
    event.preventDefault();
    options[next]?.focus();
  }
  function setChapter(patch:Partial<Chapter>) {
    if (!current) return;
    setChapters(prev => {
      const next = prev.map(ch=>ch.id===current.id?{...ch,...patch}:ch);
      chapterSessions.set(story.id,next);
      return next;
    });
    setNotice("");
    setError("");
  }
  function select(ch:Chapter) {
    setActiveId(ch.id);
    setMenuId(null);
    setNotice("");
    setError("");
  }
  function createChapter() {
    const number = Math.max(0,...chapters.map(ch=>ch.number))+1;
    const newChapter:Chapter = {id:story.id+"-new-"+Date.now()+"-"+number,number,
      volume:chapters[0]?.volume || 1,title:"Untitled Chapter",status:"Draft",updated:"Not saved"};
    setChapters(previous=>{
      const next = [newChapter,...previous];
      chapterSessions.set(story.id,next);
      return next;
    });
    setQuery("");setFilter("all");setSort("newest");setPage(1);
    select(newChapter);
    setNotice("New draft created in this browser tab. Upload a PDF to prepare it for review.");
  }
  function handleFile(event:ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if(!file || !current || !editable) return;
    if (!file.name.toLowerCase().endsWith(".pdf") || (file.type && file.type!=="application/pdf")) {
      setError("Please choose a PDF document (.pdf).");return;
    }
    if (file.size===0 || file.size>100*1024*1024) {
      setError("PDF must not be empty or exceed 100 MB.");return;
    }
    const existing = pdfSessions.get(current.id);
    if(existing)URL.revokeObjectURL(existing.url);
    const url = URL.createObjectURL(file);
    pdfSessions.set(current.id,{file,url});
    setChapter({pdfName:file.name,pdfSize:file.size,updated:"Unsaved changes"});
    setNotice("PDF selected for this browser session. Check the preview, then save your draft.");
  }
  function saveDraft() {
    if(!current || !editable)return;
    if(!current.title.trim() || current.number<1 || current.volume<1) {
      setError("Add a chapter title, valid chapter number, and volume before saving.");return;
    }
    if(chapters.some(ch=>ch.id!==current.id && ch.number===current.number && ch.volume===current.volume)) {
      setError("Another chapter already uses that chapter number and volume.");return;
    }
    setChapter({title:current.title.trim(),status:"Draft",updated:formatDate()});
    setNotice("Draft saved in this browser tab only. It will reset after refreshing the page.");
  }
  function submitChapter() {
    if(!current || !editable)return;
    if(!current.title.trim() || current.number<1 || current.volume<1) {
      setError("Complete the chapter information before submitting.");return;
    }
    if(chapters.some(ch=>ch.id!==current.id && ch.number===current.number && ch.volume===current.volume)) {
      setError("Another chapter already uses this number and volume.");return;
    }
    if(!pdfSessions.has(current.id)) {
      setError("Upload a PDF before submitting this chapter for review.");return;
    }
    setChapter({title:current.title.trim(),status:"Pending Review",updated:formatDate()});
    setNotice("Preview status: Pending Review. This is not yet connected to the Admin review queue.");
  }
  function reviseChapter() {
    if(!current)return;
    setChapter({status:"Draft",updated:"Unsaved revision"});
    setNotice("Draft revision opened for this chapter. Replace the PDF and submit again when ready.");
  }
  function removeChapter() {
    const id = deleteTarget;
    if(!id)return;
    const uploaded = pdfSessions.get(id);
    if(uploaded)URL.revokeObjectURL(uploaded.url);
    pdfSessions.delete(id);
    const next = chapters.filter(ch=>ch.id!==id);
    chapterSessions.set(story.id,next);
    setChapters(next);
    if(activeId===id)setActiveId(next[0]?.id||"");
    setDeleteTarget(null);setMenuId(null);setPage(1);
    setNotice("Chapter removed from this local preview.");
  }
  const preview = (expanded:boolean) => (
    <div className={"rcs-viewer "+(isManga?"rcs-viewer--manga":"rcs-viewer--novel")+(expanded?" rcs-viewer--expanded":"")}>
      {activeFile?
        <iframe key={activeFile.url} src={activeFile.url+(expanded?"#toolbar=1&navpanes=0&view=FitH":"#toolbar=1&navpanes=0&view=Fit")} title={"PDF preview of "+current.title}
          className="rcs-pdf-frame"/>
        :<div className="rcs-viewer-empty">
          {isManga?
            <div className="rcs-manga-cover" style={{backgroundImage:"url('"+story.image+"')",backgroundPosition:story.position}} role="img" aria-label="Illustrative story cover"/>:
            <div className="rcs-novel-sheet"><small>{story.title}</small><span>CHAPTER {current?.number||1}</span>
              <strong>{current?.title||"Untitled Chapter"}</strong><div className="rcs-novel-rule"/>
              <p>Your light novel PDF will appear here after upload, including its original text and illustrations.</p>
            </div>
          }
          <span className="rcs-viewer-placeholder">No PDF uploaded in this session</span>
        </div>
      }
    </div>
  );

  return <div className={"rcs-studio "+(isManga?"rcs--manga":"rcs--novel")}>
    <div className="rcs-studio-toolbar">
      <div className="rcs-context">
        <button type="button" className="rcs-back" onClick={onBack}><ArrowLeft size={15}/> My Stories</button>
        <span className="rcs-context-slash">/</span><strong>{story.title}</strong>
        <span className="rcs-context-slash">/</span><span>{isManga?"Manga":"Light Novel"} Studio</span>
      </div>
      <div className="rcs-story-switcher">
        <span className="rcs-switcher-heading">SWITCH STORY</span>
        <div className="rcs-switcher-controls">
        <div className="rcs-story-selector" ref={storyMenuRef}
          onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setStoryMenuOpen(false);}}>
          <button type="button" className={"rcs-story-trigger"+(storyMenuOpen?" is-open":"")}
            ref={storyTriggerRef} aria-haspopup="listbox" aria-expanded={storyMenuOpen} aria-controls="rcs-story-options"
            aria-label={"Select "+(isManga?"Manga":"Light Novel")+" story"}
            onClick={()=>setStoryMenuOpen(open=>!open)}
            onKeyDown={event=>{
              if(event.key==="ArrowDown"||event.key==="ArrowUp"){event.preventDefault();setStoryMenuOpen(true);}
            }}>
            {isManga?<BookOpen size={15} aria-hidden="true"/>:<FileText size={15} aria-hidden="true"/>}
            <span>{story.title}</span>
            <ChevronDown size={15} className="rcs-trigger-chevron" aria-hidden="true"/>
          </button>
          {storyMenuOpen&&<div id="rcs-story-options" className="rcs-story-options"
            role="listbox" aria-label={(isManga?"Manga":"Light Novel")+" stories"}
            onKeyDown={onStoryOptionsKeyDown}>
            <div className="rcs-story-options-heading">{isManga?"Manga":"Light Novel"} · {formatStories.length} stories</div>
            {formatStories.map(item=><button type="button" role="option" key={item.id}
              className={"rcs-story-option"+(item.id===story.id?" is-selected":"")}
              aria-selected={item.id===story.id}
              onClick={()=>{
                setStoryMenuOpen(false);
                if(item.id!==story.id)onStoryChange(item.id);
                else storyTriggerRef.current?.focus();
              }}>
              <span className="rcs-story-option-art" aria-hidden="true"
                style={{backgroundImage:"url('"+item.image+"')",backgroundPosition:item.position}}/>
              <span className="rcs-story-option-copy"><strong>{item.title}</strong>
                <small>{item.chapters} published chapters</small></span>
              {item.id===story.id&&<Check size={15} aria-hidden="true"/>}
            </button>)}
          </div>}
        </div>
          <div className="rcs-format-toggle" role="group" aria-label="Story format">
            <button type="button" aria-pressed={isManga} className={isManga?"is-active":""}
              onClick={()=>{if(!isManga){const nextStory=stories.find(item=>item.format.toLowerCase()==="manga");if(nextStory)onStoryChange(nextStory.id);}}}>
              <BookOpen size={13}/> Manga
            </button>
            <button type="button" aria-pressed={!isManga} className={!isManga?"is-active":""}
              onClick={()=>{if(isManga){const nextStory=stories.find(item=>item.format.toLowerCase()!=="manga");if(nextStory)onStoryChange(nextStory.id);}}}>
              <FileText size={13}/> Light Novel
            </button>
          </div>
        </div>
      </div>
    </div>
    <section className="rcs-story-banner">
      <div className="rcs-story-art" style={{backgroundImage:"url('"+story.image+"')",backgroundPosition:story.position}} role="img" aria-label={story.title+" artwork"}/>
      <div className="rcs-story-copy"><h2>{story.title}</h2>
        <div className="rcs-story-pills"><span className="rcs-format"><BookOpen size={13}/>{isManga?"Manga":"Light Novel"}</span><span>{story.genres}</span></div>
        <p>{story.description}</p>
      </div>
      <div className="rcs-story-stats">
        <div><BookOpen size={18}/><strong>{story.chapters}</strong><small>Published chapters</small></div>
        <div><Eye size={18}/><strong>{story.views.toLocaleString("en-US")}</strong><small>Example views</small></div>
        <div><FileText size={18}/><strong>{chapters.filter(ch=>ch.status==="Draft").length}</strong><small>Drafts here</small></div>
      </div>
    </section>
    <div className="rcs-format-bar">
      <div className="rcs-format-title"><span className="rcs-format-icon">{isManga?<BookOpen size={18}/>:<FileText size={18}/>}</span>
        <div><strong>{isManga?"Manga Chapter Studio":"Light Novel Chapter Studio"}</strong>
          <small>{isManga?"Upload finished comic pages as a PDF":"Upload your finished manuscript as a PDF"}</small></div>
      </div>
      <span className="rcs-format-note">PDF-based workflow · Admin-reviewed publishing</span>
    </div>
    <div className="rcs-columns">
      <section className="rcs-panel rcs-chapters" aria-label="Chapter list">
        <div className="rcs-panel-title"><h3>Chapters <span>({chapters.length})</span></h3>
          <button className="rcs-button rcs-button--primary rcs-add" type="button" onClick={createChapter}><Plus size={15}/> New Chapter</button></div>
        <label className="rcs-search"><Search size={16}/><input value={query} placeholder="Search chapter..." aria-label="Search chapters" onChange={event=>{setQuery(event.target.value);setPage(1);}}/></label>
        <div className="rcs-filter-row">
          <select aria-label="Filter chapters by status" value={filter} onChange={event=>{setFilter(event.target.value);setPage(1);}}>
            <option value="all">All Status</option>{(["Draft","Pending Review","Approved","Rejected","Published"] as ChapterStatus[]).map(status=><option key={status}>{status}</option>)}
          </select>
          <select aria-label="Sort chapters" value={sort} onChange={event=>{setSort(event.target.value);setPage(1);}}>
            <option value="newest">Newest First</option><option value="oldest">Oldest First</option>
          </select>
        </div>
        <div className="rcs-chapter-list">
          {visible.map(ch=><div key={ch.id} className={"rcs-chapter-row"+(ch.id===current?.id?" is-selected":"")}>
            <button type="button" className="rcs-chapter-select" aria-current={ch.id===current?.id?"true":undefined} onClick={()=>select(ch)}>
              <span className="rcs-chapter-icon">{isManga?<BookOpen size={19}/>:<FileText size={19}/>}</span>
              <span className="rcs-chapter-copy"><strong>Ch. {ch.number} — {ch.title}</strong><small>Vol. {ch.volume} · {ch.pdfName?"PDF attached":ch.updated}</small></span>
              <ChapterTag status={ch.status}/>
            </button>
            <button type="button" className="rcs-row-menu-button" aria-label={"Options for chapter "+ch.number} aria-expanded={menuId===ch.id} onClick={()=>setMenuId(menuId===ch.id?null:ch.id)}><MoreHorizontal size={16}/></button>
            {menuId===ch.id&&<div className="rcs-row-menu">
              <button type="button" onClick={()=>select(ch)}><PenLine size={14}/> Open chapter</button>
              <button type="button" onClick={()=>{setDeleteTarget(ch.id);setMenuId(null);}}><Trash2 size={14}/> Delete chapter</button>
            </div>}
          </div>)}
          {!visible.length&&<div className="rcs-empty-list">No chapters match your search.</div>}
        </div>
        <div className="rcs-pagination">
          <small>Showing {filtered.length?(pageNumber-1)*pageSize+1:0}–{Math.min(pageNumber*pageSize,filtered.length)} of {filtered.length}</small>
          <div><button type="button" aria-label="Previous chapter page" disabled={pageNumber===1} onClick={()=>{setPage(pageNumber-1);setMenuId(null);}}><ChevronLeft size={16}/></button>
            <span>{pageNumber} / {pages}</span>
            <button type="button" aria-label="Next chapter page" disabled={pageNumber===pages} onClick={()=>{setPage(pageNumber+1);setMenuId(null);}}><ChevronRight size={16}/></button></div>
        </div>
      </section>

      <section className="rcs-panel rcs-details" aria-label="Selected chapter information">
        <div className="rcs-panel-title rcs-details-title"><div><span className="rcs-eyebrow">CHAPTER DETAILS</span>
          <h3>{current?"Ch. "+current.number+" — "+current.title:"Select a chapter"}</h3></div>
          {current&&<ChapterTag status={current.status}/>}</div>
        {current?<>
          <div className="rcs-field"><label htmlFor="rcs-title">Chapter Title <span>*</span></label>
            <input id="rcs-title" disabled={!editable} value={current.title} onChange={event=>setChapter({title:event.target.value})} placeholder="Chapter title"/></div>
          <div className="rcs-field-pair">
            <div className="rcs-field"><label htmlFor="rcs-number">Chapter Number <span>*</span></label>
              <input id="rcs-number" type="number" min="1" disabled={!editable} value={current.number} onChange={event=>setChapter({number:Number(event.target.value)})}/></div>
            <div className="rcs-field"><label htmlFor="rcs-volume">Volume <span>*</span></label>
              <input id="rcs-volume" type="number" min="1" disabled={!editable} value={current.volume} onChange={event=>setChapter({volume:Number(event.target.value)})}/></div>
          </div>
          <div className="rcs-upload-heading"><FileUp size={17}/><strong>Chapter File (PDF)</strong></div>
          <div className={"rcs-file-box"+(activeFile?" has-file":"")}>
            <input type="file" accept=".pdf,application/pdf" ref={fileInput} className="rcs-file-input" aria-label="Upload chapter PDF" onChange={handleFile}/>
            {activeFile?<><FileCheck2 size={28}/><div className="rcs-file-meta"><strong title={activeFile.file.name}>{activeFile.file.name}</strong><small>{fileSize(activeFile.file.size)} · PDF ready for preview</small></div></>:
              <><CloudUpload size={30}/><strong>Upload Chapter PDF</strong><small>{isManga?"Your complete manga pages in one PDF":"Your formatted novel chapter in one PDF"}</small></>}
            {editable&&<button type="button" className="rcs-button rcs-button--outline" onClick={()=>fileInput.current?.click()}><Upload size={15}/>{activeFile?"Replace PDF":"Choose PDF"}</button>}
            <small className="rcs-file-hint">PDF only · Maximum 100 MB · Browser session only</small>
          </div>
          {!editable&&<div className="rcs-locked"><CircleAlert size={16}/><span>This chapter is {current.status.toLowerCase()}. To make corrections, open a draft revision.</span>
            <button className="rcs-button rcs-button--outline" type="button" onClick={reviseChapter}>Revise Chapter</button></div>}
          {error&&<div className="rcs-alert rcs-alert--error" role="alert"><CircleAlert size={15}/>{error}</div>}
          {notice&&<div className="rcs-alert" role="status"><CheckCircle2 size={15}/>{notice}</div>}
          <div className="rcs-actions">
            <button type="button" className="rcs-button rcs-button--outline" disabled={!editable} onClick={saveDraft}><Save size={16}/> Save Draft</button>
            <button type="button" className="rcs-button rcs-button--primary" disabled={!editable} onClick={submitChapter}><Send size={16}/> Submit for Review</button>
          </div>
          <p className="rcs-help">Approval and publishing belong to Admin. Submissions here are UI-only; no admin notification is sent.</p>
        </>:<div className="rcs-empty-list">Create a chapter to upload your PDF.</div>}
      </section>

      <section className="rcs-panel rcs-preview" aria-label="Chapter PDF preview">
        <div className="rcs-panel-title"><div><h3><Eye size={18}/> {isManga?"Manga Page Preview":"Light Novel PDF Preview"}</h3>
          <small>{activeFile?"Browser PDF viewer":"Upload to see your actual chapter"}</small></div>
          <button type="button" className="rcs-icon-button" onClick={()=>setFullPreview(true)} disabled={!current} aria-label="Open full-screen chapter preview"><Maximize2 size={17}/></button>
        </div>
        {preview(false)}
        <div className="rcs-preview-footer"><span>{activeFile?<><Check size={14}/> PDF loaded</>:<><FolderOpen size={14}/> Preview unavailable</>}</span>
          <small>{isManga?"Use the PDF viewer to navigate manga pages":"Review text, illustrations, and page layout"}</small></div>
      </section>
    </div>
    <div className="rcs-session-note"><Clock3 size={15}/> This is a frontend preview. Uploads and chapter changes last only while this tab stays open and are cleared on refresh.</div>

    {fullPreview&&portalHost&&createPortal(
      <div className="rcs-modal-backdrop rcs-modal-backdrop--fullscreen" role="dialog" aria-modal="true" aria-label="Full-screen chapter PDF preview">
        <div className="rcs-modal">
          <div className="rcs-modal-header">
            <div className="rcs-modal-heading">
              <strong>{story.title} · {current?"Chapter "+current.number:"Preview"}</strong>
              <span>{activeFile?"PDF preview — use the viewer controls to zoom and navigate":isManga?"Illustrative cover — upload a PDF to preview the manga pages":"Illustrative document — upload a PDF to preview the novel"}</span>
            </div>
            <button type="button" className="rcs-icon-button" onClick={()=>setFullPreview(false)} aria-label="Close full-screen preview"><X size={22}/></button>
          </div>
          {preview(true)}
        </div>
      </div>,
      portalHost
    )}
    {deleteTarget&&<div className="rcs-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="rcs-delete-title">
      <div className="rcs-confirm"><CircleAlert size={26}/><h3 id="rcs-delete-title">Delete this chapter?</h3>
        <p>This removes its chapter details and uploaded PDF from the current preview session. This cannot be undone here.</p>
        <div><button type="button" className="rcs-button rcs-button--outline" onClick={()=>setDeleteTarget(null)}>Cancel</button>
          <button type="button" className="rcs-button rcs-button--danger" onClick={removeChapter}><Trash2 size={15}/> Delete Chapter</button></div>
      </div>
    </div>}
  </div>;
}
