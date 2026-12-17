import { create } from 'zustand'

export interface LikeProfile {
  id: string
  chatId: string
  name: string
  initials: string
  age: number
  city: string
  bio: string
  isPremium?: boolean
  isVerified?: boolean
  status: 'pending' | 'accepted'
}

const INITIAL_LIKES: LikeProfile[] = [
  {
    id: 'rec-1',
    chatId: 'sara-mohammadi',
    name: 'سارا محمدی',
    initials: 'سم',
    age: 25,
    city: 'تهران',
    bio: 'علاقه‌مند به کتاب، پیاده‌روی عصرگاهی و گفتگوهای آرام و واقعی.',
    isPremium: true,
    isVerified: true,
    status: 'pending',
  },
  {
    id: 'rec-2',
    chatId: 'ali-bayat',
    name: 'علی بیات',
    initials: 'AB',
    age: 28,
    city: 'تهران',
    bio: 'طراحی مینیمال، قهوه دمی و موسیقی آرام.',
    isVerified: true,
    status: 'pending',
  },
]

interface LikesState {
  likes: LikeProfile[]
  acceptLike: (id: string) => void
  rejectLike: (id: string) => void
}

export const useLikesStore = create<LikesState>((set) => ({
  likes: INITIAL_LIKES,
  acceptLike: (id) =>
    set((state) => ({
      likes: state.likes.map((item) =>
        item.id === id ? { ...item, status: 'accepted' } : item,
      ),
    })),
  rejectLike: (id) =>
    set((state) => ({
      likes: state.likes.filter((item) => item.id !== id),
    })),
}))
