"use client";
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from "react";

type Mode={full:boolean;open:()=>Promise<void>;close:()=>Promise<void>};
const Context=createContext<Mode|null>(null);

export function ReaderFullscreenProvider({children}:{children:ReactNode}){
 const [full,setFull]=useState(false);
 const ownsNative=useRef(false),active=useRef(false),mounted=useRef(true);
 useEffect(()=>{
  mounted.current=true;
  const sync=()=>{
   if(ownsNative.current&&document.fullscreenElement!==document.documentElement){
    ownsNative.current=false;active.current=false;setFull(false);
   }
  };
  document.addEventListener("fullscreenchange",sync);
  return()=>{
   mounted.current=false;active.current=false;
   document.removeEventListener("fullscreenchange",sync);
   if(ownsNative.current&&document.fullscreenElement===document.documentElement)void document.exitFullscreen().catch(()=>{});
   ownsNative.current=false;
  };
 },[]);
 useEffect(()=>{
  if(!full)return;
  const overflow=document.body.style.overflow;
  document.body.style.overflow="hidden";
  return()=>{document.body.style.overflow=overflow};
 },[full]);
 async function open(){
  if(active.current)return;
  active.current=true;setFull(true);
  const root=document.documentElement;
  if(!document.fullscreenElement&&root.requestFullscreen){
   try{
    await root.requestFullscreen();
    if(!mounted.current||!active.current){if(document.fullscreenElement===root)await document.exitFullscreen();return}
    ownsNative.current=document.fullscreenElement===root;
   }catch{/* Keep the immersive CSS mode if native fullscreen is unavailable. */}
  }
 }
 async function close(){
  if(ownsNative.current&&document.fullscreenElement===document.documentElement)await document.exitFullscreen();
  ownsNative.current=false;active.current=false;setFull(false);
 }
 return <Context.Provider value={{full,open,close}}>{children}</Context.Provider>;
}
export function useReaderFullscreen(){
 const mode=useContext(Context);
 if(!mode)throw Error("Reader fullscreen provider missing");
 return mode;
}
