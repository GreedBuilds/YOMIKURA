"use client";

import { createElement, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  type?: "submit" | "button";
  variant?: "primary" | "secondary";
  disabled?: boolean;
  onClick?: () => void;
};

/** The original sakuga-button element is used here, not a CSS approximation.
 * Its native shadow-root button supports keyboard activation and form submit.
 * A visible native fallback is shown until the script defines the element.
 */
export function SakugaAction({ children, type = "submit", variant = "primary", disabled = false, onClick }: Props) {
  return (
    <span className="sakuga-action-wrap">
      {createElement("sakuga-button", {
        className: "sakuga-action",
        type,
        variant,
        disabled: disabled ? "" : undefined,
        onClick,
      }, children)}
      <button className="sakuga-fallback" type={type} disabled={disabled} onClick={onClick}>
        {children}
      </button>
    </span>
  );
}
