import { create } from 'zustand'
import type { BfiResult } from '@/features/personality/bfi2xs'
import { JALALI_MONTHS, toJalali } from '@/lib/jalali'
import { jalaliAge } from '@/components/ui/birthday-picker'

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

interface ProfileState extends UserProfileData {
  isProfileComplete: boolean
  isUnderageLocked: boolean
  gemDrawerOpen: boolean
  gemsCount: number
  subscriptionDaysLeft: number
  personalityResult: BfiResult | null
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
  isProfileComplete: false,
  isUnderageLocked: false,
  gemDrawerOpen: false,
  gemsCount: 30,
  subscriptionDaysLeft: 29,
  personalityResult: null,

  fullName: 'علی بیات',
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

      return {
        ...state,
        ...data,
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
