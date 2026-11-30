import "./sakura-loading.css";

function Blossom({className=""}:{className?:string}){
 return <svg className={className} viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor">{[0,72,144,216,288].map(angle=><path key={angle} transform={`rotate(${angle} 32 32)`} d="M32 33 C15 26 17 8 25 5 Q30 2 32 9 Q35 2 40 5 C49 12 46 26 32 33Z"/>)}</g><circle cx="32" cy="32" r="4" fill="#f7c4a3"/><g stroke="#c35c93" strokeWidth=".9" opacity=".7">{[0,72,144,216,288].map(angle=><path key={angle} transform={`rotate(${angle} 32 32)`} d="M32 30V19 M32 19l-2 3 M32 19l2 3"/>)}</g></svg>
}
export default function Loading(){
 return <main className="ym-sakura-loading" role="status" aria-live="polite" aria-label="Opening Yomikura">
  <div className="ym-sakura-loader-art" aria-hidden="true"/>
  <div className="ym-sakura-loading-content">
   <div className="ym-sakura-orbit" aria-hidden="true">
    <div className="ym-sakura-orbit-track"/>
    <div className="ym-sakura-orbit-motion"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="87" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeDasharray="91 547" transform="rotate(35 100 100)"/></svg></div>
    <Blossom className="ym-sakura-flower-large"/><Blossom className="ym-sakura-flower-small"/>
    {Array.from({length:20},(_,i)=><i key={i} className="ym-sakura-orbit-star" style={{transform:`rotate(${i*18}deg) translateY(-54%)`,opacity:.3+(i%4)*.18}}/>)}
   </div>
   <h1>Opening Yomikura...</h1>
   <p>Preparing your stories, shelves, and reading space.</p>
   <div className="ym-sakura-loading-divider" aria-hidden="true"><span/><Blossom/><span/></div>
  </div>
 </main>
}
