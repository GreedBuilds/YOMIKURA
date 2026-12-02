import { NextResponse,type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
export const dynamic="force-dynamic";
export async function GET(request:NextRequest){
 const offset=Math.max(0,Math.min(10000,Number.parseInt(request.nextUrl.searchParams.get("offset")||"0",10)||0));
 const limit=Math.max(1,Math.min(30,Number.parseInt(request.nextUrl.searchParams.get("limit")||"12",10)||12));
 try{
  const supabase=await createClient();
  let q=supabase.from("chapters").select("id,title,chapter_number,published_at,series!inner(id,slug,title,synopsis,format,genres,cover_url,external_creator,import_source_url,import_rights,published_at,status)",{count:"exact"}).eq("status","published").eq("series.status","published").order("published_at",{ascending:false}).order("id").range(offset,offset+limit-1);
  const format=request.nextUrl.searchParams.get("format");const genre=request.nextUrl.searchParams.get("genre");const term=request.nextUrl.searchParams.get("q")?.trim().slice(0,120);
  if(format==="manga"||format==="light_novel")q=q.eq("series.format",format);
  if(genre)q=q.contains("series.genres",[genre.slice(0,60)]);
  if(term)q=q.ilike("series.title","%"+term.replace(/[%_,]/g," ")+"%");
  const {data,error,count}=await q;if(error)throw error;
  return NextResponse.json({items:data??[],total:count??0,offset,limit},{headers:{"Cache-Control":"private, no-store"}});
 }catch{return NextResponse.json({error:"Chapter updates unavailable"},{status:503});}
}
