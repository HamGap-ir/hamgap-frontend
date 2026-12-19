import { create } from 'zustand'
import type { AppNotification } from '@/features/notifications/types'

const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    type: 'like',
    actorName: 'سارا محمدی',
    actorInitial: 'س',
    chatId: 'sara-mohammadi',
    createdAt: '۵ دقیقه پیش',
    isRead: false,
  },
  {
    id: 'notif-2',
    type: 'gift_received',
    actorName: 'نگار کریمی',
    actorInitial: 'ن',
    planDuration: '۱ ماهه',
    createdAt: '۲۵ دقیقه پیش',
    isRead: false,
  },
  {
    id: 'notif-3',
    type: 'chat_started',
    actorName: 'مهسا رضایی',
    actorInitial: 'م',
    chatId: 'ali-bayat',
    createdAt: '۲ ساعت پیش',
    isRead: false,
  },
  {
    id: 'notif-4',
    type: 'gift_unclaimed',
    actorName: 'آرش حسینی',
    planDuration: '۱ ماهه',
    createdAt: 'دیروز',
    isRead: true,
  },
  {
    id: 'notif-5',
    type: 'restriction',
    reason: 'ارسال پیام تکراری',
    duration: '۲۴ ساعت',
    createdAt: '۳ روز پیش',
    isRead: true,
  },
]

interface NotificationsState {
  items: AppNotification[]
  dismissNotification: (id: string) => void
  clearAll: () => void
  resolveAction: (id: string, statusLabel: string) => void
  markChatStarted: (id: string) => void
  toggleBlock: (id: string) => void
  resetDemo: () => void
}

export const useNotificationsStore = create<NotificationsState>((set) => ({
  items: INITIAL_NOTIFICATIONS,
  dismissNotification: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    })),
  clearAll: () => set({ items: [] }),
  resolveAction: (id, statusLabel) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, isRead: true, actionTaken: statusLabel } : item,
      ),
    })),
  markChatStarted: (id) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, isRead: true, chatStarted: true } : item,
      ),
    })),
  toggleBlock: (id) =>
    set((state) => ({
      items: state.items.map((item) => {
        if (item.id !== id) return item
        const nextBlocked = !item.isBlocked
        return {
          ...item,
          isRead: true,
          isBlocked: nextBlocked,
          actionTaken: nextBlocked ? undefined : item.actionTaken,
        }
      }),
    })),
  resetDemo: () => set({ items: INITIAL_NOTIFICATIONS }),
}))
