import { create } from 'zustand'
import type { BfiResult } from '@/features/personality/bfi2xs'

interface ProfileState {
  isProfileComplete: boolean
  gemsCount: number
  personalityResult: BfiResult | null
  setProfileComplete: (value: boolean) => void
  toggleProfileComplete: () => void
  savePersonalityResult: (result: BfiResult) => void
}

export const useProfileStore = create<ProfileState>((set) => ({
  isProfileComplete: false,
  gemsCount: 0,
  personalityResult: null,
  setProfileComplete: (value) => set({ isProfileComplete: value }),
  toggleProfileComplete: () =>
    set((state) => ({ isProfileComplete: !state.isProfileComplete })),
  savePersonalityResult: (result) =>
    set((state) => ({
      personalityResult: result,
      gemsCount: state.personalityResult === null ? state.gemsCount + 20 : state.gemsCount,
    })),
}))
