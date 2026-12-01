import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {readRatingSummaries} from "@/lib/catalog/rating-summary";

export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
    return NextResponse.json({ error: "Catalog unavailable" }, { status: 503 });

  const offset = Math.max(0, Math.min(10000, Number.parseInt(request.nextUrl.searchParams.get("offset") || "0", 10) || 0));
  const limit = Math.max(1, Math.min(30, Number.parseInt(request.nextUrl.searchParams.get("limit") || "12", 10) || 12));
  const format = request.nextUrl.searchParams.get("format");
  const query = request.nextUrl.searchParams.get("q")?.trim().slice(0,120) || "";
  const genre = request.nextUrl.searchParams.get("genre")?.trim().slice(0,60);
  const supabase = await createClient();
  let builder = supabase.from("series")
    .select("id,slug,title,synopsis,format,genres,cover_url,external_creator,import_source_url,import_rights,published_at", { count: "exact" })
    .eq("status","published")
    .order("published_at", { ascending: false }).order("id", { ascending: true }).range(offset, offset + limit - 1);
  if (format === "manga" || format === "light_novel") builder = builder.eq("format",format);
  if (genre) builder = builder.contains("genres",[genre]);
  if (query) builder = builder.ilike("title","%" + query.replace(/[%_,]/g, " ") + "%");
  const { data, count, error } = await builder;
  if (error) return NextResponse.json({ error: "Catalog query failed" }, { status: 503 });
  const summaries=await readRatingSummaries(supabase,(data??[]).map(row=>row.id));
  const items=(data??[]).map(row=>({...row,rating:summaries?.get(row.id)??null}));
  return NextResponse.json({ items, total: count ?? 0, offset, limit },
    { headers: { "Cache-Control": "private, no-store" } });
}
