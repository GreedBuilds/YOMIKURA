"use client";

import {useMemo,useState,type Dispatch,type FormEvent,type ReactNode,type SetStateAction} from "react";
import {
  ArrowRight,BookOpen,CalendarCheck2,CalendarClock,CalendarDays,
  ChevronLeft,ChevronRight,Clock3,Globe2,Layers3,PauseCircle,PlayCircle
} from "lucide-react";
import {books} from "@/lib/catalog-preview";
import "./admin-scheduling.css";

type Release={
  id:number;
  title:string;
  chapter:string;
  date:string;
  time:string;
  status:"Scheduled"|"Paused"|"Published";
};
type Props={
  releases:Release[];
  readOnly?:boolean;
  scheduleBook:string;
  setScheduleBook:Dispatch<SetStateAction<string>>;
  scheduleChapter:string;
  setScheduleChapter:Dispatch<SetStateAction<string>>;
  automaticPublishing:boolean;
  onCreate:(data:{title:string;chapter:string;date:string;time:string})=>void;
  onChangeStatus:(id:number,status:Release["status"])=>void;
};

const days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const isoDate=(date:Date)=>[
  date.getFullYear(),
  String(date.getMonth()+1).padStart(2,"0"),
  String(date.getDate()).padStart(2,"0")
].join("-");
const asDate=(key:string)=>{
  const [y,m,d]=key.split("-").map(Number);
  return new Date(y,m-1,d,12);
};
const shiftDate=(key:string,amount:number)=>{
  const d=asDate(key);
  d.setDate(d.getDate()+amount);
  return isoDate(d);
};
const monthTitle=(date:Date)=>date.toLocaleDateString("en-PH",{month:"long",year:"numeric"});
const timeLabel=(value:string)=>{
  const [hh,mm]=value.split(":").map(Number);
  const h=hh%12||12;
  return h+":"+String(mm).padStart(2,"0")+" "+(hh>=12?"PM":"AM");
};
const displayDate=(key:string)=>asDate(key).toLocaleDateString("en-PH",{month:"short",day:"numeric",year:"numeric"});
function todayManila(){
  const parts=new Intl.DateTimeFormat("en-US",{
    timeZone:"Asia/Manila",year:"numeric",month:"2-digit",day:"2-digit"
  }).formatToParts(new Date());
  const get=(type:string)=>parts.find(p=>p.type===type)?.value||"";
  return get("year")+"-"+get("month")+"-"+get("day");
}
function Stat({label,value,Icon,detail}:{label:string;value:number;Icon:typeof CalendarDays;detail:string}){
  return <div className="sc-stat"><span className="sc-stat-icon"><Icon size={25}/></span><span><small>{label}</small><strong>{value}</strong><em>{detail}</em></span></div>;
}
function Card({title,Icon,action,children,className=""}:{
  title:string;Icon:typeof CalendarDays;action?:ReactNode;
  children:ReactNode;className?:string
}){
  return <section className={"sc-panel "+className}>
    <header className="sc-card-heading"><h2><Icon size={24}/>{title}</h2>{action}</header>
    {children}
  </section>;
}

