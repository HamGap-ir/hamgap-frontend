import { useCallback, useEffect, useRef, useState } from 'react'
import { SHOW_DEMO_TOOLS } from '@/lib/demoTools'
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  Clock,
  RotateCcw,
  ShieldCheck,
  VideoOff,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ErrorCross } from '@/components/animations/error-cross'
import { ShineButton } from '@/components/animations/shine-button'
import { SuccessCheck } from '@/components/animations/success-check'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { toPersianDigits } from '@/lib/persian'
import { useProfileStore, type VerificationStatus } from '@/stores/useProfileStore'

const CHALLENGE_DURATION_SECONDS = 180

interface VerificationChallenge {
  gesture: string
  emoji: string
  hint: string
}

const DEMO_CHALLENGES: readonly VerificationChallenge[] = [
  {
    gesture: 'علامت پیروزی (عدد ۲) کنار صورت',
    emoji: '✌️',
    hint: 'دو انگشت دست راست را کنار گونه‌ات نگه دار و مستقیم به دوربین نگاه کن.',
  },
  {
    gesture: 'شست بالا کنار شانه',
    emoji: '👍',
    hint: 'انگشت شستت را طوری بالا بگیر که هم چهره‌ات و هم دستت داخل دایره مشخص باشد.',
  },
  {
    gesture: 'کف دست باز کنار چهره',
    emoji: '🖐️',
    hint: 'کف دست بازت را کنار صورتت قرار بده و مطمئن شو نور صورتت کافی است.',
  },
  {
    gesture: 'علامت تایید (حلقه انگشت)',
    emoji: '👌',
    hint: 'با انگشت شست و اشاره حلقه بساز و کنار صورتت نگه دار.',
  },
] as const

const DEV_STATUS_OPTIONS: readonly { id: VerificationStatus; label: string }[] = [
  { id: 'none', label: 'فرم ارسال' },
  { id: 'pending', label: 'در حال بررسی' },
  { id: 'verified', label: 'تاییدشده' },
  { id: 'rejected', label: 'ردشده' },
] as const

