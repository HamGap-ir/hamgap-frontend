"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

export interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: React.ReactNode;
  /** "start" slides in from the right in RTL (the natural side for Persian). */
  side?: "start" | "end" | "bottom";
  children: React.ReactNode;
  className?: string;
}

/**
 * Panel spring ≈ Animate UI `{ type: "spring", stiffness: 150, damping: 22 }`.
 * Overlay fade ≈ Animate UI `{ duration: 0.2, ease: "easeInOut" }`.
 */
const PANEL_MS = 320;
const PANEL_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const OVERLAY_MS = 200;

function panelHidden(side: NonNullable<SheetProps["side"]>) {
  if (side === "bottom") return "translate-y-full";
  if (side === "start") return "ltr:-translate-x-full rtl:translate-x-full opacity-0";
  return "ltr:translate-x-full rtl:-translate-x-full opacity-0";
}

const emptySubscribe = () => () => {};

/** کشو. A side panel for filters, carts and mobile navigation. */
export function Sheet({
  open,
  onOpenChange,
  title,
  side = "start",
  children,
  className,
}: SheetProps) {
  const titleId = React.useId();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [prevOpen, setPrevOpen] = React.useState(open);
  const [present, setPresent] = React.useState(open);
  const [shown, setShown] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [dragY, setDragY] = React.useState(0);
  const dragStartRef = React.useRef<{ y: number; time: number } | null>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const onOpenChangeRef = React.useRef(onOpenChange);

  React.useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  if (open !== prevOpen) {
    setPrevOpen(open);
    setDragging(false);
    setDragY(0);
    if (open) {
      setPresent(true);
    } else {
      setShown(false);
    }
  } else if (open && !present) {
    setPresent(true);
  }

  React.useEffect(() => {
    if (open) {
      let id2 = 0
      const id1 = requestAnimationFrame(() => {
        id2 = requestAnimationFrame(() => setShown(true));
      });
      return () => {
        cancelAnimationFrame(id1);
        if (id2) cancelAnimationFrame(id2);
      };
    }
    const t = window.setTimeout(() => {
      setPresent(false);
      setDragY(0);
    }, PANEL_MS);
    return () => window.clearTimeout(t);
  }, [open]);

  React.useEffect(() => {
    if (!present) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOpenChangeRef.current(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [present]);

  React.useEffect(() => {
    if (shown && panelRef.current && !panelRef.current.contains(document.activeElement)) {
      panelRef.current.focus({ preventScroll: true });
    }
  }, [shown]);

  if (!mounted || !present) return null;

  const isBottom = side === "bottom";

  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isBottom) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    dragStartRef.current = { y: e.clientY, time: performance.now() };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isBottom || !dragStartRef.current) return;
    const dy = Math.max(0, e.clientY - dragStartRef.current.y);
    setDragY(dy);
  };

  const onDragEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isBottom || !dragStartRef.current) return;
    const dy = Math.max(0, e.clientY - dragStartRef.current.y);
    const elapsed = Math.max(1, performance.now() - dragStartRef.current.time);
    const velocity = dy / elapsed;
    dragStartRef.current = null;
    setDragging(false);

    if (dy > 90 || (dy > 30 && velocity > 0.5)) {
      onOpenChange(false);
    } else {
      setDragY(0);
    }
  };

  const panelNode = (
    <div
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      className={cn(
        "flex flex-col bg-popover text-popover-foreground shadow-2xl outline-none will-change-transform",
        "transition-[translate,transform,opacity]",
        side === "start" && "absolute inset-y-0 start-0 w-full max-w-sm border-e border-border",
        side === "end" && "absolute inset-y-0 end-0 w-full max-w-sm border-s border-border",
        side === "bottom" &&
          "pointer-events-auto relative max-h-[85vh] w-full rounded-t-2xl border-t border-border",
        shown ? "translate-x-0 translate-y-0 opacity-100" : panelHidden(side),
        className,
      )}
      style={{
        transitionDuration: dragging ? "0ms" : `${PANEL_MS}ms`,
        transitionTimingFunction: PANEL_EASE,
        transform: isBottom && dragY > 0 && shown ? `translateY(${dragY}px)` : undefined,
      }}
    >
      <div
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        onPointerCancel={onDragEnd}
        className={cn(
          isBottom && "touch-none select-none cursor-grab active:cursor-grabbing",
        )}
      >
        {isBottom && (
          <div className="flex w-full justify-center pt-2.5 pb-1">
            <div aria-hidden="true" className="h-1.5 w-11 shrink-0 rounded-full bg-border" />
          </div>
        )}
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          {title && (
            <h2 id={titleId} className="text-sm font-semibold">
              {title}
            </h2>
          )}
          <button
            type="button"
            aria-label="بستن"
            onClick={() => onOpenChange(false)}
            className="relative ms-auto flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground before:absolute before:-inset-1.5 before:content-[''] hover:bg-surface-elevated hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
      <div className="flex flex-1 flex-col overflow-auto p-4">{children}</div>
    </div>
  );

  return createPortal(
    <div className="fixed inset-0 z-50" role="presentation">
      <div
        aria-hidden
        onClick={() => onOpenChange(false)}
        className={cn(
          "absolute inset-0 bg-black/50 transition-[opacity,filter] ease-in-out",
          shown ? "opacity-100 blur-0" : "opacity-0 blur-sm",
        )}
        style={{
          transitionDuration: dragging ? "0ms" : `${OVERLAY_MS}ms`,
          opacity: dragging ? Math.max(0.15, 1 - dragY / 360) : undefined,
        }}
      />
      {isBottom ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 flex justify-center md:ps-[var(--desktop-sidebar-offset)]">
          {panelNode}
        </div>
      ) : (
        panelNode
      )}
    </div>,
    document.body,
  );
}
