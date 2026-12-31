"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  /** alertdialog blocks outside-click dismissal. */
  role?: "dialog" | "alertdialog";
  className?: string;
}

/**
 * پنجره (مودال). Closes on Escape and overlay click, locks body scroll,
 * moves focus inside on open and restores it on close.
 */
export function Dialog({ open, onOpenChange, title, description, children, footer, role = "dialog", className }: DialogProps) {
  const panel = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();
  const descId = React.useId();
  const [keyboardInset, setKeyboardInset] = React.useState(0);
  const onOpenChangeRef = React.useRef(onOpenChange);

  React.useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  React.useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const target =
      panel.current?.querySelector<HTMLElement>("[data-autofocus]") ??
      panel.current?.querySelector<HTMLElement>(
        "input:not([disabled]), textarea:not([disabled]), select:not([disabled])",
      ) ??
      panel.current?.querySelector<HTMLElement>("button, a[href]");
    target?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOpenChangeRef.current(false);
    document.addEventListener("keydown", onKey);

    const vv = window.visualViewport;
    const syncViewport = () => {
      if (!vv) return;
      const inset = Math.max(0, Math.round(window.innerHeight - (vv.height + vv.offsetTop)));
      setKeyboardInset(inset);
    };
    syncViewport();
    vv?.addEventListener("resize", syncViewport);
    vv?.addEventListener("scroll", syncViewport);

    let scrollTimer: number | null = null;
    const onFocusIn = (e: FocusEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el || (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA")) return;
      if (scrollTimer) window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 260);
    };
    const panelEl = panel.current;
    panelEl?.addEventListener("focusin", onFocusIn);

    return () => {
      document.removeEventListener("keydown", onKey);
      vv?.removeEventListener("resize", syncViewport);
      vv?.removeEventListener("scroll", syncViewport);
      panelEl?.removeEventListener("focusin", onFocusIn);
      if (scrollTimer) window.clearTimeout(scrollTimer);
      setKeyboardInset(0);
      document.body.style.overflow = prevOverflow;
      prev?.focus();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm md:ps-[var(--desktop-sidebar-offset)]"
      style={{ paddingBottom: keyboardInset > 0 ? keyboardInset + 16 : undefined }}
      onClick={() => role === "dialog" && onOpenChange(false)}
    >
      <div
        ref={panel}
        role={role}
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "my-auto max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-surface border-line border-border bg-popover p-5 text-popover-foreground shadow-overlay",
          "animate-fade-up [animation-duration:250ms]",
          className,
        )}
      >
        {(title || role === "dialog") && (
          <div className="flex items-start justify-between gap-4">
            <div>
              {title && <h2 id={titleId} className="text-base font-semibold">{title}</h2>}
              {description && <p id={descId} className="mt-1 text-sm text-muted-foreground">{description}</p>}
            </div>
            {role === "dialog" && (
              <button
                type="button"
                aria-label="بستن"
                onClick={() => onOpenChange(false)}
                className="relative -me-1 -mt-1 flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors before:absolute before:-inset-1.5 before:content-[''] hover:bg-surface-elevated hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        )}
        {children && <div className="mt-4">{children}</div>}
        {footer && <div className="mt-5 flex flex-row items-center justify-start gap-2">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