function formatCountdown(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60)
  const secs = totalSeconds % 60
  return toPersianDigits(
    `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
  )
}

export function VerificationPage() {
  const navigate = useNavigate()
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const verificationStatus = useProfileStore((s) => s.verificationStatus)
  const verificationRejectReason = useProfileStore((s) => s.verificationRejectReason)
  const submitVerification = useProfileStore((s) => s.submitVerification)
  const resetVerification = useProfileStore((s) => s.resetVerification)
  const setVerificationStatus = useProfileStore((s) => s.setVerificationStatus)

  const [challengeIndex, setChallengeIndex] = useState(() =>
    Math.floor(Math.random() * DEMO_CHALLENGES.length),
  )
  const [secondsLeft, setSecondsLeft] = useState(CHALLENGE_DURATION_SECONDS)
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)

  const isFormActive = verificationStatus === 'none'
  const challenge = DEMO_CHALLENGES[challengeIndex]

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setCameraActive(false)
  }, [])

  const startCamera = useCallback(async () => {
    setCameraError(null)
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('مرورگر شما از پیش‌نمایش زنده دوربین پشتیبانی نمی‌کند.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      setCameraActive(true)
    } catch {
      setCameraError('دسترسی به دوربین داده نشد. مجوز دوربین را فعال کنید.')
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    if (isFormActive) {
      navigator.permissions
        ?.query({ name: 'camera' as PermissionName })
        .then((status) => {
          if (!cancelled && status.state === 'granted') {
            void startCamera()
          }
        })
        .catch(() => {
          // Fallback when Permissions API does not support 'camera'
        })
    }

    return () => {
      cancelled = true
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [isFormActive, startCamera])

  useEffect(() => {
    if (!isFormActive) return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setChallengeIndex((idx) => (idx + 1) % DEMO_CHALLENGES.length)
          return CHALLENGE_DURATION_SECONDS
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isFormActive])

  const handleSubmit = () => {
    stopCamera()
    submitVerification()
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/profile')}
          className="px-2 text-xs text-text-secondary"
        >
          <ArrowRight className="h-4 w-4" />
          <span>بازگشت به نمایه</span>
        </Button>
      </div>

      {verificationStatus === 'pending' ? (
        <Card className="flex flex-col items-center gap-4 px-5 py-8 text-center">
          <SuccessCheck size="lg" />

          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary-soft/55 px-3 py-1 text-xs font-bold text-primary">
            <Clock className="h-3.5 w-3.5" />
            <span>در حال بررسی توسط پشتیبانی</span>
          </span>

          <div className="space-y-1.5">
            <h2 className="text-base font-extrabold text-text-primary">
              درخواست احراز هویت ثبت شد.
            </h2>
            <p className="mx-auto max-w-xs text-xs leading-relaxed text-text-secondary">
              تصویر شما برای بررسی به تیم نظارت ارسال شد. پس از تایید، تیک آبی و جایزه گوهر به‌صورت خودکار به حسابتان اضافه می‌شود.
            </p>
          </div>

          <p className="w-full max-w-xs rounded-xl bg-surface-elevated/70 px-3 py-2 text-xs leading-relaxed text-text-muted">
            تصویر سلفی پس از بررسی بلافاصله حذف می‌شود.
          </p>

          <Button
            variant="primary"
            onClick={() => navigate('/profile')}
            className="mt-1 w-full max-w-xs"
          >
            بازگشت به حساب کاربری
          </Button>
        </Card>
      ) : verificationStatus === 'verified' ? (
        <Card className="flex flex-col items-center gap-4 px-5 py-8 text-center">
          <SuccessCheck size="lg" />

          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-bold text-sky-600 dark:text-sky-400">
            <BadgeCheck className="h-4 w-4" />
            <span>تیک آبی فعال</span>
          </span>

          <div className="space-y-1.5">
            <h2 className="text-base font-extrabold text-text-primary">
              هویت شما تایید شده است.
            </h2>
            <p className="mx-auto max-w-xs text-xs leading-relaxed text-text-secondary">
              نشان اعتماد (تیک آبی) روی نمایه شما فعال است و نیازی به ارسال مجدد تصویر ندارید.
            </p>
          </div>

          <Button
            variant="primary"
            onClick={() => navigate('/profile')}
            className="mt-1 w-full max-w-xs"
          >
            بازگشت به حساب کاربری
          </Button>
        </Card>
      ) : verificationStatus === 'rejected' ? (
        <Card className="flex flex-col items-center gap-4 px-5 py-8 text-center">
          <ErrorCross size="lg" />

          <div className="space-y-1.5">
            <h2 className="text-base font-extrabold text-text-primary">
              درخواست احراز هویت رد شد.
            </h2>
            <p className="mx-auto max-w-xs text-xs leading-relaxed text-text-secondary">
              متاسفانه تصویر ارسال‌شده تایید نشد. لطفاً با رعایت نکات زیر دوباره تلاش کنید.
            </p>
          </div>

          <div className="w-full max-w-xs rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-start text-xs leading-relaxed text-text-primary">
            <p className="font-bold text-danger">دلیل رد:</p>
            <p className="mt-0.5 text-text-secondary">
              {verificationRejectReason ??
                'نور تصویر کافی نبود یا چهره با عکس‌های نمایه هم‌خوانی نداشت.'}
            </p>
          </div>

          <Button
            variant="primary"
            onClick={() => {
              resetVerification()
              setSecondsLeft(CHALLENGE_DURATION_SECONDS)
            }}
            className="mt-1 w-full max-w-xs"
          >
            <RotateCcw className="h-4 w-4" />
            <span>ارسال مجدد تصویر</span>
          </Button>
        </Card>
      ) : (
        <>
          <div className="flex justify-center">
            <div className="relative flex h-52 w-52 items-center justify-center overflow-hidden rounded-full border-4 border-primary/80 bg-surface-elevated shadow-md sm:h-64 sm:w-64">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={cameraActive ? 'h-full w-full -scale-x-100 object-cover' : 'hidden'}
              />

              {!cameraActive && (
                <div className="flex flex-col items-center gap-3 px-5 text-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-soft text-primary sm:h-12 sm:w-12">
                    {cameraError ? (
                      <VideoOff className="h-5 w-5 text-danger sm:h-6 sm:w-6" />
                    ) : (
                      <Camera className="h-5 w-5 sm:h-6 sm:w-6" />
                    )}
                  </span>

                  <p className="text-xs leading-relaxed text-text-muted">
                    {cameraError ?? 'برای گرفتن سلفی زنده، دسترسی دوربین را فعال کنید'}
                  </p>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => void startCamera()}
                    className="rounded-full px-4 text-xs"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>روشن کردن دوربین</span>
                  </Button>
                </div>
              )}
            </div>
          </div>

          <Card className="flex flex-col gap-3 p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-extrabold text-text-primary">احراز هویت</h2>
              </div>

              <span className="inline-flex items-center gap-1 rounded-full bg-surface-elevated px-2.5 py-0.5 text-xs font-bold tabular-nums text-text-secondary">
                <Clock className="h-3 w-3 text-primary" />
                <span>{formatCountdown(secondsLeft)}</span>
              </span>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-primary/25 bg-primary-soft/40 p-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface text-2xl shadow-xs">
                {challenge.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-text-primary">{challenge.gesture}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">
                  {challenge.hint}
                </p>
              </div>
            </div>

            <ul className="space-y-1.5 text-xs text-text-secondary">
              <li>• در نور کافی و بدون عینک آفتابی یا ماسک عکس بگیرید.</li>
              <li>• چهره شما باید با عکس‌های نمایه‌تان هم‌خوانی داشته باشد.</li>
            </ul>

            <p className="rounded-xl bg-surface-elevated/80 px-3 py-2 text-xs leading-relaxed text-text-muted">
              این تصویر <span className="font-semibold text-text-primary">فقط برای تایید هویت</span> بررسی و بلافاصله حذف می‌شود و در نمایه عمومی شما نمایش داده نخواهد شد.
            </p>
          </Card>

          <ShineButton
            variant="primary"
            onClick={handleSubmit}
            className="h-12 w-full rounded-full text-sm font-bold shadow-sm"
          >
            تایید و ارسال
          </ShineButton>
        </>
      )}

      {SHOW_DEMO_TOOLS && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-dashed border-border bg-surface-elevated/40 p-2">
          {DEV_STATUS_OPTIONS.map((opt) => (
            <Button
              key={opt.id}
              type="button"
              variant={verificationStatus === opt.id ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => {
                if (opt.id !== 'none') stopCamera()
                setVerificationStatus(
                  opt.id,
                  opt.id === 'rejected'
                    ? 'نور تصویر کافی نبود و ژست دست به‌طور کامل مشخص نبود.'
                    : null,
                )
              }}
              className="h-8 rounded-xl px-2.5 text-xs"
            >
              {opt.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  )
}
