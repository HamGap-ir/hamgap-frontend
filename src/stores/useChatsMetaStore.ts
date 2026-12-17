import { create } from 'zustand'

interface ChatsMetaState {
  unreadByChatId: Record<string, number>
  markChatRead: (chatId: string) => void
}

export const useChatsMetaStore = create<ChatsMetaState>((set) => ({
  unreadByChatId: {
    'sara-mohammadi': 2,
  },
  markChatRead: (chatId) =>
    set((state) => {
      if (!state.unreadByChatId[chatId]) return state
      const next = { ...state.unreadByChatId }
      delete next[chatId]
      return { unreadByChatId: next }
    }),
}))
