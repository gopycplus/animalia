import { create } from 'zustand'
import type { AuthUser } from '../api/auth'
import * as authApi from '../api/auth'
import { storage } from '../storage'
import { useChatStore } from './chatStore'

const SIGNED_OUT_KEY = 'animalia:signedOut'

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

function setSignedOutFlag() {
  try {
    sessionStorage.setItem(SIGNED_OUT_KEY, 'true')
    document.cookie = `${SIGNED_OUT_KEY}=true; path=/; max-age=31536000`
  } catch { /* noop */ }
}

function clearSignedOutFlag() {
  try {
    sessionStorage.removeItem(SIGNED_OUT_KEY)
    document.cookie = `${SIGNED_OUT_KEY}=; path=/; max-age=0`
  } catch { /* noop */ }
}

function hasSignedOutFlag(): boolean {
  try {
    if (sessionStorage.getItem(SIGNED_OUT_KEY) === 'true') return true
    if (document.cookie.includes(`${SIGNED_OUT_KEY}=true`)) return true
  } catch { /* noop */ }
  return false
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  loadSession: async () => {
    if (hasSignedOutFlag()) {
      set({ user: null, isAuthenticated: false, isLoading: false })
      return
    }
    set({ isLoading: true })
    const session = await authApi.getSession()
    if (session?.user) {
      clearSignedOutFlag()
      set({ user: session.user, isAuthenticated: true, isLoading: false })
    } else {
      set({ user: null, isAuthenticated: false, isLoading: false })
    }
  },

  signUp: async (email, password, name) => {
    clearUserData()
    const session = await authApi.signUp(email, password, name)
    if (session?.user) {
      clearSignedOutFlag()
      set({ user: session.user, isAuthenticated: true })
      useChatStore.getState().loadConversations()
    }
  },

  signIn: async (email, password) => {
    clearUserData()
    const session = await authApi.signIn(email, password)
    if (session?.user) {
      clearSignedOutFlag()
      set({ user: session.user, isAuthenticated: true })
      useChatStore.getState().loadConversations()
    }
  },

  signOut: async () => {
    try {
      await authApi.signOut()
    } catch {
      // best-effort server invalidation
    }
    clearUserData()
    setSignedOutFlag()
    set({ user: null, isAuthenticated: false })
  },

  updateUser: (user) => {
    set({ user })
  },
}))
