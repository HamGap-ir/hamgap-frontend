import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Camera, CheckCircle2, Clock, ShieldCheck, VideoOff } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ShineButton } from '@/components/animations/shine-button'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { toPersianDigits } from '@/lib/persian'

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

  const [challengeIndex, setChallengeIndex] = useState(() =>
    Math.floor(Math.random() * DEMO_CHALLENGES.length),
  )
  const [secondsLeft, setSecondsLeft] = useState(CHALLENGE_DURATION_SECONDS)
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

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

    return () => {
      cancelled = true
      streamRef.current?.getTracks().forEach((track) => track.stop())
    }
  }, [startCamera])

  useEffect(() => {
    if (submitted) return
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
  }, [submitted])

  const handleSubmit = () => {
    stopCamera()
    setSubmitted(true)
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
          <span>بازگشت به پروفایل</span>
        </Button>
      </div>

      {submitted ? (
        <Card className="flex flex-col items-center gap-4 py-10 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-primary">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <div className="space-y-1.5">
            <h2 className="text-base font-extrabold text-text-primary">
              تصویر احراز هویت ارسال شد
            </h2>
            <p className="mx-auto max-w-xs text-xs leading-relaxed text-text-secondary">
              تصویر شما جهت بررسی به تیم نظارت ارسال شد و پس از تایید، نشان اعتماد و جایزه گوهر به حسابتان اضافه می‌شود.
            </p>
          </div>
          <Button variant="primary" onClick={() => navigate('/profile')} className="mt-2">
            بازگشت به حساب کاربری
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

                  <p className="text-[11px] leading-relaxed text-text-muted">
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

              <span className="inline-flex items-center gap-1 rounded-full bg-surface-elevated px-2.5 py-0.5 text-[11px] font-bold text-text-secondary">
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
                <p className="mt-0.5 text-[11px] leading-relaxed text-text-secondary">
                  {challenge.hint}
                </p>
              </div>
            </div>

            <ul className="space-y-1.5 text-xs text-text-secondary">
              <li>• در نور کافی و بدون عینک آفتابی یا ماسک عکس بگیرید.</li>
              <li>• چهره شما باید با عکس‌های پروفایلتان هم‌خوانی داشته باشد.</li>
            </ul>

            <p className="rounded-xl bg-surface-elevated/80 px-3 py-2 text-[11px] leading-relaxed text-text-muted">
              این تصویر <span className="font-semibold text-text-primary">فقط برای تایید هویت</span> بررسی و بلافاصله حذف می‌شود و در پروفایل عمومی شما نمایش داده نخواهد شد.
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
    </div>
  )
}
