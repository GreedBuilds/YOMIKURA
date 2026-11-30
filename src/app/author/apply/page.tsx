import type { Metadata } from "next";
import { AuthScreen } from "@/components/auth/auth-screen";
import { readAccount } from "@/lib/auth/read-account";
import { createClient } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Author Application" };
export default async function Page() {
  const account = await readAccount();
  if (account.kind === "unavailable") return <AuthScreen mode="author" initialAuthorState="unavailable" />;
  if (account.kind !== "authenticated") return <AuthScreen mode="author" />;
  if (account.account.role === "author") return <AuthScreen mode="author" authorAuthenticated initialAuthorState="approved" />;
  if (account.account.role !== "reader") return <AuthScreen mode="author" authorAuthenticated />;
  try {
    const supabase = await createClient();
    const {data,error} = await supabase.from("author_applications").select("id").eq("user_id",account.account.user.id).eq("status","pending").limit(1);
    return <AuthScreen mode="author" authorAuthenticated initialAuthorState={error ? "unavailable" : data?.length ? "pending" : "idle"} />;
  } catch {
    return <AuthScreen mode="author" authorAuthenticated initialAuthorState="unavailable" />;
  }
}
