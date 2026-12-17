import { useEffect, useRef, useState } from 'react'
import { ArrowRight, BrainCircuit, Check, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { ShineButton } from '@/components/animations/shine-button'
import { GemIcon } from '@/components/icons/GemIcon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  BFI2XS_QUESTIONS,
  calculateBfi2Xs,
  DOMAIN_META,
  LIKERT_OPTIONS,
  type BfiAnswers,
  type BfiDomain,
  type LikertValue,
} from '@/features/personality/bfi2xs'
import { cn } from '@/lib/cn'
import { toPersianDigits } from '@/lib/persian'
import { useProfileStore } from '@/stores/useProfileStore'

export function PersonalityTestPage() {
  const navigate = useNavigate()
  const personalityResult = useProfileStore((s) => s.personalityResult)
  const savePersonalityResult = useProfileStore((s) => s.savePersonalityResult)

  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState<'next' | 'prev'>('next')
  const [answers, setAnswers] = useState<BfiAnswers>({})
  const [justRewarded, setJustRewarded] = useState(false)
  const [isAutoAdvancing, setIsAutoAdvancing] = useState(false)
  const advanceTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current)
      }
    }
  }, [])

  const showResults = personalityResult !== null
  const totalQuestions = BFI2XS_QUESTIONS.length
  const currentQuestion = BFI2XS_QUESTIONS[step]
  const selectedAnswer = answers[currentQuestion.id]
  const isLastStep = step === totalQuestions - 1
  const allAnswered = Object.keys(answers).length === totalQuestions

  const goToStep = (nextStep: number, dir: 'next' | 'prev') => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current)
      advanceTimerRef.current = null
    }
    setIsAutoAdvancing(false)
    setDirection(dir)
    setStep(nextStep)
  }

  const handleSelectOption = (value: LikertValue) => {
    const nextAnswers: BfiAnswers = { ...answers, [currentQuestion.id]: value }
    setAnswers(nextAnswers)

    if (!isLastStep) {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current)
      }
      setIsAutoAdvancing(true)
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null
        setIsAutoAdvancing(false)
        setDirection('next')
        setStep((prev) => Math.min(prev + 1, totalQuestions - 1))
      }, 280)
    }
  }

  const handleSubmit = () => {
    if (!allAnswered || personalityResult !== null) return
    const result = calculateBfi2Xs(answers as Record<number, LikertValue>)
    savePersonalityResult(result)
    setJustRewarded(true)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        {!personalityResult ? <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/profile')}
          className="px-2 text-xs text-text-secondary"
        >
          <ArrowRight className="h-4 w-4" />
          <span>بازگشت به پروفایل</span>
        </Button> : ''}

        {!showResults && (
          <Badge variant="primary">
            سوال {toPersianDigits(step + 1)} از {toPersianDigits(totalQuestions)}
          </Badge>
        )}
      </div>

      {showResults ? (
        <>
          <Card className="flex flex-col items-center gap-3 py-6 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <CheckCircle2 className="h-7 w-7" />
            </span>

            <div className="space-y-1">
              <p className="text-xs text-text-muted">نتیجه آزمون تیپ شخصیتی شما</p>
              <h2 className="text-lg font-extrabold text-primary">
                {personalityResult.archetypeLabel}
              </h2>
              <p className="mx-auto max-w-xs text-xs leading-relaxed text-text-secondary">
                {personalityResult.summary}
              </p>
            </div>

            {justRewarded && (
              <Badge variant="highlight" className="px-3 py-1 text-xs">
                <span>{toPersianDigits(20)}+ گوهر جایزه دریافت شد</span>
                <GemIcon size={14} />
              </Badge>
            )}
          </Card>

          <Card className="flex flex-col gap-3.5">
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-bold text-text-primary">نمودار ۵ بُعد شخصیت</h3>
            </div>

            {(Object.keys(DOMAIN_META) as BfiDomain[]).map((domain) => {
              const score = personalityResult.scores[domain]
              const meta = DOMAIN_META[domain]

              return (
                <div key={domain} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-text-primary">{meta.label}</span>
                    <span className="font-bold text-primary">{toPersianDigits(score)}٪</span>
                  </div>
                  <Progress value={score} />
                  <p className="text-xs text-text-muted">{meta.description}</p>
                </div>
              )
            })}
          </Card>

          <Button variant="primary" onClick={() => navigate('/profile')} className="w-full">
            بازگشت به پروفایل
          </Button>
        </>
      ) : (
        <>
          <Progress value={((step + 1) / totalQuestions) * 100} />

          <div className="overflow-hidden">
            <Card
              key={currentQuestion.id}
              className={cn(
                'flex flex-col gap-4 p-4 sm:p-5',
                direction === 'next' ? 'animate-slide-next' : 'animate-slide-prev',
              )}
            >
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-primary">
                  من فردی هستم که...
                </span>
                <h2 className="text-base font-extrabold leading-relaxed text-text-primary">
                  {currentQuestion.text}
                </h2>
              </div>

              <div className="flex flex-col gap-2">
                {LIKERT_OPTIONS.map((option) => {
                  const isSelected = selectedAnswer === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelectOption(option.value)}
                      className={cn(
                        'flex items-center justify-between rounded-xl border px-4 py-3 text-right text-xs font-semibold transition-all duration-150 active:scale-[0.98]',
                        isSelected
                          ? 'border-primary bg-primary-soft text-primary shadow-xs'
                          : 'border-border bg-surface-elevated/50 text-text-primary hover:bg-surface-elevated',
                      )}
                    >
                      <span>{option.label}</span>
                      <span
                        className={cn(
                          'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                          isSelected
                            ? 'border-primary bg-primary text-text-on-brand'
                            : 'border-border/80 bg-surface',
                        )}
                      >
                        {isSelected && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                    </button>
                  )
                })}
              </div>
            </Card>
          </div>

          <div className="flex items-center justify-between gap-3">
            <Button
              variant="outline"
              size="sm"
              disabled={step === 0}
              onClick={() => goToStep(Math.max(0, step - 1), 'prev')}
            >
              <ChevronRight className="h-4 w-4" />
              <span>سوال قبلی</span>
            </Button>

            {!isLastStep && selectedAnswer !== undefined && !isAutoAdvancing && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => goToStep(Math.min(totalQuestions - 1, step + 1), 'next')}
              >
                <span>سوال بعدی</span>
                <ChevronLeft className="h-4 w-4" />
              </Button>
            )}

            {isLastStep && (
              <ShineButton
                variant="primary"
                disabled={!allAnswered}
                onClick={handleSubmit}
                className="flex-1 rounded-full"
              >
                ثبت و مشاهده نتیجه
              </ShineButton>
            ) }
          </div>
        </>
      )}
    </div>
  )
}
