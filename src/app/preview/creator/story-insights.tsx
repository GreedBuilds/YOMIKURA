"use client";

import {useId,useMemo,useState} from "react";
import {
  ArrowRight, BarChart3, Bookmark, BookOpen, Clock3, Eye, Heart,
  Layers3, MessageSquareText, Star, TrendingUp, Trophy, UsersRound
} from "lucide-react";
import "./story-insights.css";

type StoryInfo={
  id:string;title:string;format:string;image:string;position:string;
  chapters:number;views:number;favorites:number;
};
type Period="7d"|"30d"|"90d";
type Metric="overview"|"views"|"readers"|"reactions"|"engagement";
type InsightPoint={label:string;views:number;readers:number;reactions:number;engagement:number};

// Local design data for the current frontend phase; replace with analytics API
// values when the publishing backend is connected. Not presented as live data.
const series:Record<Period,InsightPoint[]>={
  "7d":[
    {label:"Mon",views:420,readers:64,reactions:0,engagement:8.4},
    {label:"Tue",views:560,readers:85,reactions:1,engagement:9.2},
    {label:"Wed",views:510,readers:78,reactions:1,engagement:8.8},
    {label:"Thu",views:760,readers:105,reactions:2,engagement:10.1},
    {label:"Fri",views:620,readers:98,reactions:1,engagement:9.8},
    {label:"Sat",views:990,readers:143,reactions:3,engagement:12.5},
    {label:"Sun",views:960,readers:151,reactions:2,engagement:12.0}
  ],
  "30d":[
    {label:"W1",views:1800,readers:225,reactions:1,engagement:7.4},
    {label:"W2",views:2250,readers:298,reactions:2,engagement:8.5},
    {label:"W3",views:2470,readers:326,reactions:3,engagement:8.2},
    {label:"W4",views:2390,readers:319,reactions:2,engagement:9.5},
    {label:"W5",views:3260,readers:386,reactions:3,engagement:10.7},
    {label:"W6",views:3020,readers:405,reactions:4,engagement:11.1},
    {label:"W7",views:3240,readers:431,reactions:5,engagement:12.0}
  ],
  "90d":[
    {label:"May",views:5000,readers:290,reactions:2,engagement:6.3},
    {label:"Jun",views:6900,readers:341,reactions:3,engagement:7.7},
    {label:"Jul",views:7400,readers:390,reactions:4,engagement:8.4},
    {label:"Aug",views:7800,readers:416,reactions:4,engagement:9.0},
    {label:"Sep",views:8500,readers:467,reactions:5,engagement:9.5},
    {label:"Oct",views:9300,readers:502,reactions:6,engagement:11.0},
    {label:"Nov",views:10400,readers:558,reactions:8,engagement:12.0}
  ]
};
const navigation:{id:Metric;label:string;Icon:typeof Layers3}[]=[
  {id:"overview",label:"Overview",Icon:Layers3},
  {id:"views",label:"Views",Icon:Eye},
  {id:"readers",label:"Readers",Icon:UsersRound},
  {id:"reactions",label:"Reactions",Icon:MessageSquareText},
  {id:"engagement",label:"Engagement",Icon:TrendingUp}
];
const activityFeed=[
  {id:1,Icon:Eye,text:"The Sakura Archive · Chapter 42 received 320 views",when:"2 hours ago"},
  {id:2,Icon:Bookmark,text:"Moonlit Contract was added to 18 reader libraries",when:"4 hours ago"},
  {id:3,Icon:MessageSquareText,text:"Readers shared 5 reactions on The Sakura Archive",when:"6 hours ago"},
  {id:4,Icon:UsersRound,text:"21 new readers discovered your stories",when:"Today"}
];
const number=(value:number)=>value.toLocaleString("en-US");
const compact=(value:number)=>value>=1000?
  (value/1000).toFixed(1).replace(/\.0$/,"")+"k":number(value);
