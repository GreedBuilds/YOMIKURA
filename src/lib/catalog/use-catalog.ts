"use client";
import {useEffect,useState} from "react";
import type {CatalogResult} from "./live-types";
export function useCatalog<T>(url:string){
 const [state,setState]=useState<{key:string;data:CatalogResult<T>|null;error:boolean}>({key:"",data:null,error:false});
 const [retry,setRetry]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();
  const timer=window.setTimeout(()=>controller.abort(),12000);
  let active=true;
  fetch(url,{cache:"no-store",signal:controller.signal}).then(async r=>{if(!r.ok)throw Error("Unavailable");const data=await r.json() as CatalogResult<T>;if(!Array.isArray(data.items))throw Error("Invalid catalog response");if(active)setState({key:url,data,error:false});}).catch(()=>{if(active)setState({key:url,data:null,error:true});}).finally(()=>window.clearTimeout(timer));
  return ()=>{active=false;controller.abort();window.clearTimeout(timer);};
 },[url,retry]);
 return {data:state.key===url?state.data:null,error:state.key===url&&state.error,retry:()=>{setState({key:"",data:null,error:false});setRetry(n=>n+1);}};
}
