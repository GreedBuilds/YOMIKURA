import {NextResponse} from "next/server";
import {requireViewer,badRequest} from "@/lib/auth/server-guard";
export const dynamic="force-dynamic";
export async function GET(){
 const r=await requireViewer(["admin"]);if(r.error)return r.error;const s=r.viewer.supabase;
 const [snapshot,applications,stories,chapters,users,ratings,comments,reports,schedules,audit,features]=await Promise.all([
 s.rpc("admin_dashboard_snapshot"),
 s.from("author_applications").select("id,user_id,pen_name,bio,statement,portfolio_url,status,created_at").order("created_at",{ascending:false}).limit(100),
 s.from("series").select("id,slug,title,synopsis,format,status,author_id,external_creator,import_source_url,import_rights,genres,updated_at").order("updated_at",{ascending:false}).limit(100),
 s.from("chapters").select("id,series_id,title,chapter_number,body,status,submission_note,published_at,series(title,format,status)").order("updated_at",{ascending:false}).limit(200),
 s.from("profiles").select("id,display_name,role,status,created_at").order("created_at",{ascending:false}).limit(100),
 s.from("ratings").select("id,user_id,series_id,stars,body,visibility,created_at,series(title)").order("created_at",{ascending:false}).limit(100),
 s.from("comments").select("id,user_id,chapter_id,body,visibility,created_at").order("created_at",{ascending:false}).limit(100),
 s.from("reports").select("id,reason,status,reporter_id,created_at").order("created_at",{ascending:false}).limit(100),
 s.from("scheduled_publications").select("id,chapter_id,publish_at,status,attempts,error_message").order("publish_at").limit(100),
 s.from("audit_events").select("id,event_type,actor_id,target_user_id,created_at").order("created_at",{ascending:false}).limit(100),
 s.from("homepage_features").select("id,series_id,display_order,active,series(title)").order("display_order").limit(100)
 ]);
 const result={snapshot,applications,stories,chapters,users,ratings,comments,reports,schedules,audit,features};
 const failed=Object.entries(result).filter(([,v])=>v.error).map(([k])=>k);
 if(snapshot.error)return badRequest("Admin dashboard unavailable",503);
 return NextResponse.json({snapshot:snapshot.data,applications:applications.data??null,stories:stories.data??null,chapters:chapters.data??null,users:users.data??null,ratings:ratings.data??null,comments:comments.data??null,reports:reports.data??null,schedules:schedules.data??null,audit:audit.data??null,features:features.data??null,failed},{headers:{"Cache-Control":"private, no-store"}});
}
