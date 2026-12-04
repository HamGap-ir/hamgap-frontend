import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { ChatsPage } from '@/features/chats/ChatsPage'
import { ChatRoomPage } from '@/features/chats/ChatRoomPage'
import { ExplorePage } from '@/features/explore/ExplorePage'
import { NotificationsPage } from '@/features/notifications/NotificationsPage'
import { PersonalityTestPage } from '@/features/personality/PersonalityTestPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { SubscriptionPage } from '@/features/subscription/SubscriptionPage'
import { VerificationPage } from '@/features/verification/VerificationPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        index: true,
        element: <Navigate to="/profile" replace />,
      },
      {
        path: 'profile',
        element: <ProfilePage />,
      },
      {
        path: 'profile/verify',
        element: <VerificationPage />,
      },
      {
        path: 'profile/personality-test',
        element: <PersonalityTestPage />,
      },
      {
        path: 'notifications',
        element: <NotificationsPage />,
      },
      {
        path: 'subscription',
        element: <SubscriptionPage />,
      },
      {
        path: 'chats',
        element: <ChatsPage />,
      },
      {
        path: 'chats/:chatId',
        element: <ChatRoomPage />,
      },
      {
        path: 'explore',
        element: <ExplorePage />,
      },
    ],
  },
])
