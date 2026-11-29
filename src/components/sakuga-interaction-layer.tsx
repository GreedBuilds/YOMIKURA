"use client";
import { useEffect } from "react";

/**
 * Local adaptation of original Sakuga VFX MIT-licensed ink wedges (ticks),
 * manga speed lines (lines), burst and kira glints.
 * https://github.com/finktheartist/sakuga-vfx
 *
 * Official Sakuga custom elements remain unchanged. This adapter covers
 * semantic links/cards/buttons for which upstream has no dedicated component.
 * All particles stay INSIDE their element's canvas (never global over headers).
 */
type Point={x:number;y:number};
// Invoke the actual MIT-licensed Sakuga FX primitive effects on native auth
// inputs. This preserves native password/autocomplete/required validation and
// avoids a second form control shadow-root for sensitive credential fields.
type NativeSakugaFX = {
  at: (element: HTMLElement, fx?: number, fy?: number) => {x: number; y: number; w: number; h: number};
  puff: (x: number, y: number, options: {n: number; size: number; vx?: number; vy: number; life: number; spread?: number}) => void;
  shards: (x: number, y: number, options: {n: number; speed: number; size: number; life: number}) => void;
  kira: (x: number, y: number, options: {r: number; life: number; col: string}) => void;
};

type State={canvas:HTMLCanvasElement;frame:number};
const CLICKABLE="a[href],button,label.upload-drop,label.check-line";
const NATIVE=".sakuga-action-wrap,.sakuga-checkbox-wrap,.ym-sakuga-search,.ym-sakuga-tabs,.ym-sakuga-rating,.ym-sakuga-theme-control,sakuga-button,sakuga-tabs,sakuga-input,sakuga-rating,sakuga-checkbox,sakuga-toggle";
const limit=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n));
const ease=(k:number)=>1-Math.pow(1-limit(k,0,1),3);
function interactive(origin:EventTarget|null):HTMLElement|null{
  if(!(origin instanceof Element))return null;
  const item=origin.closest<HTMLElement>(CLICKABLE);
  // Stateful Reader/Admin workspaces should not have transient canvas nodes
  // injected into React-controlled buttons. Prevent ghosting on rapid clicks.
  // Original Sakuga custom-element animations, including theme toggle, remain.
  if(!item||item.closest(".ym-role-preview")||item.closest(NATIVE)||item.matches("[disabled],[aria-disabled='true'],[data-sakuga-ink='off']"))return null;
  return item;
}
export function SakugaInteractionLayer(){
  useEffect(()=>{
    const animating=new Map<HTMLElement,State>();
    const played=new WeakMap<HTMLElement,number>();
    const lastTyped=new WeakMap<HTMLElement,number>();
    const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
    let active=true;
    function discard(item:HTMLElement){
      const run=animating.get(item);
      if(!run)return;
      cancelAnimationFrame(run.frame);
      run.canvas.remove();
      animating.delete(item);
    }
    function ink(item:HTMLElement,point:Point|null,mode:"hover"|"press"|"focus"){
      if(!active||preference.matches)return;
      const time=performance.now();
      if(time-(played.get(item)??-10000)<(mode==="hover"?175:85))return;
      played.set(item,time);
      const box=item.getBoundingClientRect(),width=box.width,height=box.height;
      if(width<12||height<12||width>5000)return;
      discard(item);
      if(animating.size>=4){const oldest=animating.keys().next().value;if(oldest)discard(oldest);}
      const small=item.matches(".ym-navlinks a,.ym-theme,.ym-footer-col a,.password-toggle,.ym-hero-indicators button")
        || ["compact","tab"].includes(item.dataset.sakugaInk||"");
      const large=["panel","card"].includes(item.dataset.sakugaInk||"");
      const radius=limit(Math.min(width,height)*(small?0.59:large?0.78:0.69),16,large?78:54);
      const x=limit(point?.x??(small?width*.5:width*.72),8,Math.max(8,width-8));
      const y=limit(point?.y??(small?height*.5:height*.29),7,Math.max(7,height-7));
      const canvas=document.createElement("canvas");
      canvas.className="ym-sakuga-local-canvas";
      canvas.setAttribute("aria-hidden","true");
      const dpr=Math.min(window.devicePixelRatio||1,1.5);
      canvas.width=Math.ceil(width*dpr);canvas.height=Math.ceil(height*dpr);
      const ctx=canvas.getContext("2d");
      if(!ctx)return;
      ctx.scale(dpr,dpr);
      item.classList.add("ym-sakuga-ink-host");
      item.appendChild(canvas);
      const css=getComputedStyle(item);
      const violet=css.getPropertyValue("--ym-violet").trim()||css.getPropertyValue("--violet-deep").trim()||"#bba5eb";
      const pink=css.getPropertyValue("--ym-pink").trim()||css.getPropertyValue("--rose").trim()||"#f1b3d0";
      const count=small?4:large?10:7;
      const wedges=Array.from({length:count},(_,i)=>({
        a:i/count*Math.PI*2+(i%2?.14:-.1),
        length:radius*(.8+Math.random()*.4),
        weight:small?2.3:3.2+Math.random()*2
      }));
      const lifespan=mode==="hover"?440:small?475:590;
      const start=performance.now();
      function paint(at:number){
        if(!active||preference.matches||!item.isConnected){discard(item);return;}
        const k=limit((at-start)/lifespan,0,1);
        const growth=ease(k/.56),fade=Math.pow(1-k,1.4);
        ctx!.clearRect(0,0,width,height);
        // Sakuga-style impact ring.
        ctx!.save();ctx!.globalAlpha=fade*(mode==="hover"?.66:.94);
        ctx!.strokeStyle=violet;ctx!.lineWidth=small?1.5:2.2;
        ctx!.beginPath();ctx!.ellipse(x,y,radius*(.16+growth*.83),radius*(.11+growth*.68),-.14,0,Math.PI*2);ctx!.stroke();ctx!.restore();
        // Wedges ("ticks") explode outwards, clipped to this control.
        for(const wedge of wedges){
          const inside=radius*(.06+.60*k),outside=radius*.27+wedge.length*growth;
          const sx=x+Math.cos(wedge.a)*inside,sy=y+Math.sin(wedge.a)*inside;
          ctx!.save();ctx!.globalAlpha=fade*(mode==="hover"?.72:.95);ctx!.fillStyle=pink;
          ctx!.beginPath();
          ctx!.moveTo(sx-Math.sin(wedge.a)*wedge.weight,sy+Math.cos(wedge.a)*wedge.weight);
          ctx!.lineTo(x+Math.cos(wedge.a)*outside,y+Math.sin(wedge.a)*outside);
          ctx!.lineTo(sx+Math.sin(wedge.a)*wedge.weight,sy-Math.cos(wedge.a)*wedge.weight);
          ctx!.closePath();ctx!.fill();ctx!.restore();
        }
        // Manga speed lines.
        for(let i=0;i<(small?2:4);i++){
          const yy=y+(i-(small?.5:1.5))*(small?6:11);
          const left=limit(x-radius*.91-(i%2)*8,0,width);
          ctx!.save();ctx!.globalAlpha=fade*.73;ctx!.strokeStyle=violet;ctx!.lineWidth=i%2?1:1.7;
          ctx!.beginPath();ctx!.moveTo(left,yy);
          ctx!.lineTo(limit(left+radius*growth*(small?.7:1),0,width),yy-2*(i%2));
          ctx!.stroke();ctx!.restore();
        }
        // Four-point kira glint.
        const size=Math.sin(Math.PI*k)*(small?5:9);
        if(size>0.5){
          const gx=limit(x+radius*.73,0,width),gy=limit(y-radius*.58,0,height);
          ctx!.save();ctx!.globalAlpha=fade*.9;ctx!.fillStyle=pink;ctx!.beginPath();
          ctx!.moveTo(gx,gy-size);ctx!.quadraticCurveTo(gx+size*.1,gy-size*.1,gx+size*.8,gy);
          ctx!.quadraticCurveTo(gx+size*.1,gy+size*.1,gx,gy+size);
          ctx!.quadraticCurveTo(gx-size*.1,gy+size*.1,gx-size*.8,gy);
          ctx!.quadraticCurveTo(gx-size*.1,gy-size*.1,gx,gy-size);
          ctx!.fill();ctx!.restore();
        }
        const state=animating.get(item);
        if(k<1&&state)state.frame=requestAnimationFrame(paint);
        else discard(item);
      }
      animating.set(item,{canvas,frame:requestAnimationFrame(paint)});
    }
    function onTyping(event:Event){
      const field=event.target;
      if(!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement))return;
      if(!field.closest(".auth-page .field-wrap"))return;
      if(field instanceof HTMLInputElement && ["checkbox","radio","file","hidden"].includes(field.type))return;
      if(!active || preference.matches)return;
      const fx=(window as Window & {SakugaFX?:NativeSakugaFX}).SakugaFX;
      if(!fx)return; // Native fields remain fully functional before Sakuga loads.
      const time=performance.now();
      if(time-(lastTyped.get(field)??-10000)<55)return;
      lastTyped.set(field,time);
      // Fixed source point, including password fields: animation placement
      // never reveals password characters, length, or caret position.
      const p=fx.at(field,.15,.55);
      const x=p.x,y=p.y+7;
      fx.puff(x,y,{n:2,size:5,vx:0,vy:-22,life:.40,spread:.65});
      if(Math.random()<.28)fx.shards(x+8,y-3,{n:1,speed:72,size:2,life:.42});
      fx.kira(x+14,y-11,{r:3.5,life:.35,col:"#e8a2ce"});
    }
    function onDown(event:PointerEvent){
      if(event.button!==0)return;
      const item=interactive(event.target);
      if(!item)return;
      const box=item.getBoundingClientRect();
      ink(item,{x:event.clientX-box.left,y:event.clientY-box.top},"press");
    }
    function onHover(event:PointerEvent){
      if(event.pointerType!=="mouse"&&event.pointerType!=="pen")return;
      const item=interactive(event.target);
      if(!item||(event.relatedTarget instanceof Node&&item.contains(event.relatedTarget)))return;
      ink(item,null,"hover");
    }
    function onKey(event:KeyboardEvent){
      if(event.repeat||(event.key!=="Enter"&&event.key!==" "))return;
      const item=interactive(event.target);
      if(item)ink(item,null,"press");
    }
    function onFocus(event:FocusEvent){
      if(!(event.target instanceof HTMLElement))return;
      const target=event.target;
      if(target.closest(NATIVE))return;
      if(target.matches("input:not([type='file']):not([type='checkbox']),textarea")){
        const shell=target.closest<HTMLElement>(".field-wrap");
        if(shell)ink(shell,{x:22,y:shell.clientHeight/2},"focus");
      }else if(target.matches(":focus-visible")){
        const item=interactive(target);
        if(item)ink(item,null,"focus");
      }
    }
    document.addEventListener("pointerdown",onDown,{passive:true});
    document.addEventListener("pointerover",onHover,{passive:true});
    document.addEventListener("keydown",onKey);
    document.addEventListener("input",onTyping);
    document.addEventListener("focusin",onFocus);
    return ()=>{
      active=false;
      document.removeEventListener("pointerdown",onDown);
      document.removeEventListener("pointerover",onHover);
      document.removeEventListener("keydown",onKey);
      document.removeEventListener("input",onTyping);
      document.removeEventListener("focusin",onFocus);
      for(const item of animating.keys())discard(item);
    };
  },[]);
  return null;
}
