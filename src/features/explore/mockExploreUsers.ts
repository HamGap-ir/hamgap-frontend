export interface ExploreTrait {
  label: string
  icon: 'leaf' | 'target' | 'graduation' | 'briefcase'
}

export interface ExploreAttributes {
  goal?: string
  orientation?: string
  height?: string
  weight?: string
  religion?: string
  diet?: string
  education?: string
  job?: string
}

export interface ExplorePersonality {
  openness: number
  conscientiousness: number
  extraversion: number
  agreeableness: number
  emotionality: number
}

export interface ExploreCandidate {
  id: string
  gender: 'boy' | 'girl'
  name: string
  initials: string
  age: number
  birthDateLabel: string
  daysUntilBirthday: number
  province: string
  city: string
  bio: string
  isVerified?: boolean
  isPremium?: boolean
  photos?: string[]
  traits: ExploreTrait[]
  attributes: ExploreAttributes
  personality: ExplorePersonality
}

export const MOCK_EXPLORE_CANDIDATES: readonly ExploreCandidate[] = [
  {
    id: 'exp-b1',
    gender: 'boy',
    name: 'امیر مهدی صالحی',
    initials: 'AG',
    age: 30,
    birthDateLabel: '۲۸ خرداد ۱۳۷۵',
    daysUntilBirthday: 29,
    province: 'تهران',
    city: 'تهران',
    bio: 'علاقه‌مند به طراحی مینیمال، کافه‌گردی، موسیقی آرام و گفتگوهای عمیق درباره زندگی و تکنولوژی.',
    isVerified: true,
    isPremium: true,
    photos: ['/avatar-male.jpg', '/avatar-female.jpg'],
    traits: [
      { label: 'همه‌چیزخوار', icon: 'leaf' },
      { label: 'آشنایی جدی', icon: 'target' },
      { label: 'طراح محصول', icon: 'briefcase' },
    ],
    attributes: {
      goal: 'آشنایی جدی',
      orientation: 'دگرجنس‌گرا',
      height: '۱۷۸',
      weight: '۷۴',
      religion: 'اسلام',
      diet: 'همه‌چیزخوار',
      education: 'کارشناسی نرم‌افزار',
      job: 'طراح محصول',
    },
    personality: {
      openness: 85,
      conscientiousness: 72,
      extraversion: 48,
      agreeableness: 78,
      emotionality: 35,
    },
  },
  {
    id: 'exp-b2',
    gender: 'boy',
    name: 'کیارش رضایی',
    initials: 'کر',
    age: 26,
    birthDateLabel: '۱۲ آبان ۱۳۷۹',
    daysUntilBirthday: 142,
    province: 'فارس',
    city: 'شیراز',
    bio: 'عاشق عکاسی، کوهنوردی آخر هفته و کتاب‌های رمان. دنبال یک هم‌صحبت خوش‌انرژی و صادق.',
    isVerified: true,
    isPremium: false,
    traits: [
      { label: 'همه‌چیزخوار', icon: 'leaf' },
      { label: 'دوستی و هم‌صحبتی', icon: 'target' },
      { label: 'کارشناسی معماری', icon: 'graduation' },
    ],
    attributes: {
      goal: 'دوستی و هم‌صحبتی',
      orientation: 'دگرجنس‌گرا',
      height: '۱۸۲',
      weight: '۷۸',
      diet: 'همه‌چیزخوار',
      education: 'کارشناسی معماری',
      job: 'عکاس و معمار',
    },
    personality: {
      openness: 80,
      conscientiousness: 65,
      extraversion: 74,
      agreeableness: 82,
      emotionality: 40,
    },
  },
  {
    id: 'exp-b3',
    gender: 'boy',
    name: 'آرش حسینی',
    initials: 'آح',
    age: 28,
    birthDateLabel: '۵ فروردین ۱۳۷۷',
    daysUntilBirthday: 64,
    province: 'اصفهان',
    city: 'اصفهان',
    bio: 'برنامه‌نویس، طرفدار سینما و دوچرخه‌سواری. از گپ‌های صمیمی و بدون قضاوت لذت می‌برم.',
    isVerified: false,
    isPremium: true,
    traits: [
      { label: 'گیاه‌خوار', icon: 'leaf' },
      { label: 'گفتگو و تبادل نظر', icon: 'target' },
      { label: 'مهندس نرم‌افزار', icon: 'briefcase' },
    ],
    attributes: {
      goal: 'گفتگو و تبادل نظر',
      orientation: 'دگرجنس‌گرا',
      height: '۱۷۶',
      weight: '۷۰',
      diet: 'گیاه‌خوار',
      education: 'کارشناسی ارشد کامپیوتر',
      job: 'مهندس نرم‌افزار',
    },
    personality: {
      openness: 88,
      conscientiousness: 79,
      extraversion: 52,
      agreeableness: 74,
      emotionality: 32,
    },
  },
  {
    id: 'exp-g1',
    gender: 'girl',
    name: 'نگار کریمی',
    initials: 'نک',
    age: 25,
    birthDateLabel: '۱۹ دی ۱۳۸۰',
    daysUntilBirthday: 18,
    province: 'تهران',
    city: 'تهران',
    bio: 'گرافیست و علاقه‌مند به نقاشی، کافه و پادکست‌های روانشناسی. دنبال آشنایی با آدم‌های خوش‌فکر.',
    isVerified: true,
    isPremium: true,
    photos: ['/avatar-male.jpg', '/avatar-female.jpg'],
    traits: [
      { label: 'گیاه‌خوار', icon: 'leaf' },
      { label: 'آشنایی جدی', icon: 'target' },
      { label: 'طراح گرافیک', icon: 'briefcase' },
    ],
    attributes: {
      goal: 'آشنایی جدی',
      orientation: 'دگرجنس‌گرا',
      height: '۱۶۵',
      weight: '۵۶',
      religion: 'اسلام',
      diet: 'گیاه‌خوار',
      education: 'کارشناسی گرافیک',
      job: 'طراح گرافیک',
    },
    personality: {
      openness: 90,
      conscientiousness: 70,
      extraversion: 60,
      agreeableness: 84,
      emotionality: 45,
    },
  },
  {
    id: 'exp-g2',
    gender: 'girl',
    name: 'مهسا رضایی',
    initials: 'مر',
    age: 23,
    birthDateLabel: '۷ مرداد ۱۳۸۲',
    daysUntilBirthday: 95,
    province: 'خراسان رضوی',
    city: 'مشهد',
    bio: 'دانشجوی ارشد روانشناسی، عاشق کتاب‌خوانی و سفرهای کوتاه طبیعت‌گردی.',
    isVerified: true,
    isPremium: false,
    traits: [
      { label: 'همه‌چیزخوار', icon: 'leaf' },
      { label: 'دوستی و هم‌صحبتی', icon: 'target' },
      { label: 'کارشناسی ارشد', icon: 'graduation' },
    ],
    attributes: {
      goal: 'دوستی و هم‌صحبتی',
      orientation: 'دگرجنس‌گرا',
      height: '۱۶۸',
      weight: '۵۸',
      diet: 'همه‌چیزخوار',
      education: 'کارشناسی ارشد روانشناسی',
      job: 'دانشجو و پژوهشگر',
    },
    personality: {
      openness: 82,
      conscientiousness: 76,
      extraversion: 68,
      agreeableness: 88,
      emotionality: 42,
    },
  },
  {
    id: 'exp-g3',
    gender: 'girl',
    name: 'سارا محمدی',
    initials: 'سم',
    age: 27,
    birthDateLabel: '۲۳ بهمن ۱۳۷۸',
    daysUntilBirthday: 51,
    province: 'آذربایجان شرقی',
    city: 'تبریز',
    bio: 'علاقه‌مند به موسیقی کلاسیک، آشپزی سالم و فیلم‌های درام. همیشه پایه یک گفتگوی خوب.',
    isVerified: false,
    isPremium: true,
    traits: [
      { label: 'وگان', icon: 'leaf' },
      { label: 'آشنایی جدی', icon: 'target' },
      { label: 'مترجم زبان', icon: 'briefcase' },
    ],
    attributes: {
      goal: 'آشنایی جدی',
      orientation: 'دگرجنس‌گرا',
      height: '۱۶۳',
      weight: '۵۴',
      diet: 'وگان',
      education: 'کارشناسی ادبیات انگلیسی',
      job: 'مترجم زبان',
    },
    personality: {
      openness: 86,
      conscientiousness: 81,
      extraversion: 55,
      agreeableness: 80,
      emotionality: 38,
    },
  },
]
