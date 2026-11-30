import type { CSSProperties } from "react";
import "./sakura-loading.css";

const petals = [
 [12,26,16,0,8],[23,10,12,-3,10],[33,37,9,-5,12],[8,65,13,-2,9],
 [76,17,12,-7,11],[86,48,15,-4,10],[68,69,10,-6,12],[92,76,9,-3,9],
 [41,8,7,-6,13],[62,82,8,-1,11]
] as const;
function Blossom({className=""}:{className?:string}){
 return <svg className={className} viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor">{[0,72,144,216,288].map(angle=><path key={angle} transform={`rotate(${angle} 32 32)`} d="M32 33 C15 26 17 8 25 5 Q30 2 32 9 Q35 2 40 5 C49 12 46 26 32 33Z"/>)}</g><circle cx="32" cy="32" r="4" fill="var(--loader-flower-center)"/><g stroke="var(--loader-ring)" strokeWidth=".9" opacity=".7">{[0,72,144,216,288].map(angle=><path key={angle} transform={`rotate(${angle} 32 32)`} d="M32 30V19 M32 19l-2 3 M32 19l2 3"/>)}</g></svg>
}
export default function Loading(){
 return <main className="ym-sakura-loading" role="status" aria-live="polite" aria-label="Opening Yomikura">
  <div className="ym-sakura-loader-art" aria-hidden="true"/>
  <div className="ym-sakura-ambient" aria-hidden="true"/>
  <div className="ym-sakura-petals" aria-hidden="true">{petals.map(([x,y,size,delay,duration],i)=><span key={i} className="ym-sakura-petal" style={{"--x":x+"%","--y":y+"%","--size":size+"px","--delay":delay+"s","--duration":duration+"s"} as CSSProperties}><svg viewBox="0 0 24 32"><path d="M12 29C1 21 1 10 8 4L12 8 16 3C25 10 23 22 12 29Z" fill="currentColor"/><path d="M12 27Q10 15 12 9" stroke="var(--loader-flower-center)" strokeWidth=".65" fill="none"/></svg></span>)}</div>
  <div className="ym-sakura-loading-content">
   <div className="ym-sakura-orbit" aria-hidden="true">
    <div className="ym-sakura-orbit-halo"/>
    <div className="ym-sakura-orbit-track"/>
    <div className="ym-sakura-orbit-motion"><svg viewBox="0 0 200 200"><circle className="ym-sakura-trail" cx="100" cy="100" r="87" fill="none" stroke="var(--loader-ring)" strokeWidth="6" strokeLinecap="round" strokeDasharray="145 402" transform="rotate(-6 100 100)"/><circle cx="100" cy="100" r="87" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeDasharray="72 475" transform="rotate(70 100 100)"/></svg></div>
    <div className="ym-sakura-blossom-orbit"><Blossom className="ym-sakura-flower-large"/><Blossom className="ym-sakura-flower-small"/></div>
    {Array.from({length:16},(_,i)=><i key={i} className="ym-sakura-orbit-star" style={{"--angle":i*22.5+"deg","--delay":-(i%7)*.37+"s"} as CSSProperties}/>)}
   </div>
   <h1>Opening Yomikura<span className="ym-sakura-ellipsis" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></h1>
   <p>Preparing your stories, shelves, and reading space.</p>
   <div className="ym-sakura-loading-divider" aria-hidden="true"><span/><Blossom/><span/></div>
  </div>
 </main>
}
