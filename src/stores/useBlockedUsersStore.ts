import { create } from 'zustand'

export interface BlockedUser {
  id: string
  name: string
  publicId?: string
  blockedAtLabel: string
}

interface BlockedUsersState {
  blockedUsers: BlockedUser[]
  blockUser: (user: Omit<BlockedUser, 'blockedAtLabel'>) => void
  unblockUser: (id: string) => void
  unblockByName: (name: string) => void
}

const INITIAL_BLOCKED_USERS: BlockedUser[] = [
  {
    id: 'blocked-1',
    name: 'امیرحسین خادمی',
    publicId: 'amir_kh',
    blockedAtLabel: '۲ روز پیش',
  },
  {
    id: 'blocked-2',
    name: 'سارا محمدی',
    publicId: 'sara_m',
    blockedAtLabel: 'هفته گذشته',
  },
]

export const useBlockedUsersStore = create<BlockedUsersState>((set) => ({
  blockedUsers: INITIAL_BLOCKED_USERS,
  blockUser: (user) =>
    set((state) => {
      if (state.blockedUsers.some((u) => u.id === user.id || u.name === user.name)) {
        return state
      }
      return {
        blockedUsers: [
          { ...user, blockedAtLabel: 'امروز' },
          ...state.blockedUsers,
        ],
      }
    }),
  unblockUser: (id) =>
    set((state) => ({
      blockedUsers: state.blockedUsers.filter((u) => u.id !== id),
    })),
  unblockByName: (name) =>
    set((state) => ({
      blockedUsers: state.blockedUsers.filter((u) => u.name !== name),
    })),
}))