export default function AdminScheduling({
  releases,scheduleBook,setScheduleBook,scheduleChapter,setScheduleChapter,
  automaticPublishing,onCreate,onChangeStatus,readOnly=false
}:Props){
  const initialDay=()=>releases
    .filter(row=>row.status!=="Published"&&row.date>=todayManila())
    .sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0]?.date||todayManila();
  const [month,setMonth]=useState(()=>asDate(initialDay()).getMonth());
  const [year,setYear]=useState(()=>asDate(initialDay()).getFullYear());
  const [selected,setSelected]=useState(initialDay);
  const [view,setView]=useState<"Month"|"Week">("Month");
  const [releaseDate,setReleaseDate]=useState("");
  const [releaseTime,setReleaseTime]=useState("20:00");
  const [error,setError]=useState("");

  const today=todayManila();
  const starts=useMemo(()=>{
    const date=view==="Month"?new Date(year,month,1,12):asDate(selected);
    const offset=date.getDay();
    date.setDate(date.getDate()-offset);
    return date;
  },[year,month,view,selected]);

  const cells=useMemo(()=>{
    const count=view==="Week"?7:42;
    return Array.from({length:count},(_,index)=>{
      const date=new Date(starts.getFullYear(),starts.getMonth(),starts.getDate()+index,12);
      return {key:isoDate(date),date,inMonth:date.getMonth()===month&&date.getFullYear()===year};
    });
  },[starts,view,month,year]);

  const scheduled=releases.filter(r=>r.status==="Scheduled");
  const pending=[...releases].filter(r=>r.status!=="Published").sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
  const startWeek=asDate(today);
  const diff=(startWeek.getDay()+6)%7;
  startWeek.setDate(startWeek.getDate()-diff);
  const endWeek=new Date(startWeek.getFullYear(),startWeek.getMonth(),startWeek.getDate()+7,12);
  const weekStart=isoDate(startWeek),weekEnd=isoDate(endWeek);
  const todayCount=releases.filter(r=>r.date===today&&r.status==="Scheduled").length;
  const weekCount=scheduled.filter(r=>r.date>=weekStart&&r.date<weekEnd).length;
  const pausedCount=releases.filter(r=>r.status==="Paused").length;

  const navigate=(direction:number)=>{
    if(view==="Month"){
      const next=new Date(year,month+direction,1,12);
      setMonth(next.getMonth());
      setYear(next.getFullYear());
    }else{
      const next=shiftDate(selected,direction*7);
      const d=asDate(next);
      setSelected(next);setMonth(d.getMonth());setYear(d.getFullYear());
    }
  };
  const selectDay=(date:string)=>{
    setSelected(date);
    setReleaseDate(date);
    const d=asDate(date);
    if(d.getMonth()!==month||d.getFullYear()!==year){
      setMonth(d.getMonth());setYear(d.getFullYear());
    }
    setError("");
  };
  const jumpToday=()=>{
    setSelected(today);setReleaseDate(today);
    const d=asDate(today);
    setYear(d.getFullYear());setMonth(d.getMonth());
    setError("");
  };
  const changeView=(next:"Month"|"Week")=>{
    setView(next);
  };
  const submit=(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();
    if(readOnly)return;
    const chapter=scheduleChapter.trim();
    if(!chapter||!scheduleBook||!releaseDate||!releaseTime){
      setError("Complete the series, chapter, date, and release time.");return;
    }
    if(releaseDate<today){
      setError("Select a release date that has not passed in Philippine time.");return;
    }
    const duplicate=releases.some(r=>r.title===scheduleBook&&r.chapter.trim().toLowerCase()===chapter.toLowerCase()&&r.status!=="Published");
    if(duplicate){
      setError("This chapter already has a scheduled or paused release.");return;
    }
    onCreate({title:scheduleBook,chapter,date:releaseDate,time:releaseTime});
    setSelected(releaseDate);
    const d=asDate(releaseDate);setMonth(d.getMonth());setYear(d.getFullYear());
    setScheduleChapter("");setError("");
  };
  const selectedReleases=releases.filter(r=>r.date===selected);

  return <div className="sc-root">
    <div className="sc-stats">
      <Stat label="Scheduled" value={scheduled.length} Icon={CalendarDays} detail="Upcoming releases"/>
      <Stat label="Today" value={todayCount} Icon={CalendarCheck2} detail="Publishing today"/>
      <Stat label="This Week" value={weekCount} Icon={Layers3} detail="Scheduled this week"/>
      <Stat label="Paused" value={pausedCount} Icon={PauseCircle} detail="Awaiting resumption"/>
    </div>
    <div className="sc-content">
      <Card title="Release Calendar" Icon={CalendarDays} className="sc-calendar"
        action={<div className="sc-calendar-controls">
          <div className="sc-view-picker" aria-label="Calendar view">
            <button type="button" className={view==="Month"?"active":""} aria-pressed={view==="Month"} onClick={()=>changeView("Month")}>Month</button>
            <button type="button" className={view==="Week"?"active":""} aria-pressed={view==="Week"} onClick={()=>changeView("Week")}>Week</button>
          </div>
          <button type="button" className="sc-today-btn" onClick={jumpToday}>Today</button>
          <div className="sc-month-switch">
            <button type="button" onClick={()=>navigate(-1)} aria-label={"Previous "+(view==="Month"?"month":"week")}><ChevronLeft size={17}/></button>
            <strong>{view==="Month"?monthTitle(new Date(year,month,1,12)):displayDate(cells[0]?.key||selected)+" – "+displayDate(cells[6]?.key||selected)}</strong>
            <button type="button" onClick={()=>navigate(1)} aria-label={"Next "+(view==="Month"?"month":"week")}><ChevronRight size={17}/></button>
          </div>
        </div>}
      >
        <div className="sc-month-intro"><span><CalendarCheck2 size={21}/><strong>{monthTitle(new Date(year,month,1,12))}</strong></span>
          <div className="sc-calendar-key">
            <span><i className="scheduled"/> Scheduled</span>
            <span><i className="multiple"/> Multiple</span>
            <span><i className="paused"/> Paused</span>
          </div>
        </div>
        <div className="sc-weekdays">{days.map(day=><span key={day}>{day}</span>)}</div>
        <div className={"sc-days "+(view==="Week"?"sc-week-mode":"")}>
          {cells.map(({key,date,inMonth})=>{
            const events=releases.filter(r=>r.date===key&&r.status!=="Published");
            const count=events.length;
            const paused=events.length>0&&events.every(r=>r.status==="Paused");
            const multiple=count>1;
            return <button type="button" key={key}
              aria-label={displayDate(key)+(count?" — "+count+" releases":"")}
              aria-pressed={selected===key}
              className={"sc-day"+(inMonth?"":" out-month")+(selected===key?" selected":"")+(key===today?" today":"")}
              onClick={()=>selectDay(key)}>
              <span className="sc-day-number">{date.getDate()}</span>
              {count>0&&<span className={"sc-day-chip "+(paused?"paused":multiple?"multiple":"")}>
                <BookOpen size={13}/>{count} {count===1?"Release":"Releases"}
              </span>}
            </button>;
          })}
        </div>
        <div className="sc-calendar-bottom">
          <div className="sc-selected-info">
            <span><CalendarDays size={15}/> {displayDate(selected)}</span>
            <strong>{selectedReleases.length===0?"No releases scheduled":selectedReleases.length+" "+(selectedReleases.length===1?"release":"releases")}</strong>
          </div>
          <span>{readOnly?"Select a date to inspect its releases.":"Select a date to set the release date."}</span>
        </div>
        <div className="sc-calendar-landscape" aria-hidden="true"/>
      </Card>
      <div className="sc-side">
        <Card title="Upcoming Publications" Icon={BookOpen}
          action={<span className="sc-upcoming-count">{scheduled.length} scheduled</span>}
          className="sc-upcoming">
          <div className="sc-publications">
            {pending.map(row=><div className={"sc-publication "+(selected===row.date?"highlight":"")} key={row.id}>
              <button type="button" className="sc-publication-info" onClick={()=>selectDay(row.date)}
                aria-label={"Select "+row.title+" release on "+displayDate(row.date)}>
                <span className="sc-date-box"><small>{asDate(row.date).toLocaleDateString("en-PH",{month:"short"})}</small><strong>{asDate(row.date).getDate()}</strong></span>
                <span className="sc-release-cover rp-cover rp-cover--" aria-hidden="true" style={{display:"none"}}/>
                {readOnly?<span className="sc-publication-thumb" aria-hidden="true"><BookOpen size={20}/></span>:<span className={"sc-publication-thumb rp-cover rp-cover--"+(books.find(b=>b.title===row.title)?.art||books[0].art)} aria-hidden="true"/>}
                <span className="sc-publication-text"><strong>{row.title}</strong><small>{row.chapter}</small><span><Clock3 size={13}/>{timeLabel(row.time)} PHT {row.status==="Paused"&&<em>Paused</em>}</span></span>
              </button>
              {!readOnly&&<button type="button" className="sc-release-control"
                aria-label={(row.status==="Paused"?"Resume":"Pause")+" "+row.title+" release"}
                title={row.status==="Paused"?"Resume release":"Pause release"}
                onClick={()=>onChangeStatus(row.id,row.status==="Paused"?"Scheduled":"Paused")}>
                {row.status==="Paused"?<PlayCircle size={19}/>:<PauseCircle size={19}/>}
              </button>}
            </div>)}
            {pending.length===0&&<p className="sc-no-releases">No upcoming publications.</p>}
          </div>
        </Card>
        <Card title="Schedule a Chapter" Icon={CalendarClock} className="sc-schedule">
          {readOnly?<div className="sc-form"><p>Automatic scheduling is not configured. Approved text chapters can be published manually from Chapters.</p><div className="sc-timezone"><Globe2 size={17}/> Asia/Manila (UTC+8)</div></div>:<form onSubmit={submit} className="sc-form">
            <label className="sc-field"><span>Series</span><select aria-label="Series" value={scheduleBook} onChange={e=>setScheduleBook(e.target.value)}>{books.map(book=><option key={book.title}>{book.title}</option>)}</select></label>
            <label className="sc-field"><span>Chapter</span><input required value={scheduleChapter} onChange={e=>setScheduleChapter(e.target.value)}
              placeholder="Chapter number and title"/></label>
            <label className="sc-field"><span>Release Date</span><input type="date" required min={today} value={releaseDate} onChange={e=>{setReleaseDate(e.target.value);setError("")}}/></label>
            <label className="sc-field"><span>Release Time</span><input type="time" required value={releaseTime} onChange={e=>setReleaseTime(e.target.value)}/></label>
            <div className="sc-timezone"><Globe2 size={17}/> Timezone: Asia/Manila (UTC+8)</div>
            {!automaticPublishing&&<p className="sc-form-error" role="status">Automated publishing is paused in Settings.</p>}
            {error&&<p className="sc-form-error" role="alert">{error}</p>}
            <div className="sc-form-actions">
              <button type="button" className="sc-clear" onClick={()=>{setScheduleChapter("");setReleaseDate("");setReleaseTime("20:00");setError("")}}>Clear</button>
              <button type="submit" className="sc-submit"><CalendarCheck2 size={17}/> Schedule Release <ArrowRight size={17}/></button>
            </div>
          </form>}
        </Card>
      </div>
    </div>
  </div>;
}
