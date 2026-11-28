/*
 * Privileged one-time provisioning only: NO public API endpoint.
 * Environment variables (never commit actual values):
 * SUPABASE_URL, SUPABASE_SECRET_KEY, YOMIKURA_ADMIN_EMAIL, YOMIKURA_ADMIN_PASSWORD
 * Run by an authorized database operator from a secure environment.
 */
import { createClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_SECRET_KEY, YOMIKURA_ADMIN_EMAIL, YOMIKURA_ADMIN_PASSWORD } = process.env;
if (![SUPABASE_URL, SUPABASE_SECRET_KEY, YOMIKURA_ADMIN_EMAIL, YOMIKURA_ADMIN_PASSWORD].every(Boolean)) {
  console.error("Missing one or more required provisioning environment variables.");
  process.exit(1);
}
if ((YOMIKURA_ADMIN_PASSWORD ?? "").length < 14) {
  console.error("Use an administrator password of at least 14 characters.");
  process.exit(1);
}
const supabase = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
});
const email = YOMIKURA_ADMIN_EMAIL.trim().toLowerCase();
const { data, error } = await supabase.auth.admin.createUser({
  email, password: YOMIKURA_ADMIN_PASSWORD, email_confirm: true,
});
if (error || !data.user) {
  console.error("Unable to provision Admin Auth user:", error?.message ?? "Unknown error");
  process.exit(1);
}
const { error: profileError } = await supabase.from("profiles")
  .update({ role: "admin", status: "active" }).eq("id", data.user.id);
if (profileError) {
  console.error("Auth user created but Admin role assignment failed. DO NOT use this account until reconciled.");
  process.exit(1);
}
const { data: verified, error: verifyError } = await supabase.from("profiles")
  .select("role,status").eq("id", data.user.id).single();
if (verifyError || verified?.role !== "admin" || verified.status !== "active") {
  console.error("Provisioning verification failed. Inspect account permissions in the database.");
  process.exit(1);
}
console.log("Database-provisioned Admin account verified.");
