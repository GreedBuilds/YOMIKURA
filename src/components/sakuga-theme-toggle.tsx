"use client";

import { createElement, useEffect, useRef } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-provider";

type NativeSakugaToggle = HTMLElement & { checked: boolean; flip: () => void };

/**
 * Uses the ORIGINAL 43-frame Sakuga VFX toggle, MIT licensed and vendored
 * from finktheartist/sakuga-vfx. React only bridges the change event with
 * Yomikura's existing theme state. The original frames stay untouched.
 *
 * The browser renders a native, keyboard-accessible fallback until the
 * custom element is defined. No second theme state is introduced.
 */
export function SakugaThemeToggle({ placement }: { placement: "catalog" | "auth" }) {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";
  const hostRef = useRef<NativeSakugaToggle | null>(null);
  const setThemeRef = useRef(setTheme);

  useEffect(() => { setThemeRef.current = setTheme; }, [setTheme]);

  useEffect(() => {
    let active = true;
    let detach: (() => void) | undefined;

    const attach = () => {
      const host = hostRef.current;
      if (!active || !host) return;
      const handleChange = () => setThemeRef.current(host.checked ? "dark" : "light");
      host.addEventListener("change", handleChange);
      detach = () => host.removeEventListener("change", handleChange);
    };

    if (window.customElements.get("sakuga-toggle")) attach();
    else void window.customElements.whenDefined("sakuga-toggle").then(attach);

    return () => { active = false; detach?.(); };
  }, []);

  // External theme changes (e.g. another tab, or auth-page navigation) update
  // the official switch without triggering a new painted flip sequence.
  useEffect(() => {
    let active = true;
    const sync = () => {
      const host = hostRef.current;
      if (active && host && host.checked !== isDark) host.checked = isDark;
    };
    if (window.customElements.get("sakuga-toggle")) sync();
    else void window.customElements.whenDefined("sakuga-toggle").then(sync);
    return () => { active = false; };
  }, [isDark]);

  return (
    <div
      className={`${placement === "catalog" ? "ym-theme" : "theme-button"} ym-sakuga-theme-control`}
      title={isDark ? "Switch to Washi Light" : "Switch to Sumi Dark"}
    >
      <div className="ym-theme-caption" aria-hidden="true">
        {isDark ? <Moon size={16} /> : <Sun size={16} />}
        <span>{isDark ? "Sumi Dark" : "Washi Light"}</span>
      </div>
      <div className="ym-sakuga-toggle-stage">
        {createElement("sakuga-toggle", {
          ref: hostRef,
          className: "ym-sakuga-toggle-native",
          label: "Dark mode",
        })}
        <button
          type="button"
          role="switch"
          className="ym-sakuga-toggle-fallback"
          aria-label="Dark mode"
          aria-checked={isDark}
          onClick={() => setTheme(isDark ? "light" : "dark")}
        />
      </div>
    </div>
  );
}
