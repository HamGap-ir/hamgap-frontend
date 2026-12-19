export type NotificationType =
  | 'like'
  | 'gift_received'
  | 'gift_unclaimed'
  | 'restriction'
  | 'chat_started'

interface NotificationBase {
  id: string
  type: NotificationType
  createdAt: string
  isRead: boolean
  isBlocked?: boolean
  actionTaken?: string
  chatId?: string
  chatStarted?: boolean
}

export interface LikeNotification extends NotificationBase {
  type: 'like'
  actorName: string
  actorInitial: string
}

export interface GiftReceivedNotification extends NotificationBase {
  type: 'gift_received'
  actorName: string
  actorInitial: string
  planDuration: string
}

export interface GiftUnclaimedNotification extends NotificationBase {
  type: 'gift_unclaimed'
  actorName: string
  planDuration: string
}

export interface RestrictionNotification extends NotificationBase {
  type: 'restriction'
  reason: string
  duration: string
}

export interface ChatStartedNotification extends NotificationBase {
  type: 'chat_started'
  actorName: string
  actorInitial: string
}

/**
 * Discriminated union covering every notification state in HamGap.
 * Narrowing on `notification.type` guarantees exhaustive, type-safe rendering.
 */
export type AppNotification =
  | LikeNotification
  | GiftReceivedNotification
  | GiftUnclaimedNotification
  | RestrictionNotification
  | ChatStartedNotification
