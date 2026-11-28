import { NextResponse } from "next/server";
import { requireViewer,badRequest } from "@/lib/auth/server-guard";
export const dynamic="force-dynamic";
export async function GET(){
 const r=await requireViewer(["admin"]);
 if(r.error)return r.error;
 const db=r.viewer.supabase;
 const requests=await Promise.all([
   db.from("profiles").select("id",{count:"exact",head:true}).eq("role","reader"),
   db.from("profiles").select("id",{count:"exact",head:true}).eq("role","author"),
   db.from("series").select("id",{count:"exact",head:true}).eq("status","published"),
   db.from("chapters").select("id",{count:"exact",head:true}).eq("status","published"),
   db.from("author_applications").select("id",{count:"exact",head:true}).eq("status","pending"),
   db.from("reports").select("id",{count:"exact",head:true}).eq("status","pending"),
   db.from("scheduled_publications").select("id",{count:"exact",head:true}).eq("status","scheduled"),
 ]);
 if(requests.some(x=>x.error))return badRequest("Admin metrics unavailable",503);
 const fields=["readers","authors","publishedSeries","publishedChapters",
    "pendingAuthorApplications","pendingReports","scheduledReleases"];
 return NextResponse.json({
  metrics:Object.fromEntries(fields.map((name,index)=>[name,requests[index].count??0])),
  checkedAt:new Date().toISOString()
 },{headers:{"Cache-Control":"private, no-store"}});
}
