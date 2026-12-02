"use client";
import {useId,useState} from "react";
import {ArrowRight,BarChart3,BookOpen,Clock3,Eye,Star,UsersRound,Trophy,MessageSquareText} from "lucide-react";
import "./story-insights.css";
type RankPlace=1|2|3;
const rankFinishes={
  1:{light:"#fff4bb",shine:"#ffd66d",mid:"#e9aa40",dark:"#9d5d21",gem:"#f59bcc",label:"Gold"},
  2:{light:"#fff6ff",shine:"#e8dafa",mid:"#b8a3df",dark:"#7c68a7",gem:"#bb80eb",label:"Silver"},
  3:{light:"#ffe9cc",shine:"#f5c296",mid:"#d9906d",dark:"#99556a",gem:"#eea6b5",label:"Bronze"}
} as const;

function RankEmblem({place}:{place:RankPlace}){
  const finish=rankFinishes[place];
  const metalId="rc-rank-metal-"+place;
  const glowId="rc-rank-glow-"+place;
  const jewelId="rc-rank-jewel-"+place;
  const centerX=55,centerY=66;
  return <span className={"rc-insight-rank-emblem rc-insight-rank-emblem--"+place}
    aria-label={place===1?"First place":place===2?"Second place":"Third place"} role="img">
    <svg viewBox="0 0 110 126" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={metalId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={finish.light}/>
          <stop offset="24%" stopColor={finish.shine}/>
          <stop offset="53%" stopColor={finish.dark}/>
          <stop offset="75%" stopColor={finish.shine}/>
          <stop offset="100%" stopColor={finish.light}/>
        </linearGradient>
        <radialGradient id={jewelId}>
          <stop offset="0%" stopColor="#fff7ff"/>
          <stop offset="50%" stopColor={finish.gem}/>
          <stop offset="100%" stopColor={finish.dark}/>
        </radialGradient>
        <filter id={glowId} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="3"/>
        </filter>
      </defs>
      <ellipse cx={centerX} cy={centerY} rx="37" ry="39" fill={finish.mid} opacity=".22"
        filter={"url(#"+glowId+")"}/>
      <ellipse cx={centerX} cy={centerY} rx="35" ry="37" fill="#241a31" opacity=".93"/>
      <ellipse cx={centerX} cy={centerY} rx="37" ry="39"
        fill="none" stroke={finish.dark} strokeWidth="5" opacity=".6"/>
      <ellipse cx={centerX} cy={centerY} rx="36" ry="38"
        fill="none" stroke={"url(#"+metalId+")"} strokeWidth="3.6"/>
      <ellipse cx={centerX} cy={centerY} rx="30.5" ry="32.5"
        fill="none" stroke={finish.light} strokeWidth=".9" opacity=".8"/>
      {/* A pair of blooming laurel branches frames each medallion. */}
      {[false,true].map(mirror=><g key={String(mirror)}
        transform={mirror?"translate(110 0) scale(-1 1)":undefined}>
        <path d="M 33 98 C 13 85 10 68 16 44"
          fill="none" stroke={"url(#"+metalId+")"} strokeWidth="2.1"/>
        {[
          {x:22,y:89,r:-56},{x:16,y:78,r:-42},{x:14,y:66,r:-28},
          {x:15,y:54,r:-17},{x:20,y:43,r:9}
        ].map((leaf,i)=><ellipse key={i} cx={leaf.x} cy={leaf.y}
          rx="4.1" ry={i===0?9.5:8.5} transform={"rotate("+leaf.r+" "+leaf.x+" "+leaf.y+")"}
          fill={"url(#"+metalId+")"} stroke={finish.dark} strokeWidth=".65"/>)}
      </g>)}
      {/* Crown for the champion; faceted gemstones for second and third. */}
      {place===1?<g>
        <path d="M 30 29 L 26 10 L 41 19 L 55 3 L 69 19 L 84 10 L 80 29 Z"
          fill={"url(#"+metalId+")"} stroke={finish.dark} strokeWidth="1.8"/>
        <path d="M 30 30 Q 55 26 80 30 L 80 35 Q 55 32 30 35 Z"
          fill={"url(#"+metalId+")"} stroke={finish.light} strokeWidth=".8"/>
        <path d="M 55 9 L 61 19 L 55 28 L 49 19 Z" fill={"url(#"+jewelId+")"}
          stroke={finish.light} strokeWidth="1"/>
        <circle cx="29" cy="11" r="2.3" fill={finish.light}/>
        <circle cx="81" cy="11" r="2.3" fill={finish.light}/>
      </g>:<g>
        <path d="M 55 13 L 67 29 L 55 40 L 43 29 Z"
          fill={"url(#"+metalId+")"} stroke={finish.light} strokeWidth="1.3"/>
        <path d="M 55 19 L 62 29 L 55 35 L 48 29 Z"
          fill={"url(#"+jewelId+")"} stroke={finish.light} strokeWidth=".9"/>
        <path d="M 42 31 L 34 38 M 68 31 L 76 38"
          fill="none" stroke={"url(#"+metalId+")"} strokeWidth="2" strokeLinecap="round"/>
      </g>}
      {/* Numeral remains prominent even at compact UI sizes. */}
      <text x="55" y="84" textAnchor="middle"
        fill={finish.dark} stroke={finish.dark} strokeWidth="3.5"
        paintOrder="stroke" fontSize="54" fontFamily="Georgia, serif" fontWeight="bold">{place}</text>
      <text x="55" y="83" textAnchor="middle"
        fill={"url(#"+metalId+")"} stroke={finish.light} strokeWidth=".35"
        fontSize="54" fontFamily="Georgia, serif" fontWeight="bold">{place}</text>
      {/* Sakura bow at the foot of the ring. */}
      <path d="M 43 108 L 27 102 L 29 118 L 45 112 Z M 67 108 L 83 102 L 81 118 L 65 112 Z"
        fill={"url(#"+metalId+")"} stroke={finish.dark} strokeWidth="1"/>
      {Array.from({length:5},(_,i)=><ellipse key={i} cx="55" cy="105" rx="5" ry="10"
        fill="#ffcee9" stroke={finish.mid} strokeWidth=".8"
        transform={"rotate("+(i*72)+" 55 114)"} />)}
      <circle cx="55" cy="114" r="3" fill={finish.shine}/>
      <path d="M 93 35 L 93 48 M 86.5 41.5 L 99.5 41.5"
        stroke={finish.light} strokeWidth="1.2" strokeLinecap="round" opacity=".95"/>
      <circle cx="93" cy="41.5" r="2" fill={finish.light}/>
    </svg>
  </span>;
}


type Story={id:string;title:string;format:string};
type Rating={id:string;series_id:string;user_id:string;stars:number;created_at:string;series:{title:string}};
function Trend({ratings,days}:{ratings:Rating[];days:number}){
 const id=useId().replace(/:/g,"");
 const now=new Date();const end=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate())+86400000;
 const start=end-days*86400000;
 const bins=days===7?7:days===30?6:9;
 const rows=Array.from({length:bins},(_,i)=>({start:start+Math.floor(i*days/bins)*86400000,end:start+Math.floor((i+1)*days/bins)*86400000,count:0}));
 for(const r of ratings){const t=Date.parse(r.created_at);const b=rows.find(x=>t>=x.start&&t<x.end);if(b)b.count++}
 const max=Math.max(4,Math.ceil(Math.max(...rows.map(x=>x.count))/4)*4);
 const points=rows.map((r,i)=>({x:53+i*687/(bins-1),y:200-r.count/max*186}));
 const line=points.map((p,i)=>(i?"L":"M")+p.x+" "+p.y).join(" ");
 return <div className="rc-insight-trend"><div className="rc-insight-trend-value"><strong>{rows.reduce((sum,r)=>sum+r.count,0)}</strong><small>Recorded ratings · Last {days} days (UTC)</small></div><div className="rc-insight-plot"><svg viewBox="0 0 760 240" role="img" aria-label={"Recorded ratings per period: "+rows.map(r=>r.count).join(", ")}><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--ym-theme-pink)" stopOpacity=".35"/><stop offset="100%" stopColor="var(--ym-theme-violet)" stopOpacity=".03"/></linearGradient></defs>{Array.from({length:5},(_,i)=><g key={i}><line x1="53" x2="747" y1={14+i*46.5} y2={14+i*46.5} stroke="currentColor" opacity=".16"/><text x="41" y={18+i*46.5} textAnchor="end" fill="currentColor" fontSize="11">{max*(4-i)/4}</text></g>)}<path d={line+" L 740 200 L 53 200 Z"} fill={"url(#"+id+")"}/><path d={line} fill="none" stroke="var(--ym-theme-violet)" strokeWidth="3"/>{points.map((p,i)=><g key={i}><circle cx={p.x} cy={p.y} r="4" fill="var(--ym-theme-paper)" stroke="var(--ym-theme-violet)" strokeWidth="2"/><title>{rows[i].count+" ratings"}</title><text x={p.x} y="229" textAnchor="middle" fill="currentColor" fontSize="10">{new Date(rows[i].start).toLocaleDateString("en",{month:"short",day:"numeric",timeZone:"UTC"})}</text></g>)}</svg></div>{!rows.some(r=>r.count)&&<p className="rc-live-muted">No ratings recorded in this period.</p>}</div>
}
export default function StoryInsights({stories,ratings,onBrowseStories,onViewFeedback}:{stories:Story[];ratings:Rating[];onBrowseStories:()=>void;onViewFeedback:()=>void}){
 const [days,setDays]=useState(7);
 const total=ratings.length,average=total?(ratings.reduce((s,r)=>s+r.stars,0)/total).toFixed(1):"—";
 const top=stories.map(s=>({...s,count:ratings.filter(r=>r.series_id===s.id).length})).filter(s=>s.count>0).sort((a,b)=>b.count-a.count||a.title.localeCompare(b.title)).slice(0,3);
 const distribution=[5,4,3,2,1].map(stars=>({stars,count:ratings.filter(r=>r.stars===stars).length}));
 return <div className="rc-insights"><div className="rc-insight-summary">{[{label:"Recorded ratings",value:total,Icon:Star},{label:"Rating participants",value:new Set(ratings.map(r=>r.user_id)).size,Icon:UsersRound},{label:"Average rating",value:average,Icon:Star},{label:"Chapter views",value:"—",Icon:Eye}].map(item=><div className="rc-insight-kpi" key={item.label}><span className="rc-insight-kpi-icon"><item.Icon size={21}/></span><div className="rc-insight-kpi-info"><strong>{item.value}</strong><small>{item.label}</small></div></div>)}</div>
 <div className="rc-insight-primary"><section className="rc-insight-surface rc-insight-trend-panel"><div className="rc-insight-panel-header"><h2><BarChart3 size={21}/> Reader Rating Trend</h2><div className="rc-insight-periods" role="group" aria-label="Chart period">{[7,30,90].map(d=><button key={d} type="button" aria-pressed={days===d} className={days===d?"is-active":""} onClick={()=>setDays(d)}>{d} Days</button>)}</div></div><Trend ratings={ratings} days={days}/></section><section className="rc-insight-surface rc-insight-breakdown"><h2><Star size={20}/> Rating Distribution</h2><div className="rc-live-distribution">{distribution.map(r=><div key={r.stars}><span>{r.stars} <Star size={13}/></span><span className="rc-insight-story-track"><span style={{width:(total?r.count/total*100:0)+"%"}}/></span><strong>{r.count}</strong></div>)}</div></section></div>
 <div className="rc-insight-secondary"><section className="rc-insight-surface rc-insight-top-stories"><div className="rc-insight-panel-header"><h2><Trophy size={20}/> Top Stories by Ratings</h2><button type="button" className="rc-insight-view-all" onClick={onBrowseStories}>View All <ArrowRight size={15}/></button></div><div className="rc-insight-story-list">{top.map((s,i)=><div className="rc-insight-story" key={s.id}><RankEmblem place={(i+1) as RankPlace}/><span className="rc-insight-story-art rc-live-cover"><BookOpen size={23}/></span><div className="rc-insight-story-main"><strong>{s.title}</strong><small>{s.format==="manga"?"Manga":"Light Novel"}</small></div><div className="rc-insight-story-results"><span>{s.count} ratings</span><div className="rc-insight-story-track"><span style={{width:s.count/top[0].count*100+"%"}}/></div></div></div>)}{!top.length&&<div className="rc-live-empty"><Trophy size={30}/><strong>No ranked stories yet</strong><p>Rankings appear when readers rate your stories.</p></div>}</div></section><section className="rc-insight-surface rc-insight-activity"><div className="rc-insight-panel-header"><h2><Clock3 size={20}/> Recent Activity</h2><button type="button" className="rc-insight-view-all" onClick={onViewFeedback}>View All <ArrowRight size={15}/></button></div><div className="rc-insight-activity-list">{ratings.slice(0,5).map(r=><div key={r.id}><span className="rc-insight-activity-icon"><MessageSquareText size={17}/></span><span>{r.series.title} received a {r.stars}-star rating</span><time dateTime={r.created_at}>{new Date(r.created_at).toLocaleDateString("en-PH",{timeZone:"Asia/Manila"})}</time></div>)}{!total&&<div className="rc-live-empty"><Clock3 size={30}/><strong>No recent ratings</strong></div>}</div></section></div><p className="rc-live-muted">Insights reflect up to 100 recent published ratings. Chapter views, readership and engagement-rate tracking are not connected.</p></div>
}
