import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Never import this module from a Client Component or expose its key in NEXT_PUBLIC_* variables. */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) throw new Error("Privileged backend is not configured");
  return createClient(url, secret, {
    auth: { autoRefreshToken:false, persistSession:false, detectSessionInUrl:false },
  });
}
