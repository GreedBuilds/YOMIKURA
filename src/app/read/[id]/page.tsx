import Link from "next/link";
import {notFound,redirect} from "next/navigation";
import {readAccount} from "@/lib/auth/read-account";
import {createClient} from "@/lib/supabase/server";
import {ChapterReader} from "./chapter-reader";
import "../../preview/role-preview.css";
import "../../preview/mobile-role.css";
export default async function ReadPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;if(!/^[0-9a-f-]{36}$/i.test(id))notFound();
 const a=await readAccount();
 if(a.kind==="guest")redirect("/login?next=/preview/reader");
 if(a.kind==="denied")redirect("/account-unavailable");
 if(a.kind!=="authenticated")return <main style={{padding:32}}><h1>Reading unavailable</h1><Link href="/explore">Back to collection</Link></main>;
 if(a.account.role==="admin")redirect("/preview/admin");
 if(a.account.role==="reader"&&!a.account.onboardingChoice)redirect("/onboarding");
 const s=await createClient();
 const {data:chapter,error}=await s.from("chapters").select("id,title,chapter_number,body,series_id,series!inner(id,title,slug,format,status,import_revision,cover_url,external_creator,genres)").eq("id",id).eq("status","published").eq("series.status","published").maybeSingle();
 if(error)return <main style={{padding:32}}><h1>Unable to load chapter</h1><Link href={"/read/"+id}>Try again</Link></main>;
 if(!chapter)notFound();
 const series=chapter.series as unknown as {id:string;title:string;slug:string;format:string;import_revision?:string|null;cover_url?:string|null;external_creator?:string|null;genres?:string[]|null};
 const {data:chapters,error:listError}=await s.from("chapters").select("id,title,chapter_number").eq("series_id",series.id).eq("status","published").order("chapter_number").limit(200);
 return <ChapterReader id={id} title={chapter.title} number={chapter.chapter_number} story={series} body={chapter.body??""} chapters={chapters??[]} listFailed={!!listError}/>;
}
