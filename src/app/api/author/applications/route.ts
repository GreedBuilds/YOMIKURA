import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  // Reject cross-origin form submissions even if the user has an authenticated cookie.
  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ error: "Application service unavailable" }, { status: 503 });
  }
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const penName = typeof body.penName === "string" ? body.penName.trim() : "";
  const bio = typeof body.bio === "string" ? body.bio.trim() : "";
  const statement = typeof body.statement === "string" ? body.statement.trim() : "";
  const portfolioUrl = typeof body.portfolioUrl === "string" ? body.portfolioUrl.trim() : "";
  const rightsConfirmed = body.rightsConfirmed === true;
  if (!rightsConfirmed || !penName || penName.length > 80 ||
    bio.length < 40 || bio.length > 1500 || statement.length < 50 || statement.length > 2500) {
    return NextResponse.json({ error: "Please complete the application fields and rights confirmation." }, { status: 422 });
  }
  if (portfolioUrl && (!/^https:\/\//.test(portfolioUrl) || portfolioUrl.length > 500)) {
    return NextResponse.json({ error: "Portfolio URL must use HTTPS." }, { status: 422 });
  }
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const { data: profile } = await supabase.from("profiles").select("role,status").eq("id",user.id).single();
  if (!profile || profile.status !== "active" || profile.role !== "reader") {
    return NextResponse.json({ error: "Only active Reader accounts can apply." }, { status: 403 });
  }
  const { data: pending, error: pendingError } = await supabase.from("author_applications").select("id")
    .eq("user_id",user.id).eq("status","pending").limit(1);
  if (pendingError) return NextResponse.json({ error: "Unable to verify application status. Please try again." }, { status: 503 });
  if (pending?.length) return NextResponse.json({ error: "You already have a pending application.", code: "application_pending" }, { status: 409 });
  const { error: insertError } = await supabase.from("author_applications").insert({
    user_id:user.id,pen_name:penName,bio,statement,portfolio_url:portfolioUrl || null
  });
  if (insertError) {
    return NextResponse.json({ error: "Unable to submit application. Please try again." }, { status: 503 });
  }
  return NextResponse.json({ submitted:true }, { status: 201 });
}
