import type { Conversation, ConversationListItem } from '../types'
import type { StorageProvider } from './types'

const KEYS = {
  conversations: 'animalia:conversations',
  conversation: (id: string) => `animalia:conv:${id}`,
  lastActiveId: 'animalia:lastActiveId',
  selectedAnimal: 'animalia:selectedAnimal',
  languageMode: 'animalia:languageMode',
  mode: 'animalia:mode',
}

function getItem<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function setItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // quota exceeded or private mode
  }
}

export const localStorageProvider: StorageProvider = {
  getConversations: () => getItem<ConversationListItem[]>(KEYS.conversations),

  setConversations: (items) => setItem(KEYS.conversations, items),

  getConversation: (id) => getItem<Conversation>(KEYS.conversation(id)),

  setConversation: (conv) => setItem(KEYS.conversation(conv.id), conv),

  removeConversation: (id) => {
    try {
      localStorage.removeItem(KEYS.conversation(id))
    } catch {
      // noop
    }
  },

  getLastActiveId: () => getItem<string>(KEYS.lastActiveId),

  setLastActiveId: (id) => {
    if (id === null) {
      try { localStorage.removeItem(KEYS.lastActiveId) } catch { /* noop */ }
    } else {
      setItem(KEYS.lastActiveId, id)
    }
  },

  getSelectedAnimal: () => getItem<string>(KEYS.selectedAnimal),

  setSelectedAnimal: (slug) => setItem(KEYS.selectedAnimal, slug),

  getLanguageMode: () => getItem<'transformed' | 'original'>(KEYS.languageMode),

  setLanguageMode: (mode) => setItem(KEYS.languageMode, mode),

  getMode: () => getItem<'dark' | 'light'>(KEYS.mode),

  setMode: (mode) => setItem(KEYS.mode, mode),

  clear: () => {
    try {
      const keys = Object.keys(localStorage).filter(k => k.startsWith('animalia:'))
      keys.forEach(k => localStorage.removeItem(k))
    } catch {
      // noop
    }
  },
}
