"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { toPersianDigits as fa } from "@/lib/persian";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Grow with content instead of scrolling. */
  autoResize?: boolean;
  /** Show a «۲۴ / ۱۲۰» counter (requires maxLength). */
  showCount?: boolean;
}

/** متن چندخطی با شمارنده‌ی فارسی و ارتفاع خودکار. */
export function Textarea({ className, autoResize, showCount, maxLength, onChange, value, defaultValue, ...props }: TextareaProps) {
  const ref = React.useRef<HTMLTextAreaElement>(null);
  const [len, setLen] = React.useState(String(value ?? defaultValue ?? "").length);

  const resize = React.useCallback(() => {
    const el = ref.current;
    if (!el || !autoResize) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 208)}px`;
  }, [autoResize]);

  React.useEffect(resize, [resize, value]);

  return (
    <div className="space-y-1">
      <textarea
        ref={ref}
        value={value}
        defaultValue={defaultValue}
        maxLength={maxLength}
        onChange={(e) => {
          setLen(e.target.value.length);
          resize();
          onChange?.(e);
        }}
        className={cn(
          "flex min-h-20 max-h-52 w-full rounded-xl border border-field-border bg-field-bg px-3 py-2 text-sm leading-7 text-text-primary shadow-2xs",
          "placeholder:text-text-muted/80 transition-colors hover:border-primary/45",
          "focus-visible:outline-none focus-visible:border-primary focus-visible:bg-field-bg focus-visible:ring-2 focus-visible:ring-primary/20",
          "disabled:cursor-not-allowed disabled:bg-surface-elevated disabled:opacity-60",
          autoResize ? "resize-none overflow-y-auto" : "resize-y",
          className,
        )}
        {...props}
      />
      {showCount && maxLength && (
        <p className="text-end text-xs text-muted-foreground" aria-live="polite">
          {fa(len)} / {fa(maxLength)}
        </p>
      )}
    </div>
  );
}
