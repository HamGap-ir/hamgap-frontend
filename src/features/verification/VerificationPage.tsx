import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Camera, CheckCircle2, Clock, VideoOff } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ShineButton } from '@/components/animations/shine-button'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { toPersianDigits } from '@/lib/persian'

const CHALLENGE_DURATION_SECONDS = 180

const DEMO_CHALLENGES = [
  'علامت پیروزی (عدد ۲ ✌️) را کنار صورت خود بگیرید و مستقیم به دوربین نگاه کنید.',
  'انگشت شست بالا (👍) را طوری کنار صورت نگه دارید که چهره و دستتان واضح باشد.',
  'کف دست باز (🖐️) خود را کنار گونه‌تان قرار دهید و مستقیم به دوربین نگاه کنید.',
  'علامت تایید (👌) را کنار صورت خود نگه دارید تا چهره و دستتان در قاب مشخص باشد.',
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
            <div className="relative flex h-64 w-64 items-center justify-center overflow-hidden rounded-full border-4 border-primary/80 bg-surface-elevated shadow-md">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={cameraActive ? 'h-full w-full -scale-x-100 object-cover' : 'hidden'}
              />

              {!cameraActive && (
                <div className="flex flex-col items-center gap-3 px-6 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
                    {cameraError ? (
                      <VideoOff className="h-6 w-6 text-danger" />
                    ) : (
                      <Camera className="h-6 w-6" />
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

          <Card className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-text-primary">راهنمای احراز هویت</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-elevated px-2.5 py-0.5 text-[11px] font-bold text-text-secondary">
                <Clock className="h-3 w-3 text-primary" />
                <span>{formatCountdown(secondsLeft)}</span>
              </span>
            </div>

            <p className="text-xs leading-6 text-text-primary">
              {DEMO_CHALLENGES[challengeIndex]}
            </p>

            <p className="text-[11px] leading-relaxed text-text-secondary">
              لطفاً در نور کافی و بدون عینک آفتابی یا ماسک عکس بگیرید تا چهره‌تان با عکس پروفایل قابل مقایسه باشد.
            </p>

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
