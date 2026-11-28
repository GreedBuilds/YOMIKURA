"use client";

import { useEffect, useState } from "react";
import {
  BookOpenText, Clock3, Compass, Home, LayoutDashboard, LibraryBig,
  Layers3, MoreHorizontal, PenLine, MessageSquareText, BarChart3,
} from "lucide-react";

/**
 * Mobile navigation only. Desktop uses the approved permanent sidebar.
 * Opening a drawer locks background scroll and Escape closes it.
 */
export function useMobileWorkspaceMenu() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 800) setMobileMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onEscape);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onEscape);
      window.removeEventListener("resize", onResize);
    };
  }, [mobileMenuOpen]);
  return { mobileMenuOpen, setMobileMenuOpen, closeMobileMenu: () => setMobileMenuOpen(false) };
}

const mobileItems = {
  reader: [
    { id: "home", label: "Home", Icon: Home },
    { id: "library", label: "Library", Icon: LibraryBig },
    { id: "reading", label: "Read", Icon: BookOpenText },
    { id: "history", label: "History", Icon: Clock3 },
  ],
  creator: [
    { id: "overview", label: "Home", Icon: Home },
    { id: "stories", label: "Stories", Icon: LibraryBig },
    { id: "feedback", label: "Feedback", Icon: MessageSquareText },
    { id: "insights", label: "Insights", Icon: BarChart3 },
  ],
  admin: [
    { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
    { id: "series", label: "Titles", Icon: Layers3 },
    { id: "chapters", label: "Chapters", Icon: BookOpenText },
  ],
} as const;

export function RoleMobileBottomNav({
  role, active, onSelect, onMore
}: {
  role: "reader" | "creator" | "admin";
  active: string;
  onSelect: (id: string) => void;
  onMore: () => void;
}) {
  return <nav className={"ym-mobile-role-tabs ym-mobile-role-tabs--" + role} aria-label={role + " mobile sections"}>
    {mobileItems[role].map(({ id, label, Icon }) => (
      <button key={id} type="button" onClick={() => onSelect(id)}
        className={active === id ? "is-active" : ""}
        aria-current={active === id ? "page" : undefined}>
        <Icon size={19} aria-hidden="true"/><span>{label}</span>
      </button>
    ))}
    {role === "admin" ? (
      <button type="button" onClick={onMore} aria-label="All Admin sections" className={active !== "dashboard" && active !== "series" && active !== "chapters" ? "is-active" : ""}>
        <MoreHorizontal size={20} aria-hidden="true"/><span>More</span>
      </button>
    ) : (
      <button type="button" onClick={onMore} aria-label={"All " + role + " sections"} className="ym-mobile-more">
        {role === "reader" ? <Compass size={19} aria-hidden="true"/> : <PenLine size={19} aria-hidden="true"/>}
        <span>More</span>
      </button>
    )}
  </nav>;
}
