import { Suspense, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import {
  AccountRestrictedPage,
  BirthdayGatePage,
  BlockedUsersPage,
  ChatPeerProfilePage,
  ChatRoomPage,
  ChatsPage,
  ExplorePage,
  LikesPage,
  NotificationsPage,
  PaymentCheckoutPage,
  PaymentResultPage,
  PersonalityTestPage,
  ProfileEditPage,
  ProfilePage,
  SettingsPage,
  SubscriptionPage,
  VerificationPage,
} from '@/app/lazyPages'
import { NotFoundPage } from '@/app/NotFoundPage'
import { RouteErrorPage } from '@/app/RouteErrorPage'
import { AppRoot } from '@/app/AppRoot'
import { Spinner } from '@/components/ui/spinner'

function withSuspense(node: ReactNode) {
  return (
    <Suspense
      fallback={
        typeof document !== 'undefined'
          ? createPortal(
              <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center md:ps-[var(--desktop-sidebar-offset)]">
                <Spinner size="lg" />
              </div>,
              document.body,
            )
          : null
      }
    >
      {node}
    </Suspense>
  )
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppRoot />,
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
        path: 'likes',
        element: withSuspense(<LikesPage />),
      },
      {
        path: 'settings',
        element: withSuspense(<SettingsPage />),
      },
      {
        path: 'settings/blocked',
        element: withSuspense(<BlockedUsersPage />),
      },
      {
        path: 'payment/checkout',
        element: withSuspense(<PaymentCheckoutPage />),
      },
      {
        path: 'payment/result',
        element: withSuspense(<PaymentResultPage />),
      },
      {
        path: 'account/restricted',
        element: withSuspense(<AccountRestrictedPage />),
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
])
