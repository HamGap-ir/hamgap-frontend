import { create } from 'zustand'

const SIDEBAR_STORAGE_KEY = 'hamgap:sidebar-collapsed'

function readInitialSidebarCollapsed(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

function persistSidebarCollapsed(collapsed: boolean): void {
  try {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed))
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

interface UiState {
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
}

export const useUiStore = create<UiState>((set) => ({
  sidebarCollapsed:
    typeof window !== 'undefined' ? readInitialSidebarCollapsed() : false,

  toggleSidebar: () =>
    set((state) => {
      const next = !state.sidebarCollapsed
      persistSidebarCollapsed(next)
      return { sidebarCollapsed: next }
    }),

  setSidebarCollapsed: (collapsed) => {
    persistSidebarCollapsed(collapsed)
    set({ sidebarCollapsed: collapsed })
  },
}))
