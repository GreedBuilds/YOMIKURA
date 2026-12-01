import Link from "next/link";
import {notFound} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {readAccount} from "@/lib/auth/read-account";
import {SeriesDetail} from "./series-detail";
import {readRatingSummaries} from "@/lib/catalog/rating-summary";
export default async function Page({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||slug.length>190)notFound();
 const supabase=await createClient();
 const {data:series,error}=await supabase.from("series").select("id,slug,title,synopsis,format,genres,cover_url,external_creator,import_source_url,import_rights,published_at").eq("slug",slug).eq("status","published").maybeSingle();
 if(error)return <main style={{padding:32}}><h1>Story unavailable</h1><Link href="/explore">Return to collection</Link></main>;
 if(!series)notFound();
 const account=await readAccount();
 const [chapters,saved,summaries,ownRating,reviews]=await Promise.all([supabase.from("chapters").select("id,title,chapter_number,published_at").eq("series_id",series.id).eq("status","published").order("chapter_number").limit(200),account.kind==="authenticated"&&account.account.role!=="admin"?supabase.from("user_library").select("series_id").eq("user_id",account.account.user.id).eq("series_id",series.id).maybeSingle():Promise.resolve({data:null,error:null}),readRatingSummaries(supabase,[series.id]),account.kind==="authenticated"&&account.account.role!=="admin"?supabase.from("ratings").select("stars,body").eq("series_id",series.id).eq("user_id",account.account.user.id).eq("visibility","published").maybeSingle():Promise.resolve({data:null,error:null}),supabase.from("ratings").select("id,stars,body,created_at,updated_at").eq("series_id",series.id).eq("visibility","published").order("updated_at",{ascending:false}).limit(50)]);
 return <SeriesDetail series={{...series,rating:summaries?.get(series.id)??null}} initialRating={ownRating.data?.stars??null} initialReview={ownRating.data?.body??""} reviews={reviews.data??[]} reviewsUnavailable={!!reviews.error} ratingUnavailable={!!ownRating.error} chapters={chapters.data??[]} failed={!!chapters.error} canSave={account.kind==="authenticated"&&account.account.role!=="admin"} initialSaved={!!saved.data} saveUnavailable={!!saved.error}/>;
}
