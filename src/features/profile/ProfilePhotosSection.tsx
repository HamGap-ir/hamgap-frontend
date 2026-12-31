import { useRef, useState } from 'react'
import { Camera, Loader2, Plus, Star, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { PLAN_LIMITS } from '@/lib/gemEconomy'
import { compressImageToDataUrl } from '@/lib/imageCompress'
import { toPersianDigits } from '@/lib/persian'

// TODO(owner): finalize max profile photos limit with backend
export const MAX_PROFILE_PHOTOS = PLAN_LIMITS.paid.profilePhotos

interface ProfilePhotosSectionProps {
  photos: string[]
  maxPhotos?: number
  isPremium?: boolean
  onChange: (next: string[]) => void
}

export function ProfilePhotosSection({
  photos,
  maxPhotos = MAX_PROFILE_PHOTOS,
  isPremium = true,
  onChange,
}: ProfilePhotosSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploadingCount, setUploadingCount] = useState(0)

  const handleSelectFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (files.length === 0) return

    const remaining = maxPhotos - photos.length - uploadingCount
    const picked = files.filter((f) => f.type.startsWith('image/')).slice(0, remaining)
    if (picked.length === 0) return

    setUploadingCount((prev) => prev + picked.length)
    const minDelay = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 350)
    })

    void Promise.all([
      Promise.all(picked.map((file) => compressImageToDataUrl(file))),
      minDelay,
    ])
      .then(([urls]) => {
        const valid = urls.filter(Boolean)
        if (valid.length > 0) {
          onChange([...photos, ...valid].slice(0, maxPhotos))
        }
      })
      .finally(() => {
        setUploadingCount((prev) => Math.max(0, prev - picked.length))
      })
  }

  const handleSetPrimary = (index: number) => {
    if (index <= 0 || index >= photos.length) return
    const next = [...photos]
    const [selected] = next.splice(index, 1)
    next.unshift(selected)
    onChange(next)
  }

  const handleRemove = (index: number) => {
    onChange(photos.filter((_, i) => i !== index))
  }

  return (
    <Card className="flex min-w-0 flex-col gap-3 p-3.5 sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <Camera className="h-4 w-4" />
          </span>
          <h2 className="text-sm font-extrabold text-text-primary">تصاویر نمایه</h2>
        </div>

        <Badge variant="muted" className="px-2 text-xs tabular-nums">
          {toPersianDigits(photos.length)} از {toPersianDigits(maxPhotos)}
        </Badge>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleSelectFiles}
        className="hidden"
      />

      <div className="grid grid-cols-3 gap-2.5">
        {photos.map((src, idx) => (
          <div
            key={`${idx}-${src.slice(0, 32)}`}
            className="group relative aspect-square overflow-hidden rounded-2xl border border-border bg-surface-elevated"
          >
            <img
              src={src}
              alt={`تصویر نمایه ${toPersianDigits(idx + 1)}`}
              loading="lazy"
              className="h-full w-full object-cover"
            />

            {idx === 0 ? (
              <span className="absolute start-1.5 bottom-1.5 rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-text-on-brand shadow-xs">
                عکس اصلی
              </span>
            ) : (
              <button
                type="button"
                onClick={() => handleSetPrimary(idx)}
                aria-label="تنظیم به‌عنوان عکس اصلی"
                title="تنظیم به‌عنوان عکس اصلی"
                className="absolute start-1.5 bottom-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-colors before:absolute before:-inset-2 before:content-[''] hover:bg-primary"
              >
                <Star className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => handleRemove(idx)}
              aria-label="حذف عکس"
              title="حذف عکس"
              className="absolute top-1.5 end-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-xs transition-colors before:absolute before:-inset-2 before:content-[''] hover:bg-danger"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        {Array.from({ length: uploadingCount }).map((_, idx) => (
          <div
            key={`uploading-${idx}`}
            aria-live="polite"
            className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-primary/40 bg-primary-soft/20 p-2 text-primary"
          >
            <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" />
            <span className="text-[11px] font-bold">در حال آپلود...</span>
          </div>
        ))}

        {photos.length + uploadingCount < maxPhotos && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-border bg-surface-elevated/40 p-2 text-text-secondary transition-colors hover:border-primary/50 hover:bg-primary-soft/20 hover:text-primary active:scale-95"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-primary">
              <Plus className="h-4 w-4" />
            </span>
            <span className="text-xs font-bold">افزودن عکس</span>
          </button>
        )}
      </div>

      <p className="text-xs leading-relaxed text-text-muted">
        اولین عکس به‌عنوان تصویر اصلی نمایه شما نمایش داده می‌شود.
        {!isPremium && photos.length >= maxPhotos && (
          <>
            {' '}
            در طرح رایگان تا {toPersianDigits(maxPhotos)} تصویر مجاز است (با اشتراک ویژه تا{' '}
            {toPersianDigits(PLAN_LIMITS.paid.profilePhotos)} تصویر).
          </>
        )}
      </p>
    </Card>
  )
}
