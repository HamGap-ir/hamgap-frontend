import { lazy } from 'react'

export const BirthdayGatePage = lazy(() =>
  import('@/features/onboarding/BirthdayGatePage').then((m) => ({
    default: m.BirthdayGatePage,
  })),
)
export const ProfilePage = lazy(() =>
  import('@/features/profile/ProfilePage').then((m) => ({
    default: m.ProfilePage,
  })),
)
export const ProfileEditPage = lazy(() =>
  import('@/features/profile/ProfileEditPage').then((m) => ({
    default: m.ProfileEditPage,
  })),
)
export const VerificationPage = lazy(() =>
  import('@/features/verification/VerificationPage').then((m) => ({
    default: m.VerificationPage,
  })),
)
export const PersonalityTestPage = lazy(() =>
  import('@/features/personality/PersonalityTestPage').then((m) => ({
    default: m.PersonalityTestPage,
  })),
)
export const NotificationsPage = lazy(() =>
  import('@/features/notifications/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  })),
)
export const SubscriptionPage = lazy(() =>
  import('@/features/subscription/SubscriptionPage').then((m) => ({
    default: m.SubscriptionPage,
  })),
)
export const ChatsPage = lazy(() =>
  import('@/features/chats/ChatsPage').then((m) => ({
    default: m.ChatsPage,
  })),
)
export const ChatRoomPage = lazy(() =>
  import('@/features/chats/ChatRoomPage').then((m) => ({
    default: m.ChatRoomPage,
  })),
)
export const ChatPeerProfilePage = lazy(() =>
  import('@/features/chats/ChatPeerProfilePage').then((m) => ({
    default: m.ChatPeerProfilePage,
  })),
)
export const ExplorePage = lazy(() =>
  import('@/features/explore/ExplorePage').then((m) => ({
    default: m.ExplorePage,
  })),
)
