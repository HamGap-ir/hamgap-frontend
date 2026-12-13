import { Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import {
  BirthdayGatePage,
  ChatPeerProfilePage,
  ChatRoomPage,
  ChatsPage,
  ExplorePage,
  NotificationsPage,
  PersonalityTestPage,
  ProfileEditPage,
  ProfilePage,
  SubscriptionPage,
  VerificationPage,
} from '@/app/lazyPages'
import { NotFoundPage } from '@/app/NotFoundPage'
import { RouteErrorPage } from '@/app/RouteErrorPage'
import { AppShell } from '@/components/layout/AppShell'
import { Spinner } from '@/components/ui/spinner'

function withSuspense(node: ReactNode) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100dvh-9rem)] w-full items-center justify-center md:min-h-[calc(100dvh-3.5rem)]">
          <Spinner size="lg" className="m-auto" />
        </div>
      }
    >
      {node}
    </Suspense>
  )
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        index: true,
        element: <Navigate to="/profile" replace />,
      },
      {
        path: 'onboarding/birthday',
        element: withSuspense(<BirthdayGatePage />),
      },
      {
        path: 'profile',
        element: withSuspense(<ProfilePage />),
      },
      {
        path: 'profile/edit',
        element: withSuspense(<ProfileEditPage />),
      },
      {
        path: 'profile/verify',
        element: withSuspense(<VerificationPage />),
      },
      {
        path: 'profile/personality-test',
        element: withSuspense(<PersonalityTestPage />),
      },
      {
        path: 'notifications',
        element: withSuspense(<NotificationsPage />),
      },
      {
        path: 'subscription',
        element: withSuspense(<SubscriptionPage />),
      },
      {
        path: 'chats',
        element: withSuspense(<ChatsPage />),
      },
      {
        path: 'chats/:chatId',
        element: withSuspense(<ChatRoomPage />),
      },
      {
        path: 'chats/:chatId/profile',
        element: withSuspense(<ChatPeerProfilePage />),
      },
      {
        path: 'explore',
        element: withSuspense(<ExplorePage />),
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
])
