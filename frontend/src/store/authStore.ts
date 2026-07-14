import { create } from 'zustand'
import type { AuthUser } from '../api/auth'
import * as authApi from '../api/auth'
import { storage } from '../storage'
import { useChatStore } from './chatStore'

interface AuthState {
  user: AuthUser | null
  isLoading: boolean
  isAuthenticated: boolean
  loadSession: () => Promise<void>
  signUp: (email: string, password: string, name: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  updateUser: (user: AuthUser) => void
}

function clearUserData() {
  storage.clear()
  useChatStore.getState().clear()
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  loadSession: async () => {
    set({ isLoading: true })
    const session = await authApi.getSession()
    if (session?.user) {
      set({ user: session.user, isAuthenticated: true, isLoading: false })
    } else {
      set({ user: null, isAuthenticated: false, isLoading: false })
    }
  },

  signUp: async (email, password, name) => {
    clearUserData()
    const session = await authApi.signUp(email, password, name)
    if (session?.user) {
      set({ user: session.user, isAuthenticated: true })
      useChatStore.getState().loadConversations()
    }
  },

  signIn: async (email, password) => {
    clearUserData()
    const session = await authApi.signIn(email, password)
    if (session?.user) {
      set({ user: session.user, isAuthenticated: true })
      useChatStore.getState().loadConversations()
    }
  },

  signOut: async () => {
    await authApi.signOut()
    clearUserData()
    set({ user: null, isAuthenticated: false })
  },

  updateUser: (user) => {
    set({ user })
  },
}))
