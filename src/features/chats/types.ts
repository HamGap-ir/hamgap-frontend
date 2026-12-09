export interface MessageReaction {
  emoji: string
  count: number
  reactedByMe: boolean
}

export interface ChatGift {
  kind: 'gems' | 'subscription'
  title: string
  subtitle: string
  note?: string
  giftStatus?: 'pending' | 'accepted' | 'rejected'
}

export interface ChatMessage {
  id: string
  sender: 'me' | 'peer'
  text: string
  time: string
  dateLabel?: string
  status?: 'sending' | 'sent' | 'delivered' | 'read' | 'failed'
  edited?: boolean
  gift?: ChatGift
  replyTo?: {
    id: string
    senderName: string
    text: string
  }
  reactions?: MessageReaction[]
}

export interface ChatThread {
  id: string
  publicId?: string
  name: string
  initials: string
  birthDate?: string
  daysUntilBirthday?: number
  bio?: string
  isOnline: boolean
  lastSeen: string
  isLocked: boolean
  unreadCount: number
  lastMessage: string
  lastTime: string
  lastMessageSender?: 'me' | 'peer'
  lastMessageStatus?: ChatMessage['status']
  isMuted?: boolean
  messages: ChatMessage[]
}
