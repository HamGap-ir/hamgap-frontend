"use client";

import * as React from "react";
import { Combobox } from "@/components/ui/combobox";
import { cn, fa } from "@/lib/utils";
import { JALALI_MONTHS, jalaliMonthLength, toGregorian, toJalali } from "@/lib/jalali";

export interface BirthdayPickerProps {
  value?: Date | null;
  defaultValue?: Date | null;
  /** Called with a Date once all three parts make a real day, and with null while incomplete or invalid. */
  onChange?: (date: Date | null, age: number | null) => void;
  /** Rejects dates younger than this many full years. */
  minAge?: number;
  /** Oldest age on the year list. */
  maxAge?: number;
  /** Form field name; submits the Gregorian date as YYYY-MM-DD. */
  name?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
}

/** Full years between a birth date and now, counted on the Jalali calendar. */
export function jalaliAge(birth: Date, now = new Date()): number {
  const b = toJalali(birth);
  const n = toJalali(now);
  return n.jy - b.jy - (n.jm < b.jm || (n.jm === b.jm && n.jd < b.jd) ? 1 : 0);
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * تاریخ تولد. Three themed VibeFarsi Comboboxes (روز، ماه، سال) with live
 * Jalali month-length & leap-year validation.
 */
export function BirthdayPicker({
  value,
  defaultValue = null,
  onChange,
  minAge = 0,
  maxAge = 100,
  name,
  id,
  disabled,
  className,
}: BirthdayPickerProps) {
  const initial = value ?? defaultValue;
  const [parts, setParts] = React.useState(() =>
    initial ? toJalali(initial) : { jy: 0, jm: 0, jd: 0 },
  );
  const [seen, setSeen] = React.useState(value);
  if (value !== undefined && value !== seen) {
    setSeen(value);
    if (value) setParts(toJalali(value));
  }

  const [thisYear] = React.useState(() => toJalali(new Date()).jy);
  const autoId = React.useId();
  const base = id ?? autoId;

  const dayCount =
    parts.jy && parts.jm
      ? jalaliMonthLength(parts.jy, parts.jm)
      : parts.jm > 6
        ? 30
        : 31;
  const complete = parts.jy > 0 && parts.jm > 0 && parts.jd > 0;
  const realDay = complete && parts.jd <= jalaliMonthLength(parts.jy, parts.jm);
  const date = realDay ? toGregorian(parts.jy, parts.jm, parts.jd) : null;
  const age = date ? jalaliAge(date) : null;
  const tooYoung = age !== null && age < minAge;
  const inFuture = age !== null && age < 0;
  const error =
    complete && !realDay
      ? `${JALALI_MONTHS[parts.jm - 1]} ${fa(parts.jy)} فقط ${fa(jalaliMonthLength(parts.jy, parts.jm))} روز دارد.`
      : inFuture
        ? "این تاریخ هنوز نرسیده است."
        : tooYoung
          ? `سن باید دست‌کم ${fa(minAge)} سال باشد.`
          : "";

  function update(next: typeof parts) {
    setParts(next);
    const ok =
      next.jy > 0 &&
      next.jm > 0 &&
      next.jd > 0 &&
      next.jd <= jalaliMonthLength(next.jy, next.jm);
    const d = ok ? toGregorian(next.jy, next.jm, next.jd) : null;
    const a = d ? jalaliAge(d) : null;
    onChange?.(d && a !== null && a >= Math.max(0, minAge) ? d : null, a);
  }

  const { dayLabels, dayByLabel } = React.useMemo(() => {
    const labels: string[] = [];
    const map = new Map<string, number>();
    for (let d = 1; d <= dayCount; d++) {
      const lbl = fa(d);
      labels.push(lbl);
      map.set(lbl, d);
    }
    return { dayLabels: labels, dayByLabel: map };
  }, [dayCount]);

  const monthLabels = JALALI_MONTHS;

  const { yearLabels, yearByLabel } = React.useMemo(() => {
    const labels: string[] = [];
    const map = new Map<string, number>();
    for (let i = 0; i <= maxAge; i++) {
      const y = thisYear - i;
      const lbl = fa(y);
      labels.push(lbl);
      map.set(lbl, y);
    }
    return { yearLabels: labels, yearByLabel: map };
  }, [thisYear, maxAge]);

  return (
    <fieldset
      disabled={disabled}
      className={cn("w-full min-w-0", className)}
      aria-describedby={`${base}-hint`}
    >
      <legend className="sr-only">تاریخ تولد</legend>
      <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-[0.85fr_1.35fr_1.1fr]">
        <Combobox
          id={`${base}-day`}
          aria-label="روز"
          strict
          disabled={disabled}
          options={dayLabels}
          value={parts.jd ? fa(parts.jd) : ""}
          placeholder="روز"
          emptyText="نامعتبر"
          aria-invalid={error ? true : undefined}
          onChange={(lbl) => update({ ...parts, jd: dayByLabel.get(lbl) ?? 0 })}
        />
        <Combobox
          id={`${base}-month`}
          aria-label="ماه"
          strict
          disabled={disabled}
          options={[...monthLabels]}
          value={parts.jm ? JALALI_MONTHS[parts.jm - 1] : ""}
          placeholder="ماه"
          emptyText="نامعتبر"
          onChange={(lbl) => {
            const idx = JALALI_MONTHS.indexOf(lbl as (typeof JALALI_MONTHS)[number]);
            update({ ...parts, jm: idx >= 0 ? idx + 1 : 0 });
          }}
        />
        <Combobox
          id={`${base}-year`}
          aria-label="سال"
          strict
          disabled={disabled}
          options={yearLabels}
          value={parts.jy ? fa(parts.jy) : ""}
          placeholder="سال"
          emptyText="نامعتبر"
          className="col-span-2 min-[420px]:col-span-1"
          onChange={(lbl) => update({ ...parts, jy: yearByLabel.get(lbl) ?? 0 })}
        />
      </div>
      {name && (
        <input
          type="hidden"
          name={name}
          value={
            date && !error
              ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
              : ""
          }
        />
      )}
      <p
        id={`${base}-hint`}
        aria-live="polite"
        className={cn(
          "mt-1.5 min-h-5 text-xs",
          error ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {error || (age !== null ? `${fa(age)} ساله` : "")}
      </p>
    </fieldset>
  );
}