function smoothPath(points:{x:number;y:number}[]){
  if(!points.length)return "";
  if(points.length===1)return "M "+points[0].x+" "+points[0].y;
  let path="M "+points[0].x+" "+points[0].y;
  for(let i=0;i<points.length-1;i++){
    const p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1];
    const p3=points[Math.min(points.length-1,i+2)];
    const cp1x=p1.x+(p2.x-p0.x)/6,cp1y=p1.y+(p2.y-p0.y)/6;
    const cp2x=p2.x-(p3.x-p1.x)/6,cp2y=p2.y-(p3.y-p1.y)/6;
    path+=" C "+cp1x+" "+cp1y+" "+cp2x+" "+cp2y+" "+p2.x+" "+p2.y;
  }
  return path;
}
function InsightTrend({period,metric}:{period:Period;metric:Metric}){
  const gradientId=useId().replace(/:/g,"");
  const rows=series[period];
  const key=metric==="overview"?"views":metric;
  const title=metric==="overview"?"Chapter Views":
    metric==="views"?"Chapter Views":metric==="readers"?"Unique Readers":
    metric==="reactions"?"Reader Reactions":"Engagement Rate";
  const values=rows.map(row=>row[key]);
  const max=Math.max(1,...values);
  const ceil=max>100?Math.ceil(max/100)*100:Math.ceil(max*1.2);
  const maxValue=metric==="engagement"?Math.max(15,Math.ceil(max/5)*5):ceil;
  const chart={x:53,y:14,width:687,height:186};
  const xAt=(index:number)=>chart.x+(index/(rows.length-1))*chart.width;
  const yAt=(value:number)=>chart.y+chart.height-(value/maxValue)*chart.height;
  const points=values.map((value,i)=>({x:xAt(i),y:yAt(value)}));
  const line=smoothPath(points);
  const bottom=chart.y+chart.height;
  const area=line+" L "+points[points.length-1].x+" "+bottom+
    " L "+points[0].x+" "+bottom+" Z";
  const formatValue=(value:number)=>key==="engagement"?value.toFixed(value%1?1:0)+"%":number(value);
  const total=key==="engagement"?rows[rows.length-1].engagement:
    values.reduce((sum,value)=>sum+value,0);
  return <div className="rc-insight-trend">
    <div className="rc-insight-trend-value">
      <strong>{key==="engagement"?total.toFixed(1)+"%":number(total)}</strong>
      <span className="rc-insight-growth"><TrendingUp size={12}/> +12.6%</span>
      <small>{title} · Last {period==="7d"?"7 Days":period==="30d"?"30 Days":"90 Days"}</small>
    </div>
    <div className="rc-insight-plot">
      <svg role="img" aria-label={title+" trend over the last "+period}
        viewBox="0 0 760 240" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradientId+"-shade"} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ec86db" stopOpacity=".40"/>
            <stop offset="100%" stopColor="#9b73e4" stopOpacity=".025"/>
          </linearGradient>
          <linearGradient id={gradientId+"-stroke"} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ab90ed"/>
            <stop offset="55%" stopColor="#e9a0ec"/>
            <stop offset="100%" stopColor="#dc7ad5"/>
          </linearGradient>
          <filter id={gradientId+"-glow"} x="-25%" y="-50%" width="150%" height="200%">
            <feGaussianBlur stdDeviation="4"/>
          </filter>
        </defs>
        {Array.from({length:5},(_,i)=>{
          const y=chart.y+i*chart.height/4;
          const label=maxValue*(4-i)/4;
          return <g key={i}>
            <line x1={chart.x} x2="747" y1={y} y2={y} stroke="currentColor" strokeOpacity=".16"/>
            <text x="41" y={y+4} textAnchor="end" fontSize="11" fill="currentColor" opacity=".75">
              {key==="engagement"?label.toFixed(0)+"%":compact(Math.round(label))}
            </text>
          </g>;
        })}
        <path d={area} fill={"url(#"+gradientId+"-shade)"}/>
        <path d={line} fill="none" stroke="#df82d4" strokeWidth="9" opacity=".18" filter={"url(#"+gradientId+"-glow)"}/>
        <path d={line} fill="none" stroke={"url(#"+gradientId+"-stroke)"} strokeWidth="3.2" strokeLinecap="round"/>
        {points.map((point,i)=><g key={rows[i].label}>
          <circle cx={point.x} cy={point.y} r="8" fill="#e493e5" opacity=".17"/>
          <circle cx={point.x} cy={point.y} r="4.8" fill="#fff1fb" stroke="#d37ad4" strokeWidth="2.3"/>
          <title>{rows[i].label+": "+formatValue(values[i])}</title>
          <text x={point.x} y="229" textAnchor="middle" fontSize="11" fill="currentColor" opacity=".88">
            {rows[i].label}
          </text>
        </g>)}
      </svg>
    </div>
  </div>;
}

