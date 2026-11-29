"use client";
import {useEffect,useState} from "react";
import type {CatalogResult} from "./live-types";
// Only anonymous/public published catalog responses, never private workspace data.
type Entry={data:CatalogResult<unknown>;at:number};
const cache=new Map<string,Entry>();
const TTL=10000;
function fresh(url:string){const entry=cache.get(url);return entry&&Date.now()-entry.at<TTL?entry.data:undefined;}
export function useCatalog<T>(url:string){
 const [state,setState]=useState<{key:string;data:CatalogResult<T>|null;error:boolean}>({key:"",data:null,error:false});
 const [retry,setRetry]=useState(0);
 useEffect(()=>{
  const existing=fresh(url);
  if(existing){setState({key:url,data:existing as CatalogResult<T>,error:false});return;}
  const controller=new AbortController();const timer=window.setTimeout(()=>controller.abort(),12000);
  let active=true;
  fetch(url,{cache:"no-store",signal:controller.signal}).then(async r=>{if(!r.ok)throw Error("Unavailable");const data=await r.json() as CatalogResult<T>;if(!Array.isArray(data.items)||typeof data.total!=="number")throw Error("Invalid catalog response");if(active){cache.set(url,{data,at:Date.now()});while(cache.size>24){const key=cache.keys().next().value;if(!key)break;cache.delete(key);}setState({key:url,data,error:false});}}).catch(()=>{if(active)setState({key:url,data:null,error:true});}).finally(()=>window.clearTimeout(timer));
  return ()=>{active=false;controller.abort();window.clearTimeout(timer);};
 },[url,retry]);
 return {data:state.key===url?state.data:null,error:state.key===url&&state.error,retry:()=>{cache.delete(url);setState({key:"",data:null,error:false});setRetry(n=>n+1);}};
}
