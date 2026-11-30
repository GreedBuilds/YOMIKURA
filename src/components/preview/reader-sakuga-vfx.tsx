"use client";

import { useEffect } from "react";

/**
 * Reader/Author bounded Sakuga-style ink: one reusable canvas, never injected
 * inside React-managed buttons, removed on navigation/unmount. Author reuses
 * existing Sakuga wedges, speed lines, impact rings and kira glints.
 * The official Sakuga theme toggle retains its original 43-frame animation.
 */
type Burst = {x:number;y:number;time:number;kind:"hover"|"click"|"type"|"switch"};
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const lifetime={hover:270,click:430,type:310,switch:450};

export function ReaderSakugaVFX({role="reader"}:{role?:"reader"|"creator"|"admin"}){
  useEffect(()=>{
    const root=document.querySelector<HTMLElement>(".ym-role-preview.rp-"+role);
    if(!root)return;
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    // Author controls use more legible, bounded feedback; Reader motion is unchanged.
    const creatorMotion=role==="creator"||role==="admin";
    const durations=creatorMotion?{hover:410,click:590,type:395,switch:610}:lifetime;
    const canvas=document.createElement("canvas");
    canvas.className="rp-reader-fx-canvas";
    canvas.setAttribute("aria-hidden","true");
    canvas.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;z-index:2147482999;pointer-events:none;user-select:none";
    document.body.appendChild(canvas);
    // Fullscreen elements live in the browser top layer: move the ink canvas
    // into the reader stage so its feedback remains visible above the page.
    function syncCanvasHost(){
      const active=document.fullscreenElement;
      const host=active instanceof HTMLElement && root!.contains(active) ? active : document.body;
      if(canvas.parentElement!==host) host.appendChild(canvas);
    }
    document.addEventListener("fullscreenchange",syncCanvasHost);
    syncCanvasHost();
    const ctx=canvas.getContext("2d");
    if(!ctx){document.removeEventListener("fullscreenchange",syncCanvasHost);canvas.remove();return;}
    let pixelRatio=1;
    let pink="#e9a4cb",violet="#bb95cd";
    let frame=0;
    let bursts:Burst[]=[];
    const last=new WeakMap<HTMLElement,number>();
    function resize(){
      pixelRatio=Math.min(1.25,window.devicePixelRatio||1);
      canvas.width=Math.max(1,Math.round(window.innerWidth*pixelRatio));
      canvas.height=Math.max(1,Math.round(window.innerHeight*pixelRatio));
      ctx!.setTransform(pixelRatio,0,0,pixelRatio,0,0);
    }
    function glint(x:number,y:number,r:number,color:string){
      if(r<.5)return;
      ctx!.beginPath();ctx!.moveTo(x,y-r);
      ctx!.quadraticCurveTo(x+r*.12,y-r*.12,x+r*.77,y);
      ctx!.quadraticCurveTo(x+r*.12,y+r*.12,x,y+r);
      ctx!.quadraticCurveTo(x-r*.12,y+r*.12,x-r*.77,y);
      ctx!.quadraticCurveTo(x-r*.12,y-r*.12,x,y-r);
      ctx!.closePath();ctx!.fillStyle=color;ctx!.fill();
    }
    function draw(now:number){
      frame=0;
      ctx!.clearRect(0,0,window.innerWidth,window.innerHeight);
      if(motion.matches){bursts=[];return;}
      bursts=bursts.filter(b=>now-b.time<durations[b.kind]);

      for(const b of bursts){
        const t=clamp((now-b.time)/durations[b.kind],0,1);
        const fade=Math.pow(1-t,1.65);
        const grow=1-Math.pow(1-t,3);
        const radius=creatorMotion?
          (b.kind==="type"?19:b.kind==="hover"?21:b.kind==="switch"?38:32):
          (b.kind==="type"?16:b.kind==="hover"?13:b.kind==="switch"?27:23);
        ctx!.save();ctx!.globalAlpha=fade*(b.kind==="hover"?(creatorMotion?.68:.40):(creatorMotion?.93:.83));
        ctx!.strokeStyle=violet;ctx!.lineWidth=1.25;
        ctx!.beginPath();
        ctx!.ellipse(b.x,b.y,3+radius*grow,2+radius*.60*grow,-.12,0,Math.PI*2);ctx!.stroke();
        for(let i=0;i<(b.kind==="type"?3:5);i++){
          const a=(i/5)*Math.PI*2-.5;
          const near=4+radius*.12*grow,far=7+radius*.82*grow;
          ctx!.beginPath();
          ctx!.moveTo(b.x+Math.cos(a)*near,b.y+Math.sin(a)*near);
          ctx!.lineTo(b.x+Math.cos(a)*far,b.y+Math.sin(a)*far);
          ctx!.strokeStyle=i%2===0?pink:violet;ctx!.lineWidth=i%2===0?2.2:1.4;ctx!.stroke();
        }
        if(creatorMotion){
          // Reuse Sakuga's wedge / manga speed-line / kira motifs from the
          // existing interaction audit, rather than introducing new motion assets.
          const n=b.kind==="type"?3:6;
          for(let i=0;i<n;i++){
            const angle=i/n*Math.PI*2-.33;
            const inner=radius*(.18+.36*t);
            const outer=radius*(.38+.68*grow);
            const sx=b.x+Math.cos(angle)*inner,sy=b.y+Math.sin(angle)*inner;
            ctx!.beginPath();
            ctx!.moveTo(sx-Math.sin(angle)*2.2,sy+Math.cos(angle)*2.2);
            ctx!.lineTo(b.x+Math.cos(angle)*outer,b.y+Math.sin(angle)*outer);
            ctx!.lineTo(sx+Math.sin(angle)*2.2,sy-Math.cos(angle)*2.2);
            ctx!.closePath();
            ctx!.fillStyle=i%2===0?pink:violet;
            ctx!.globalAlpha=fade*(b.kind==="hover"?.48:.73);
            ctx!.fill();
          }
          ctx!.globalAlpha=fade*.64;
          for(let i=0;i<3;i++){
            const y=b.y+(i-1)*10;
            const x=b.x-radius*(.92+.07*(i%2));
            ctx!.beginPath();
            ctx!.moveTo(x,y);
            ctx!.lineTo(x+radius*(.30+.58*grow),y-(i%2?2:0));
            ctx!.strokeStyle=i%2?pink:violet;
            ctx!.lineWidth=i===1?1.8:1.1;
            ctx!.stroke();
          }
          ctx!.globalAlpha=fade*.92;
        }
        glint(b.x+radius*.70,b.y-radius*.47,(b.kind==="type"?4:creatorMotion?8:6)*Math.sin(Math.PI*t),pink);
        ctx!.restore();
      }
      if(bursts.length)frame=requestAnimationFrame(draw);
    }
    function trigger(target:HTMLElement,kind:Burst["kind"],x?:number,y?:number){
      if(motion.matches||!root!.contains(target))return;
      const time=performance.now();
      const interval=kind==="hover"?210:kind==="type"?60:80;
      if(time-(last.get(target)??-10000)<interval)return;
      last.set(target,time);
      const rect=target.getBoundingClientRect();
      if(rect.width<8||rect.height<8)return;
      const xx=x??(kind==="type"?rect.left+Math.min(30,rect.width*.20):rect.left+rect.width*.55);
      const yy=y??(rect.top+rect.height*.5);
      bursts.push({x:clamp(xx,8,window.innerWidth-8),y:clamp(yy,8,window.innerHeight-8),time,kind});
      bursts=bursts.slice(-4);  // never accumulate indefinite click layers
      if(!frame){const computed=getComputedStyle(root!);pink=computed.getPropertyValue("--ym-pink").trim()||"#e9a4cb";violet=computed.getPropertyValue("--ym-violet").trim()||"#bb95cd";frame=requestAnimationFrame(draw);}
    }
    function control(event:Event):HTMLElement|null{
      const target=event.target;
      if(!(target instanceof Element))return null;
      if(target.closest(".ym-sakuga-theme-control,sakuga-toggle,.sakuga-action-wrap,.ym-sakuga-search,.ym-sakuga-tabs"))return null;
      const el=target.closest<HTMLElement>("button:not(:disabled),a[href],input:not(:disabled),textarea:not(:disabled)");
      return el&&root!.contains(el)?el:null;
    }
    function down(event:PointerEvent){
      if(event.button!==0)return;
      const target=control(event);
      if(target)trigger(target,target.closest(".rp-tabgroup,.rp-library-page-controls,.rp-side-links,.rp-workspace-switch,.rp-role-switch,.ys-filter-group,.as-tabs,.yd-period,.yd-queue-tabs,.sc-view-picker,.ar-status-tabs,.hm-tabs,.rc-story-filters,.rc-feedback-format,.rc-feedback-tabs,.rc-insight-periods")?"switch":"click",event.clientX,event.clientY);
    }
    function over(event:PointerEvent){
      if(event.pointerType!=="mouse"&&event.pointerType!=="pen")return;
      const target=control(event);
      if(!target||target.matches("input,textarea"))return;
      if(event.relatedTarget instanceof Node&&target.contains(event.relatedTarget))return;
      trigger(target,"hover");
    }
    function input(event:Event){
      const target=control(event);
      if(target&&target.matches("input:not([type='range']):not([type='checkbox']),textarea"))trigger(target,"type");
    }
    function change(event:Event){
      const target=control(event);
      if(target&&target.matches("input[type='range'],input[type='checkbox']"))trigger(target,"switch");
    }
    function key(event:KeyboardEvent){
      if(event.repeat||!["Enter"," "].includes(event.key))return;
      const target=control(event);
      if(target&&target.matches("button,a[href]"))trigger(target,target.closest(".rp-tabgroup,.rp-side-links,.rp-workspace-switch,.rp-library-page-controls,.ys-filter-group,.as-tabs,.yd-period,.yd-queue-tabs,.sc-view-picker,.ar-status-tabs,.hm-tabs,.rc-story-filters,.rc-feedback-format,.rc-feedback-tabs,.rc-insight-periods")?"switch":"click");
    }
    function focus(event:FocusEvent){
      const target=control(event);
      if(target&&target.matches("input,textarea"))trigger(target,"hover");
    }
    function scroll(){
      if(!bursts.length)return;
      bursts=[];cancelAnimationFrame(frame);frame=0;
      ctx!.clearRect(0,0,window.innerWidth,window.innerHeight);
    }
    resize();
    document.addEventListener("pointerdown",down,{passive:true});
    document.addEventListener("pointerover",over,{passive:true});
    document.addEventListener("input",input);
    document.addEventListener("change",change);
    document.addEventListener("keydown",key);
    document.addEventListener("focusin",focus);
    root.addEventListener("scroll",scroll,{capture:true,passive:true});
    window.addEventListener("resize",resize);
    return ()=>{
      document.removeEventListener("pointerdown",down);
      document.removeEventListener("pointerover",over);
      document.removeEventListener("input",input);
      document.removeEventListener("change",change);
      document.removeEventListener("keydown",key);
      document.removeEventListener("focusin",focus);
      root.removeEventListener("scroll",scroll,true);
      window.removeEventListener("resize",resize);
      cancelAnimationFrame(frame);
      bursts=[];
      document.removeEventListener("fullscreenchange",syncCanvasHost);
      canvas.remove();
    };
  },[role]);
  return null;
}
