import { useState } from 'react'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/cn'

const REPORT_REASONS = ['رفتار نامناسب', 'نمایه نامناسب'] as const

export interface ReportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  targetName: string
  onSubmit: (reason: string, note: string) => void
}

export function ReportDialog({
  open,
  onOpenChange,
  targetName,
  onSubmit,
}: ReportDialogProps) {
  const [reason, setReason] = useState<string>(REPORT_REASONS[0])
  const [note, setNote] = useState('')

  const handleClose = () => {
    onOpenChange(false)
  }

  const handleConfirm = () => {
    onSubmit(reason, note.trim())
    setNote('')
    setReason(REPORT_REASONS[0])
    onOpenChange(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      className="max-w-sm"
      title={`گزارش ${targetName}`}
      description="گزارش شما به‌صورت محرمانه توسط تیم پشتیبانی هم‌گپ بررسی می‌شود."
      footer={
        <>
          <Button type="button" variant="accent" onClick={handleConfirm}>
            ثبت گزارش
          </Button>
          <Button type="button" variant="outline" onClick={handleClose}>
            انصراف
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {/* Reason Section with Border-through Legend */}
        <fieldset className="flex flex-col gap-2 rounded-2xl border border-border px-3 pb-3 pt-1.5">
          <legend className="px-2 text-xs font-extrabold text-text-secondary">
            دلیل گزارش
          </legend>

          {REPORT_REASONS.map((item) => {
            const active = reason === item
            return (
              <button
                key={item}
                type="button"
                onClick={() => setReason(item)}
                aria-pressed={active}
                className={cn(
                  'flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-3 text-start transition-all',
                  active
                    ? 'border-accent bg-accent-soft/65 ring-1 ring-accent/35'
                    : 'border-border/80 bg-surface-elevated/35 hover:border-border hover:bg-surface-elevated',
                )}
              >
                <span
                  className={cn(
                    'text-xs font-extrabold',
                    active ? 'text-accent' : 'text-text-primary',
                  )}
                >
                  {item}
                </span>

                <span
                  aria-hidden="true"
                  className={cn(
                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                    active
                      ? 'border-accent bg-accent text-white'
                      : 'border-border bg-surface',
                  )}
                >
                  {active && <Check className="h-3 w-3" strokeWidth={3} />}
                </span>
              </button>
            )
          })}
        </fieldset>

        {/* Details Section (clean, borderless with header + optional label) */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-0.5">
            <label
              htmlFor="report-details-textarea"
              className="text-xs font-bold text-text-secondary"
            >
              توضیحات تکمیلی
            </label>
            <span className="text-[11px] font-medium text-text-muted">اختیاری</span>
          </div>

          <Textarea
            id="report-details-textarea"
            rows={3}
            maxLength={240}
            showCount
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="توضیحات بیشتر را اینجا بنویسید..."
          />
        </div>
      </div>
    </Dialog>
  )
}