export default function StoryInsights({
 stories,onBrowseStories,onViewFeedback
}:{
 stories:StoryInfo[];onBrowseStories:()=>void;onViewFeedback:()=>void;
}){
  const [metric,setMetric]=useState<Metric>("overview");
  const [period,setPeriod]=useState<Period>("7d");
  const totalViews=stories.reduce((sum,story)=>sum+story.views,0);
  const top=useMemo(()=>stories.filter(story=>story.views>0)
    .slice().sort((a,b)=>b.views-a.views).slice(0,3),[stories]);
  const maxViews=top[0]?.views||1;
  const breakdown=[
    {label:"Chapter Views",value:76,Icon:Eye,color:"a"},
    {label:"Unique Readers",value:15,Icon:UsersRound,color:"b"},
    {label:"Reactions",value:7,Icon:MessageSquareText,color:"c"},
    {label:"Bookmarks",value:2,Icon:Bookmark,color:"d"}
  ];
  return <div className="rc-insights">
    <div className="rc-insight-summary">
      {[
        {label:"Total Views",value:compact(totalViews),growth:"+8.4%",Icon:Eye,kind:"views"},
        {label:"Unique Readers",value:"1.4k",growth:"+6.1%",Icon:UsersRound,kind:"readers"},
        {label:"Total Reactions",value:"32",growth:"+18.8%",Icon:MessageSquareText,kind:"reactions"},
        {label:"Engagement Rate",value:"+12%",growth:"",Icon:TrendingUp,kind:"engagement"}
      ].map((item,i)=><div className="rc-insight-kpi" key={item.label}>
        <span className="rc-insight-kpi-icon"><item.Icon size={21}/></span>
        <div className="rc-insight-kpi-info"><strong>{item.value}</strong><small>{item.label}</small></div>
        {item.growth&&<span className="rc-insight-kpi-change"><TrendingUp size={12}/>{item.growth}</span>}
        <svg className="rc-insight-spark" viewBox="0 0 110 36" aria-hidden="true">
          <path d={i===3?"M2 22 C22 30 27 6 48 15 S75 28 108 4":
            "M2 24 C16 18 23 27 37 19 S59 28 72 15 S94 22 108 9"}
            fill="none" stroke={i===3?"#db8ce7":"#a19ff7"} strokeWidth="2.3" strokeLinecap="round"/>
        </svg>
      </div>)}
    </div>

    <div className="rc-insight-tabs" role="tablist" aria-label="Insights view">
      {navigation.map(item=><button key={item.id} type="button" role="tab"
        aria-selected={metric===item.id} className={metric===item.id?"is-active":""}
        onClick={()=>setMetric(item.id)}><item.Icon size={16}/>{item.label}</button>)}
    </div>

    <div className="rc-insight-primary">
      <section className="rc-insight-surface rc-insight-trend-panel" aria-label="Engagement trend">
        <div className="rc-insight-panel-header">
          <h2><BarChart3 size={21}/> {metric==="readers"?"Reader Growth":
            metric==="reactions"?"Reaction Trend":metric==="engagement"?"Engagement Trend":
            "Engagement Trend"}</h2>
          <div className="rc-insight-periods" role="group" aria-label="Chart period">
            {([["7d","7 Days"],["30d","30 Days"],["90d","90 Days"]] as const)
              .map(([value,label])=><button key={value} type="button"
                aria-pressed={period===value} className={period===value?"is-active":""}
                onClick={()=>setPeriod(value)}>{label}</button>)}
          </div>
        </div>
        <InsightTrend period={period} metric={metric}/>
      </section>
      <section className="rc-insight-surface rc-insight-breakdown" aria-label="Engagement breakdown">
        <h2><BarChart3 size={20}/> Engagement Breakdown</h2>
        <div className="rc-insight-breakdown-content">
          <div className="rc-insight-donut" role="img" aria-label="Activity mix: 76% chapter views, 15% unique readers, 7% reactions, 2% bookmarks">
            <div><strong>{compact(totalViews)}</strong><span>Total Views</span></div>
          </div>
          <div className="rc-insight-legend">
            {breakdown.map(item=><div key={item.label}>
              <span className={"rc-insight-legend-symbol rc-insight-legend-symbol--"+item.color}><item.Icon size={15}/></span>
              <span>{item.label}</span><strong>{item.value}%</strong>
            </div>)}
          </div>
        </div>
      </section>
    </div>

    <div className="rc-insight-secondary">
      <section className="rc-insight-surface rc-insight-top-stories">
        <div className="rc-insight-panel-header">
          <h2><Trophy size={20}/> Top Stories by Engagement</h2>
          <button type="button" className="rc-insight-view-all" onClick={onBrowseStories}>
            View All <ArrowRight size={15}/>
          </button>
        </div>
        <div className="rc-insight-story-list">
          {top.map((story,i)=><div className="rc-insight-story" key={story.id}>
            <span className={"rc-insight-rank rc-insight-rank--"+(i+1)}>{i+1}</span>
            <span className="rc-insight-story-art" role="img" aria-label={story.title+" cover"}
              style={{backgroundImage:"url('"+story.image+"')",backgroundPosition:story.position}}/>
            <div className="rc-insight-story-main">
              <strong>{story.title}</strong>
              <small>{story.format} · {story.chapters} Chapters</small>
            </div>
            <div className="rc-insight-story-results">
              <span>{number(story.views)} views</span>
              <small><Heart size={12}/>{number(story.favorites)} favorites</small>
              <div className="rc-insight-story-track"><span style={{width:(story.views/maxViews*100)+"%"}}/></div>
            </div>
          </div>)}
        </div>
      </section>

      <section className="rc-insight-surface rc-insight-activity">
        <div className="rc-insight-panel-header">
          <h2><Clock3 size={20}/> Recent Activity</h2>
          <button type="button" className="rc-insight-view-all" onClick={onViewFeedback}>
            View All <ArrowRight size={15}/>
          </button>
        </div>
        <div className="rc-insight-activity-list">
          {activityFeed.map(item=><div key={item.id}>
            <span className="rc-insight-activity-icon"><item.Icon size={17}/></span>
            <span>{item.text}</span>
            <time>{item.when}</time>
          </div>)}
        </div>
      </section>
    </div>
  </div>;
}
