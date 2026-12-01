"use client";

import { createElement, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

// A hydration-safe browser signal lets React portal feedback to <body>
// without a synchronous setState-in-effect or server/client markup mismatch.
function subscribeToHydration() { return () => {}; }
function clientHydrationSnapshot() { return true; }
function serverHydrationSnapshot() { return false; }

type SakugaTextInput = HTMLElement & { value: string };
type SakugaTabsHost = HTMLElement & { selected: number; value: string };
type SakugaRatingHost = HTMLElement & { value: number };
type SakugaToastHost = HTMLElement & { show: (message: string) => void };

/**
 * Original Sakuga custom elements handle the animation.
 * These React bridges only synchronize application state and provide native
 * controls before the official scripts have been registered.
 */
export function SakugaSearch({
  value, onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const elementRef = useRef<SakugaTextInput | null>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  useEffect(() => {
    let active = true;
    let cleanup: (() => void) | undefined;
    const attach = () => {
      const host = elementRef.current;
      if (!host || !active) return;
      const inner = host.shadowRoot?.querySelector("input");
      if (!inner) return;
      const listener = () => onChangeRef.current(host.value);
      inner.addEventListener("input", listener);
      cleanup = () => inner.removeEventListener("input", listener);
    };
    if (window.customElements.get("sakuga-input")) attach();
    else void window.customElements.whenDefined("sakuga-input").then(attach);
    return () => { active = false; cleanup?.(); };
  }, []);

  useEffect(() => {
    let active = true;
    const sync = () => {
      const host = elementRef.current;
      if (active && host && host.value !== value) host.value = value;
    };
    if (window.customElements.get("sakuga-input")) sync();
    else void window.customElements.whenDefined("sakuga-input").then(sync);
    return () => { active = false; };
  }, [value]);

  return <>
    {createElement("sakuga-input", {
      ref: elementRef,
      className: "ym-sakuga-search",
      type: "search",
      label: "Search manga and light novel titles",
      placeholder: "Search story titles…",
      value,
    })}
    <input
      className="ym-search-fallback"
      type="search"
      aria-label="Search manga and light novel titles"
      placeholder="Search story titles…"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  </>;
}

const choices = [
  { value: "all", label: "All Titles" },
  { value: "manga", label: "Manga" },
  { value: "novel", label: "Light Novels" },
] as const;

export type FormatFilter = (typeof choices)[number]["value"];

export function SakugaFormatTabs({
  value, onChange,
}: {
  value: FormatFilter;
  onChange: (value: FormatFilter) => void;
}) {
  const tabsRef = useRef<SakugaTabsHost | null>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  useEffect(() => {
    let active = true;
    let cleanup: (() => void) | undefined;
    const attach = () => {
      const element = tabsRef.current;
      if (!active || !element) return;
      const handler = (event: Event) => {
        const selected = (event as CustomEvent<{ value: string }>).detail?.value;
        if (selected === "all" || selected === "manga" || selected === "novel")
          onChangeRef.current(selected);
      };
      element.addEventListener("change", handler);
      cleanup = () => element.removeEventListener("change", handler);
    };
    if (window.customElements.get("sakuga-tabs")) attach();
    else void window.customElements.whenDefined("sakuga-tabs").then(attach);
    return () => { active = false; cleanup?.(); };
  }, []);

  useEffect(() => {
    let active = true;
    const sync = () => {
      const index = choices.findIndex((item) => item.value === value);
      const element = tabsRef.current;
      if (active && element && index >= 0 && element.selected !== index)
        element.selected = index;
    };
    if (window.customElements.get("sakuga-tabs")) sync();
    else void window.customElements.whenDefined("sakuga-tabs").then(sync);
    return () => { active = false; };
  }, [value]);

  return <div className="ym-format-tools" aria-label="Filter titles by format">
    {createElement("sakuga-tabs", {
      ref: tabsRef,
      className: "ym-sakuga-tabs",
      label: "Filter titles by format",
      selected: String(choices.findIndex((item) => item.value === value)),
    }, ...choices.map((choice) => createElement("option", {
      key: choice.value,
      value: choice.value,
    }, choice.label)))}
    <div className="ym-format-fallback" role="group" aria-label="Filter titles by format">
      {choices.map((choice) => <button
        key={choice.value}
        type="button"
        aria-pressed={value === choice.value}
        className={value === choice.value ? "is-active" : ""}
        onClick={() => onChange(choice.value)}
      >{choice.label}</button>)}
    </div>
  </div>;
}

export function SakugaRatingDemo() {
  const [rating, setRating] = useState(0);
  const [fallbackNotice, setFallbackNotice] = useState("");
  const feedbackMounted = useSyncExternalStore(subscribeToHydration, clientHydrationSnapshot, serverHydrationSnapshot);
  const ratingRef = useRef<SakugaRatingHost | null>(null);
  const toastRef = useRef<SakugaToastHost | null>(null);

  useEffect(() => {
    let active = true;
    let cleanup: (() => void) | undefined;
    const attach = () => {
      const element = ratingRef.current;
      if (!element || !active) return;
      const handler = () => {
        const next = Number(element.value) || 0;
        setRating(next);
        // Original Sakuga toast is a 236px one-line component.
        // Keep the animated message concise; permanent disclaimer stays nearby.
        const message = next > 0
          ? `Demo: ${next}/5 stars`
          : "Demo rating cleared";
        if (window.customElements.get("sakuga-toast") && toastRef.current) {
          setFallbackNotice("");
          toastRef.current.show(message);
        } else setFallbackNotice(message);
      };
      element.addEventListener("change", handler);
      cleanup = () => element.removeEventListener("change", handler);
    };
    if (window.customElements.get("sakuga-rating")) attach();
    else void window.customElements.whenDefined("sakuga-rating").then(attach);
    return () => { active = false; cleanup?.(); };
  }, []);

  return <div className="ym-rating-demo">
    <p className="ym-rating-caption">Try the Sakuga rating animation</p>
    {createElement("sakuga-rating", {
      ref: ratingRef,
      className: "ym-sakuga-rating",
      label: "Demo star rating, no data saved",
      value: String(rating),
    })}
    <div className="ym-rating-fallback" role="group" aria-label="Try a demo rating">
      {[1, 2, 3, 4, 5].map((star) => <button
        key={star}
        type="button"
        aria-label={`Preview ${star} star rating`}
        aria-pressed={rating === star}
        onClick={() => {
          setRating(star);
          setFallbackNotice(`Demo: ${star}/5 stars`);
        }}
      >{star <= rating ? "★" : "☆"}</button>)}
    </div>
    <small>Preview interaction only — ratings are not submitted.</small>
    {feedbackMounted && createPortal(
      <div className="ym-feedback-portal" aria-label="Rating preview feedback">
        {createElement("sakuga-toast", {
          ref: toastRef,
          className: "ym-sakuga-toast",
          duration: "3.5",
          message: "Demo rating preview",
        })}
        {fallbackNotice && <span className="ym-fallback-notice" role="status">{fallbackNotice}</span>}
      </div>,
      document.body,
    )}
  </div>;
}


/** Live controlled rating: retain the original Sakuga animation and keyboard handling.
 * Never reset the host value on a matching change event (that would cancel the burst).
 */
export function SakugaRating({value,onChange,disabled=false}:{value:number;onChange:(value:number)=>void;disabled?:boolean}){
 const hostRef=useRef<(SakugaRatingHost & {disabled:boolean})|null>(null);
 const latest=useRef({value,onChange,disabled});
 useEffect(()=>{latest.current={value,onChange,disabled}},[value,onChange,disabled]);
 useEffect(()=>{
  let active=true;
  let cleanup:(()=>void)|undefined;
  const attach=()=>{
   const host=hostRef.current;if(!active||!host)return;
   const {value,disabled}=latest.current;
   host.value=value;host.disabled=disabled;
   const changed=()=>{const next=Number(host.value);if(!latest.current.disabled&&Number.isInteger(next)&&next>=0&&next<=5)latest.current.onChange(next)};
   host.addEventListener("change",changed);
   host.setAttribute("data-rating-ready","true");
   cleanup=()=>{host.removeEventListener("change",changed);host.removeAttribute("data-rating-ready")};
  };
  if(customElements.get("sakuga-rating"))attach();
  else void customElements.whenDefined("sakuga-rating").then(attach);
  return()=>{active=false;cleanup?.()};
 },[]);
 useEffect(()=>{
  const host=hostRef.current;
  if(!host||!customElements.get("sakuga-rating"))return;
  if(host.value!==value)host.value=value;
  host.disabled=disabled;
 },[value,disabled]);
 return <div className="ys-live-rating-control">
  {createElement("sakuga-rating",{ref:hostRef,className:"ym-sakuga-rating ys-live-sakuga-rating",label:"Your story rating"})}
  <div className="ys-rating-stars ys-rating-native" role="group" aria-label="Your story rating">
   {[1,2,3,4,5].map(n=><button key={n} type="button" aria-label={n+" out of 5 stars"} aria-pressed={value===n} disabled={disabled} onClick={()=>onChange(value===n?0:n)}>{n<=value?"★":"☆"}</button>)}
  </div>
 </div>;
}
