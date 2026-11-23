"use client";

import { createElement, useEffect, useRef } from "react";

/** Bridges Sakuga's native form-associated checkbox into React state.
 * The input fallback remains usable while the custom element script loads.
 */
export function SakugaCheckbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;
    const element = ref.current as (HTMLElement & { checked?: boolean }) | null;
    if (!element) return;
    const sync = () => { if (active && ref.current) (ref.current as HTMLElement & { checked?: boolean }).checked = checked; };
    if (window.customElements.get("sakuga-checkbox")) sync();
    else void window.customElements.whenDefined("sakuga-checkbox").then(sync);
    return () => { active = false; };
  }, [checked]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const listener = () => onChange(Boolean((element as HTMLElement & { checked?: boolean }).checked));
    element.addEventListener("change", listener);
    return () => element.removeEventListener("change", listener);
  }, [onChange]);

  return (
    <span className="sakuga-checkbox-wrap">
      {createElement("sakuga-checkbox", { ref, className: "sakuga-checkbox" }, label)}
      <label className="sakuga-checkbox-fallback">
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
        <span>{label}</span>
      </label>
    </span>
  );
}
