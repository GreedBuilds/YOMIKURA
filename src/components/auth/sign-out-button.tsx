"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function signOut() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
      window.location.assign("/login");
    } catch {
      setError("Unable to sign out. Please try again.");
      setBusy(false);
    }
  }
  return <div className="ym-session-signout">
    <button type="button" onClick={signOut} disabled={busy}
      aria-label="Sign out of Yomikura" className="ym-signout-action">
      <LogOut size={17} aria-hidden="true"/><span>{busy ? "Signing out..." : "Sign out"}</span>
    </button>
    {error && <p role="alert" className="ym-signout-error">{error}</p>}
  </div>;
}
