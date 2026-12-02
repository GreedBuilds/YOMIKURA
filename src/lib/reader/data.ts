import "server-only";
import {createClient} from "@/lib/supabase/server";
import type {Series} from "@/lib/catalog/live-types";
export type SavedTitle={series_id:string;added_at:string;series:Series};
export type ReadingEntry={chapter_id:string;page_number:number;progress_percent:number;started_at:string;updated_at:string;chapter:{id:string;title:string;chapter_number:number;series:Series}};
export type ReaderData={library:SavedTitle[];history:ReadingEntry[];savedCount:number;historyCount:number;inProgressCount:number};
export async function readReaderData(userId:string):Promise<ReaderData>{
 const s=await createClient();
 const [library,history,savedCount,historyCount,inProgressCount]=await Promise.all([
 s.from("user_library").select("series_id,added_at,series!inner(id,slug,title,synopsis,format,genres,cover_url,published_at,status)").eq("user_id",userId).eq("series.status","published").order("added_at",{ascending:false}).limit(100),
 s.from("reading_progress").select("chapter_id,page_number,progress_percent,started_at,updated_at,chapter:chapters!inner(id,title,chapter_number,status,series!inner(id,slug,title,synopsis,format,genres,cover_url,published_at,status))").eq("user_id",userId).eq("chapter.status","published").eq("chapter.series.status","published").order("updated_at",{ascending:false}).limit(100),
 s.from("user_library").select("series!inner(id)",{count:"exact",head:true}).eq("user_id",userId).eq("series.status","published"),
 s.from("reading_progress").select("chapter:chapters!inner(id,series!inner(id))",{count:"exact",head:true}).eq("user_id",userId).eq("chapter.status","published").eq("chapter.series.status","published"),
 s.from("reading_progress").select("chapter:chapters!inner(id,series!inner(id))",{count:"exact",head:true}).eq("user_id",userId).eq("chapter.status","published").eq("chapter.series.status","published").lt("progress_percent",100)
 ]);
 if([library,history,savedCount,historyCount,inProgressCount].some(r=>r.error))throw Error("Reader workspace data unavailable");
 return {library:(library.data??[]) as unknown as SavedTitle[],history:(history.data??[]) as unknown as ReadingEntry[],savedCount:savedCount.count??0,historyCount:historyCount.count??0,inProgressCount:inProgressCount.count??0};
}
