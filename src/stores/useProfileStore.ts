import { create } from 'zustand'
import type { BfiResult } from '@/features/personality/bfi2xs'
import { JALALI_MONTHS, jalaliAge, toJalali } from '@/lib/jalali'

export interface ProfileAttributes {
  goal: string
  orientation: string
  height: string
  weight: string
  religion: string
  diet: string
  education: string
  job: string
}

export interface UserProfileData {
  fullName: string
  publicId: string
  photos: string[]
  gender: 'male' | 'female'
  birthDate: Date | null
  birthDateLocked: boolean
  age: number | null
  birthMonth: string
  province: string
  city: string
  coords: { lat: number; lng: number } | null
  bio: string
  attributes: ProfileAttributes
}

const TERMS_STORAGE_KEY = 'hamgap:terms-accepted'

function readInitialTermsAccepted(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(TERMS_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

interface ProfileState extends UserProfileData {
  termsAccepted: boolean
  isProfileComplete: boolean
  isUnderageLocked: boolean
  gemDrawerOpen: boolean
  gemsCount: number
  subscriptionDaysLeft: number
  personalityResult: BfiResult | null
  acceptTerms: () => void
  resetTermsGate: () => void
  setProfileComplete: (value: boolean) => void
  toggleProfileComplete: () => void
  setUnderageLocked: (value: boolean) => void
  resetBirthdayGate: () => void
  setGemDrawerOpen: (open: boolean) => void
  saveProfile: (data: Partial<UserProfileData>) => void
  savePersonalityResult: (result: BfiResult) => void
  addGems: (amount: number) => void
  extendSubscription: (days: number) => void
}

export const useProfileStore = create<ProfileState>((set) => ({
  termsAccepted: readInitialTermsAccepted(),
  isProfileComplete: false,
  isUnderageLocked: false,
  gemDrawerOpen: false,
  gemsCount: 30,
  subscriptionDaysLeft: 29,
  personalityResult: null,

  fullName: 'علی بیات',
  publicId: 'ali_bayat',
  photos: [],
  gender: 'male',
  birthDate: null,
  birthDateLocked: false,
  age: 24,
  birthMonth: 'خرداد',
  province: 'تهران',
  city: 'تهران',
  coords: null,
  bio: 'علاقه‌مند به طراحی محصول، کافه‌گردی، کتاب‌های روانشناسی و گفتگوهای عمیق و بدون قضاوت.',
  attributes: {
    goal: 'آشنایی جدی',
    orientation: 'دگرجنس‌گرا',
    height: '۱۷۸',
    weight: '۷۴',
    religion: 'اسلام',
    diet: 'همه‌چیزخوار',
    education: 'کارشناسی نرم‌افزار',
    job: 'توسعه‌دهنده فرانت‌اند',
  },

  acceptTerms: () => {
    try {
      window.localStorage.setItem(TERMS_STORAGE_KEY, '1')
    } catch {
      // ignore storage quota errors
    }
    set({ termsAccepted: true })
  },
  resetTermsGate: () => {
    try {
      window.localStorage.removeItem(TERMS_STORAGE_KEY)
    } catch {
      // ignore storage errors
    }
    set({ termsAccepted: false })
  },
  setProfileComplete: (value) => set({ isProfileComplete: value }),
  toggleProfileComplete: () =>
    set((state) => ({ isProfileComplete: !state.isProfileComplete })),
  setUnderageLocked: (value) => set({ isUnderageLocked: value }),
  resetBirthdayGate: () =>
    set({
      isUnderageLocked: false,
      birthDate: null,
      birthDateLocked: false,
    }),
  setGemDrawerOpen: (open) => set({ gemDrawerOpen: open }),
  saveProfile: (data) =>
    set((state) => {
      const nextBirthDate =
        data.birthDate !== undefined ? data.birthDate : state.birthDate
      const computedAge = nextBirthDate ? jalaliAge(nextBirthDate) : state.age
      const computedMonth = nextBirthDate
        ? JALALI_MONTHS[toJalali(nextBirthDate).jm - 1] ?? state.birthMonth
        : state.birthMonth

      // TODO(owner): grant profile completion reward server-side
      const completionBonus = !state.isProfileComplete && data.birthDate === undefined ? 30 : 0

      return {
        ...state,
        ...data,
        gemsCount: state.gemsCount + completionBonus,
        birthDate: nextBirthDate,
        birthDateLocked: state.birthDateLocked || Boolean(nextBirthDate),
        age: computedAge,
        birthMonth: computedMonth,
        isProfileComplete: true,
      }
    }),
  savePersonalityResult: (result) =>
    set((state) => ({
      personalityResult: result,
      gemsCount: state.personalityResult === null ? state.gemsCount + 20 : state.gemsCount,
    })),
  addGems: (amount) =>
    set((state) => ({ gemsCount: state.gemsCount + amount })),
  extendSubscription: (days) =>
    set((state) => ({ subscriptionDaysLeft: state.subscriptionDaysLeft + days })),
}))
