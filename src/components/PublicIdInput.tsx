import { AtSign, BadgeCheck } from 'lucide-react'
import { BoyAvatarIcon, GirlAvatarIcon } from '@/components/icons/GenderIcons'
import { Field, Input } from '@/components/ui/input'
import { toPersianDigits } from '@/lib/persian'

export interface PublicUserPreview {
  publicId: string
  name: string
  gender: 'male' | 'female'
  age: number
  city: string
  isVerified: boolean
}

interface PublicIdInputProps {
  id?: string
  label?: string
  value: string
  onChange: (value: string) => void
  matchedUser?: PublicUserPreview | null
  notFound?: boolean
  autoFocus?: boolean
  placeholder?: string
}

export function PublicIdInput({
  id = 'public-id-input',
  label,
  value,
  onChange,
  matchedUser,
  notFound = false,
  autoFocus = false,
  placeholder = 'ali_bayat',
}: PublicIdInputProps) {
  const inputControl = (
    <Input
      id={id}
      dir="ltr"
      autoFocus={autoFocus}
      data-autofocus={autoFocus ? '' : undefined}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      startAddon={<AtSign className="h-4 w-4 text-primary" />}
    />
  )

  return (
    <div className="flex flex-col gap-2">
      {label ? (
        <Field label={label} htmlFor={id}>
          {inputControl}
        </Field>
      ) : (
        inputControl
      )}

      {matchedUser ? (
        <div className="animate-fade-up flex items-center justify-between gap-2.5 rounded-xl border border-primary/25 bg-primary-soft/30 px-3 py-2 [animation-duration:150ms]">
          <div className="flex min-w-0 items-center gap-2.5">
            {matchedUser.gender === 'male' ? (
              <BoyAvatarIcon className="h-9 w-9 shrink-0" />
            ) : (
              <GirlAvatarIcon className="h-9 w-9 shrink-0" />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <p className="truncate text-xs font-extrabold text-text-primary">
                  {matchedUser.name}
                </p>
                {matchedUser.isVerified && (
                  <BadgeCheck className="h-4 w-4 shrink-0 fill-sky-500 text-white" />
                )}
              </div>
              <p className="truncate text-xs text-text-secondary">
                {toPersianDigits(matchedUser.age)} ساله • {matchedUser.city}
              </p>
            </div>
          </div>
          <span
            dir="ltr"
            className="shrink-0 rounded-lg bg-surface px-2 py-0.5 text-xs font-bold text-text-muted"
          >
            @{matchedUser.publicId}
          </span>
        </div>
      ) : notFound ? (
        <p className="animate-fade-up rounded-xl border border-border bg-surface-elevated/60 px-3 py-2 text-xs font-medium text-text-secondary [animation-duration:150ms]">
          کاربری با این نام کاربری پیدا نشد
        </p>
      ) : null}
    </div>
  )
}
