export type LikertValue = 1 | 2 | 3 | 4 | 5

export type BfiDomain =
  | 'extraversion'
  | 'agreeableness'
  | 'conscientiousness'
  | 'emotionalStability'
  | 'openMindedness'

export type BfiAnswers = Partial<Record<number, LikertValue>>
export type BfiScores = Record<BfiDomain, number>

export interface BfiQuestion {
  id: number
  text: string
  domain: BfiDomain
  reversed: boolean
}

export interface BfiResult {
  scores: BfiScores
  archetypeLabel: string
  summary: string
  rawAnswers: Record<number, LikertValue>
}

export const LIKERT_OPTIONS: readonly { value: LikertValue; label: string }[] = [
  { value: 5, label: 'کاملاً موافقم' },
  { value: 4, label: 'تا حدی موافقم' },
  { value: 3, label: 'خنثی / نظری ندارم' },
  { value: 2, label: 'تا حدی مخالفم' },
  { value: 1, label: 'کاملاً مخالفم' },
] as const

export const DOMAIN_META: Record<BfiDomain, { label: string; description: string }> = {
  extraversion: {
    label: 'برون‌گرایی',
    description: 'انرژی اجتماعی، صمیمیت در جمع و پویایی در ارتباطات',
  },
  agreeableness: {
    label: 'سازگاری و همدلی',
    description: 'مهربانی، خوش‌بینی و درک متقابل در رابطه',
  },
  conscientiousness: {
    label: 'وظیفه‌شناسی',
    description: 'نظم، قابل‌اعتماد بودن و پایبندی به قول و قرار',
  },
  emotionalStability: {
    label: 'ثبات هیجانی',
    description: 'آرامش درونی و مدیریت استرس در شرایط چالش‌برانگیز',
  },
  openMindedness: {
    label: 'گشودگی به تجربه',
    description: 'خلاقیت، کنجکاوی فکری و علاقه به هنر و ایده‌های تازه',
  },
}

/**
 * Official 15-item BFI-2-XS (Soto & John, 2017).
 * Note: For positive "emotionalStability" display, Negative Emotionality keying is inverted (4R, 9R, 14).
 */
export const BFI2XS_QUESTIONS: readonly BfiQuestion[] = [
  { id: 1, text: 'معمولاً کم‌حرف و ساکت هستم.', domain: 'extraversion', reversed: true },
  { id: 2, text: 'دلسوز هستم و قلب مهربانی دارم.', domain: 'agreeableness', reversed: false },
  { id: 3, text: 'گاهی بی‌نظم و نامرتب هستم.', domain: 'conscientiousness', reversed: true },
  { id: 4, text: 'خیلی زیاد نگران مسائل مختلف می‌شوم.', domain: 'emotionalStability', reversed: true },
  { id: 5, text: 'به هنر، موسیقی یا ادبیات علاقه زیادی دارم.', domain: 'openMindedness', reversed: false },
  { id: 6, text: 'در جمع‌ها نقش رهبر و پیش‌قدم را می‌گیرم.', domain: 'extraversion', reversed: false },
  { id: 7, text: 'گاهی ممکن است با دیگران تند و بی‌ملاحظه برخورد کنم.', domain: 'agreeableness', reversed: true },
  { id: 8, text: 'برای شروع کردن کارها به سختی دست‌به‌کار می‌شوم.', domain: 'conscientiousness', reversed: true },
  { id: 9, text: 'تمایل دارم زود دلسرد یا غمگین شوم.', domain: 'emotionalStability', reversed: true },
  { id: 10, text: 'علاقه زیادی به ایده‌های انتزاعی و فلسفی ندارم.', domain: 'openMindedness', reversed: true },
  { id: 11, text: 'پر از انرژی و سرزندگی هستم.', domain: 'extraversion', reversed: false },
  { id: 12, text: 'همیشه بهترین برداشت و حسن‌نیت را نسبت به آدم‌ها دارم.', domain: 'agreeableness', reversed: false },
  { id: 13, text: 'قابل اعتماد هستم و همیشه می‌شود روی من حساب کرد.', domain: 'conscientiousness', reversed: false },
  { id: 14, text: 'از نظر عاطفی باثبات هستم و به‌سختی به‌هم می‌ریزم.', domain: 'emotionalStability', reversed: false },
  { id: 15, text: 'ایده‌های نو و خلاقانه به ذهنم می‌رسد.', domain: 'openMindedness', reversed: false },
] as const

const ARCHETYPE_BY_TOP_DOMAIN: Record<BfiDomain, { label: string; summary: string }> = {
  extraversion: {
    label: 'اجتماعی و پرانرژی',
    summary: 'از گفتگوهای زنده، آشنایی با آدم‌های جدید و ساختن لحظات شاد لذت می‌برید.',
  },
  agreeableness: {
    label: 'همدل و صمیمی',
    summary: 'مهربانی، درک متقابل و احترام در رابطه برایتان اولویت اصلی است.',
  },
  conscientiousness: {
    label: 'متعهد و قابل‌اعتماد',
    summary: 'در دوستی و رابطه فردی باثبات، مسئولیت‌پذیر و پایبند به قول‌هایتان هستید.',
  },
  emotionalStability: {
    label: 'آرام و متعادل',
    summary: 'حضور آرامش‌بخش شما باعث امنیت خاطر و گفتگوی بدون تنش در رابطه می‌شود.',
  },
  openMindedness: {
    label: 'خلّاق و کنجکاو',
    summary: 'به تجربه‌های تازه، هنر و گفتگوهای عمیق و متفاوت علاقه دارید.',
  },
}

export function calculateBfi2Xs(answers: Record<number, LikertValue>): BfiResult {
  const totals: Record<BfiDomain, number> = {
    extraversion: 0,
    agreeableness: 0,
    conscientiousness: 0,
    emotionalStability: 0,
    openMindedness: 0,
  }

  for (const q of BFI2XS_QUESTIONS) {
    const raw = answers[q.id] ?? 3
    const scored = q.reversed ? 6 - raw : raw
    totals[q.domain] += scored
  }

  // Each domain has 3 items (min sum = 3, max sum = 15) -> normalize to 0..100%
  const toPercent = (sum: number) => Math.round(((sum - 3) / 12) * 100)

  const scores: BfiScores = {
    extraversion: toPercent(totals.extraversion),
    agreeableness: toPercent(totals.agreeableness),
    conscientiousness: toPercent(totals.conscientiousness),
    emotionalStability: toPercent(totals.emotionalStability),
    openMindedness: toPercent(totals.openMindedness),
  }

  const topDomain = (Object.keys(scores) as BfiDomain[]).reduce((best, current) =>
    scores[current] > scores[best] ? current : best,
  )

  return {
    scores,
    archetypeLabel: ARCHETYPE_BY_TOP_DOMAIN[topDomain].label,
    summary: ARCHETYPE_BY_TOP_DOMAIN[topDomain].summary,
    rawAnswers: answers,
  }
}
