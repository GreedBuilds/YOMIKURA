import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL)
    return NextResponse.json({ error: "Catalog unavailable" }, { status: 503 });
  const { slug } = await context.params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 190)
    return NextResponse.json({ error: "Invalid series" }, { status: 400 });
  const supabase = await createClient();
  const { data: series, error } = await supabase.from("series").select(
    "id,slug,title,synopsis,format,genres,cover_url,external_creator,import_source_url,import_rights,language,published_at,author_id"
  ).eq("slug",slug).eq("status","published").maybeSingle();
  if (error) return NextResponse.json({ error: "Catalog unavailable" }, { status: 503 });
  if (!series) return NextResponse.json({ error: "Series not found" }, { status: 404 });
  const { data: chapters, error: chaptersError } = await supabase.from("chapters")
    .select("id,chapter_number,title,published_at").eq("series_id",series.id)
    .eq("status","published").order("chapter_number",{ascending:true});
  if (chaptersError) return NextResponse.json({ error: "Chapters unavailable" }, { status: 503 });
  return NextResponse.json({ series, chapters: chapters ?? [] },
    { headers: { "Cache-Control": "public, max-age=15, s-maxage=30" } });
}
