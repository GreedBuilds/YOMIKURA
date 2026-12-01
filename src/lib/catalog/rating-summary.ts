import "server-only";
import type {createClient} from "@/lib/supabase/server";
import type {RatingSummary} from "./live-types";

export async function readRatingSummaries(supabase:Awaited<ReturnType<typeof createClient>>,ids:string[]):Promise<Map<string,RatingSummary>|null>{
 const summaries=new Map<string,RatingSummary>();
 if(!ids.length)return summaries;
 const totals=new Map<string,{sum:number;count:number}>(ids.map(id=>[id,{sum:0,count:0}]));
 let cursor:string|null=null;
 // Read only public scores, never review bodies or user identities. Keyset paging
 // avoids PostgREST truncation; return unavailable rather than a partial average.
 for(let page=0;page<20;page++){
  let query=supabase.from("ratings").select("id,series_id,stars").in("series_id",ids).eq("visibility","published").order("id").limit(500);
  if(cursor)query=query.gt("id",cursor);
  const {data,error}=await query;
  if(error||!data)return null;
  if(data.length===0){
   for(const [id,value] of totals)summaries.set(id,{count:value.count,average:value.count?value.sum/value.count:null});
   return summaries;
  }
  for(const row of data){const t=totals.get(row.series_id);if(t){t.sum+=row.stars;t.count++}}
  cursor=data[data.length-1].id;
 }
 return null;
}
