import { create } from 'zustand'
import type { BfiResult } from '@/features/personality/bfi2xs'

interface ProfileState {
  isProfileComplete: boolean
  gemsCount: number
  subscriptionDaysLeft: number
  personalityResult: BfiResult | null
  setProfileComplete: (value: boolean) => void
  toggleProfileComplete: () => void
  savePersonalityResult: (result: BfiResult) => void
  addGems: (amount: number) => void
  extendSubscription: (days: number) => void
}

export const useProfileStore = create<ProfileState>((set) => ({
  isProfileComplete: false,
  gemsCount: 30,
  subscriptionDaysLeft: 29,
  personalityResult: null,
  setProfileComplete: (value) => set({ isProfileComplete: value }),
  toggleProfileComplete: () =>
    set((state) => ({ isProfileComplete: !state.isProfileComplete })),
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
