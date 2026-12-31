"use client";

import * as React from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { FloatPortal } from "@/components/ui/float-portal";
import { eventInside, useFloat } from "@/lib/float";

export interface ComboboxProps {
  options: string[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
  className?: string;
  id?: string;
  /** Hidden input with the picked value, for a plain <form>. */
  name?: string;
  disabled?: boolean;
  /** Only values from `options`: on blur, free text snaps to a matching option or reverts. */
  strict?: boolean;
  /** Shows a clear (X) button and allows resetting back to an empty string. */
  clearable?: boolean;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

/** Arabic ي/ك, alef-madda, ZWNJ and spaces don't break a match: «علي اباد» finds «علی‌آباد». */
function fold(s: string) {
  return s.replace(/ي/g, "ی").replace(/ى/g, "ی").replace(/ك/g, "ک").replace(/[آأإ]/g, "ا").replace(/[\s‌]+/g, "");
}

/**
 * کمبوباکس: an input with live suggestions. Typing filters by prefix first,
 * then by substring; arrow keys move, Enter picks, Escape closes.
 */
export function Combobox({
  options,
  value = "",
  onChange,
  placeholder = "جست‌وجو…",
  emptyText = "چیزی پیدا نشد",
  className,
  id,
  name,
  disabled,
  strict,
  clearable,
  ...aria
}: ComboboxProps) {
  const [query, setQuery] = React.useState(value);
  const [prevValue, setPrevValue] = React.useState(value);
  const [open, setOpen] = React.useState(false);
  const [index, setIndex] = React.useState(0);
  const listId = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const { mounted, style, theme, panel } = useFloat(open, root, { matchWidth: true, gap: 4 });

  // The parent changed the value (reset, swap, dependent field): show it.
  if (value !== prevValue) {
    setPrevValue(value);
    setQuery(value);
  }

  const q = query.trim();
  const filtered = React.useMemo(() => {
    const f = fold(q);
    if (!f || q === value) return options;
    const starts = options.filter((o) => fold(o).startsWith(f));
    const contains = options.filter((o) => !fold(o).startsWith(f) && fold(o).includes(f));
    return [...starts, ...contains];
  }, [options, q, value]);

  // Keep the keyboard-active option in view (scrolls only when needed).
  React.useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, index]);

  function pick(v: string) {
    setQuery(v);
    onChange?.(v);
    setOpen(false);
  }

  function commit() {
    setOpen(false);
    if (!strict || query === value) return;
    const f = fold(query.trim());
    const exact = f ? options.find((o) => fold(o) === f) : undefined;
    if (exact) pick(exact);
    else if (!f && value) pick("");
    else setQuery(value);
  }

  const commitRef = React.useRef(commit);
  React.useEffect(() => {
    commitRef.current = commit;
  });

  React.useEffect(() => {
    if (!open) return;
    const onOutside = (e: PointerEvent) => {
      if (!eventInside(e, root.current, panel.current)) commitRef.current();
    };
    document.addEventListener("pointerdown", onOutside, true);
    return () => document.removeEventListener("pointerdown", onOutside, true);
  }, [open, panel]);

  return (
    <div ref={root} className={cn("relative w-full min-w-0", className)}>
      <div
        className={cn(
          "flex h-10 w-full items-center rounded-xl border bg-field-bg pe-1.5 ps-2.5 text-text-primary shadow-2xs transition-colors hover:border-primary/45 focus-within:border-primary focus-within:bg-field-bg focus-within:ring-2 focus-within:ring-primary/20",
          aria["aria-invalid"] ? "border-destructive/60" : "border-field-border",
          disabled && "cursor-not-allowed bg-surface-elevated opacity-60 hover:border-field-border",
        )}
      >
        <input
          id={id}
          size={1}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          {...aria}
          disabled={disabled}
          autoComplete="off"
          value={query}
          placeholder={placeholder}
          onChange={(e) => {
            const nextVal = e.target.value;
            setQuery(nextVal);
            if (clearable && nextVal.trim() === "" && value !== "") {
              onChange?.("");
            }
            setOpen(true);
            setIndex(0);
          }}
          onFocus={() => {
            setOpen(true);
          }}
          onClick={() => {
            if (!open && !disabled) setOpen(true);
          }}
          onBlur={() => setTimeout(commit, 120)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setIndex((i) => Math.min(filtered.length - 1, i + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => Math.max(0, i - 1)); }
            if (e.key === "Enter" && open && filtered[index]) { e.preventDefault(); pick(filtered[index]); }
            if (e.key === "Escape") setOpen(false);
          }}
          className="h-full min-w-0 flex-1 bg-transparent pe-1 text-xs leading-8 outline-none placeholder:text-text-muted/80 disabled:cursor-not-allowed sm:text-sm"
        />
        {clearable && query && !disabled && (
          <button
            type="button"
            aria-label="پاک کردن انتخاب"
            onMouseDown={(e) => {
              e.preventDefault();
              pick("");
            }}
            className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-elevated hover:text-text-primary"
          >
            <X className="size-3.5" />
          </button>
        )}
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          aria-label={open ? "بستن فهرست" : "باز کردن فهرست"}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setOpen((o) => !o)}
          className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-elevated hover:text-text-primary disabled:cursor-not-allowed"
        >
          <ChevronDown className={cn("size-4 shrink-0 transition-transform", open && "rotate-180")} />
        </button>
      </div>
      {name && <input type="hidden" name={name} value={value} />}
      <FloatPortal open={open} mounted={mounted} style={style} theme={theme} panelRef={panel} className="fixed z-50">
        <ul id={listId} ref={listRef} role="listbox" className="max-h-56 overflow-auto rounded-xl border border-border bg-surface p-1 text-sm leading-7 text-text-primary shadow-overlay">
          {filtered.length === 0 && <li className="px-2.5 py-2 text-muted-foreground">{emptyText}</li>}
          {filtered.map((o, i) => (
            <li
              key={o}
              role="option"
              data-index={i}
              aria-selected={o === value}
              onMouseDown={(e) => { e.preventDefault(); pick(o); }}
              onMouseEnter={() => setIndex(i)}
              className={cn("flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 transition-colors", i === index && "bg-primary-soft font-semibold text-primary")}
            >
              <span className="inline-block pe-[0.2em]">
                {q && q !== value && o.startsWith(q) ? (<><span className="font-semibold">{q}</span>{o.slice(q.length)}</>) : o}
              </span>
              {o === value && <Check className="size-3.5 shrink-0" />}
            </li>
          ))}
        </ul>
      </FloatPortal>
    </div>
  );
}
