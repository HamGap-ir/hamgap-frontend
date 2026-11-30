import type { LucideIcon } from 'lucide-react'
import { Bell, Compass, Crown, MessageCircle, User } from 'lucide-react'

export interface NavItem {
  id: 'profile' | 'notifications' | 'subscription' | 'chats' | 'explore'
  label: string
  path: string
  icon: LucideIcon
  isFeatured?: boolean
  badgeCount?: number
}

/**
 * Single Source of Truth for the 5 primary app sections (ordered right-to-left).
 * Shared between Mobile BottomNav and Desktop RTL Sidebar.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  {
    id: 'profile',
    label: 'حساب کاربری',
    path: '/profile',
    icon: User,
  },
  {
    id: 'notifications',
    label: 'اعلان‌ها',
    path: '/notifications',
    icon: Bell,
    badgeCount: 3,
  },
  {
    id: 'subscription',
    label: 'اشتراک',
    path: '/subscription',
    icon: Crown,
    isFeatured: true,
  },
  {
    id: 'chats',
    label: 'گفتگوها',
    path: '/chats',
    icon: MessageCircle,
    badgeCount: 2,
  },
  {
    id: 'explore',
    label: 'کاوش',
    path: '/explore',
    icon: Compass,
  },
] as const
