"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";
import {homeForRole} from "@/lib/auth/roles";
import { ArrowLeft, Menu, X, UserRound } from "lucide-react";
import { useAccount } from "@/lib/auth/use-account";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { BrandMark } from "@/components/brand-mark";
import { ReaderSakugaVFX } from "@/components/preview/reader-sakuga-vfx";
import { SakugaThemeToggle } from "@/components/sakuga-theme-toggle";

export function RolePreviewHeader({ role, mobileMenuOpen = false, onMobileMenuToggle }: {
  role: "reader" | "creator" | "admin";
  mobileMenuOpen?: boolean;
  onMobileMenuToggle?: () => void;
}) {
  return (
    <><ReaderSakugaVFX role={role}/><header className="rp-topbar">
      <Link href="/" className="rp-logo" aria-label="Yomikura home">
        <span className="ym-brand-icon rp-logo-mark"><BrandMark size={51}/></span>
        <span className="rp-logo-copy"><strong>YOMIKURA <i lang="ja">読み蔵</i></strong><small>Manga & Light Novel Platform</small></span>
      </Link>
      <div className="rp-top-actions">
        <SakugaThemeToggle placement="catalog" />
        {onMobileMenuToggle && <button type="button" className="rp-mobile-menu-toggle"
          onClick={onMobileMenuToggle} aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileMenuOpen} aria-controls={role + "-mobile-navigation"}>
          {mobileMenuOpen ? <X size={23} aria-hidden="true"/> : <Menu size={23} aria-hidden="true"/>}
        </button>}
      </div>
    </header></>
  );
}

/** A visible exit to the public landing page, shared by every role sidebar. */
export function ReturnToYomikura() {
  const account = useAccount();
  const pathname=usePathname();
  const dashboard=account?homeForRole(account.role):null;
  return (
    <div className="rp-return-wrap">
      <Link href="/" className="rp-return-link" aria-label="Return to Yomikura" title="Return to Yomikura">
        <ArrowLeft size={18} aria-hidden="true"/>
        <span>Return to Yomikura</span>
      </Link>
      {account?.role==="author"&&dashboard&&pathname!==dashboard&&<Link href={dashboard} className="rp-return-link" title="Author Studio"><UserRound size={18} aria-hidden="true"/><span>Author Studio</span></Link>}
      {account?.role === "reader" && <Link href="/author/apply" className="rp-return-link">Apply as Author</Link>}
      <SignOutButton/>
    </div>
  );
}

type Role = "reader" | "admin" | "creator";
const footerTagline: Record<Role, string> = {
  reader: "Your next chapter awaits.",
  creator: "Every great story starts somewhere.",
  admin: "Behind every great reading experience.",
};

/** Shared dashboard footer. The public CatalogFooter intentionally stays separate. */
export function RolePreviewFooter({ role }: { role: Role }) {
  return (
    <footer className="rp-footer rp-minimal-footer" aria-label={`${role === "creator" ? "Creator" : role === "admin" ? "Admin" : "Reader"} footer`}>
      <small className="rp-minimal-footer-copy">© 2026 YOMIKURA 読み蔵</small>
      <small className="rp-minimal-footer-tagline">{footerTagline[role]}</small>
    </footer>
  );
}
