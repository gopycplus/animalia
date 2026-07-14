import { create } from 'zustand'
import type { Message, ConversationListItem } from '../types'
import { sendMessage, sendMessageStream } from '../api/chat'
import { listConversations, getConversation, renameConversation as apiRename, deleteConversation as apiDelete } from '../api/conversations'
import { storage } from '../storage'

interface ChatState {
  messages: Message[]
  conversationId: string | null
  conversationTitle: string | null
  conversations: ConversationListItem[]
  isLoading: boolean
  isSending: boolean
  streamingContent: string | null
  error: string | null
  lastSentContent: string | null
  lastSentAnimalSlug: string | null
  lastSentLanguageMode: 'transformed' | 'original' | null
  send: (content: string, animalSlug: string, languageMode: 'transformed' | 'original') => Promise<void>
  retry: () => Promise<void>
  newChat: (_animalSlug: string) => Promise<void>
  loadConversations: () => Promise<void>
  switchConversation: (id: string) => Promise<void>
  renameConversation: (id: string, title: string) => Promise<void>
  deleteConversation: (id: string) => Promise<void>
  clear: () => void
  restore: () => Promise<void>
}

function persistConversationList(items: ConversationListItem[]) {
  storage.setConversations(items)
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  conversationId: null,
  conversationTitle: null,
  conversations: [],
  isLoading: false,
  isSending: false,
  streamingContent: null,
  error: null,
  lastSentContent: null,
  lastSentAnimalSlug: null,
  lastSentLanguageMode: null,

  restore: async () => {
    const cached = storage.getConversations()
    if (cached) set({ conversations: cached })

    const lastActiveId = storage.getLastActiveId()
    if (lastActiveId) {
      const cachedConv = storage.getConversation(lastActiveId)
      if (cachedConv) {
        set({
          messages: cachedConv.messages,
          conversationId: cachedConv.id,
          conversationTitle: cachedConv.title,
        })
      }
    }

    try {
      const conversations = await listConversations()
      persistConversationList(conversations)
      set({ conversations })

      if (lastActiveId) {
        const conv = await getConversation(lastActiveId)
        storage.setConversation(conv)
        set({
          messages: conv.messages,
          conversationId: conv.id,
          conversationTitle: conv.title,
        })
      }
    } catch {
      // offline — cached data already loaded above
    }
  },

  send: async (content, animalSlug, languageMode) => {
    set({
      isLoading: true,
      isSending: true,
      error: null,
      streamingContent: null,
      lastSentContent: content,
      lastSentAnimalSlug: animalSlug,
      lastSentLanguageMode: languageMode,
    })

    const currentMessages = get().messages

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    }
    set({ messages: [...currentMessages, userMsg] })

    try {
      if (languageMode === 'transformed') {
        let accumulatedContent = ''

        await sendMessageStream(
          {
            conversation_id: get().conversationId ?? undefined,
            animal_slug: animalSlug,
            message: content,
            language_mode: languageMode,
          },
          {
            onToken: (token) => {
              accumulatedContent += token
              set({ streamingContent: accumulatedContent })
            },
            onDone: (convId, msgId) => {
              const assistantMsg: Message = {
                id: msgId,
                role: 'assistant',
                content: accumulatedContent,
                created_at: new Date().toISOString(),
              }

              const newMessages = [...currentMessages, userMsg, assistantMsg]

              set({
                messages: newMessages,
                conversationId: convId,
                streamingContent: null,
                isLoading: false,
                isSending: false,
              })

              storage.setLastActiveId(convId)
              storage.setConversation({
                id: convId,
                animal_id: '',
                title: get().conversationTitle,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                messages: newMessages,
              })

              get().loadConversations()
            },
            onError: (err) => {
              set({ isLoading: false, isSending: false, streamingContent: null, error: err.message })
            },
          }
        )
      } else {
        const res = await sendMessage({
          conversation_id: get().conversationId ?? undefined,
          animal_slug: animalSlug,
          message: content,
          language_mode: languageMode,
        })

        const assistantMsg: Message = {
          id: res.message_id,
          role: 'assistant',
          content: res.content,
          created_at: new Date().toISOString(),
        }

        const newMessages = [...currentMessages, userMsg, assistantMsg]
        const newId = res.conversation_id

        set({
          messages: newMessages,
          conversationId: newId,
          isLoading: false,
          isSending: false,
        })

        storage.setLastActiveId(newId)
        storage.setConversation({
          id: newId,
          animal_id: '',
          title: get().conversationTitle,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          messages: newMessages,
        })

        get().loadConversations()
      }
    } catch (e) {
      set({ isLoading: false, isSending: false, error: (e as Error).message })
    }
  },

  retry: async () => {
    const { lastSentContent, lastSentAnimalSlug, lastSentLanguageMode, messages } = get()
    if (!lastSentContent || !lastSentAnimalSlug || !lastSentLanguageMode) return

    const msgs = [...messages]
    const lastUserIdx = msgs.findLastIndex((m) => m.role === 'user')
    if (lastUserIdx >= 0) {
      msgs.splice(lastUserIdx)
      set({ messages: msgs })
    }

    await get().send(lastSentContent, lastSentAnimalSlug, lastSentLanguageMode)
  },

  newChat: async (_animalSlug) => {
    storage.setLastActiveId(null)
    set({
      messages: [],
      conversationId: null,
      conversationTitle: null,
      error: null,
    })
  },

  loadConversations: async () => {
    try {
      const conversations = await listConversations()
      persistConversationList(conversations)
      set({ conversations })
    } catch {
      // silently fail
    }
  },

  switchConversation: async (id) => {
    set({ isLoading: true, error: null })

    const cached = storage.getConversation(id)
    if (cached) {
      set({
        messages: cached.messages,
        conversationId: cached.id,
        conversationTitle: cached.title,
        isLoading: false,
      })
    }

    try {
      const conv = await getConversation(id)
      storage.setConversation(conv)
      storage.setLastActiveId(id)
      set({
        messages: conv.messages,
        conversationId: conv.id,
        conversationTitle: conv.title,
        isLoading: false,
      })
    } catch (e) {
      if (!cached) set({ isLoading: false, error: (e as Error).message })
    }
  },

  renameConversation: async (id, title) => {
    try {
      const conv = await apiRename(id, title)
      if (get().conversationId === id) {
        set({ conversationTitle: conv.title })
        storage.setConversation(conv)
      }
      get().loadConversations()
    } catch {
      // silently fail
    }
  },

  deleteConversation: async (id) => {
    try {
      await apiDelete(id)
      storage.removeConversation(id)
      if (get().conversationId === id) {
        storage.setLastActiveId(null)
        set({
          messages: [],
          conversationId: null,
          conversationTitle: null,
        })
      }
      get().loadConversations()
    } catch {
      // silently fail
    }
  },

  clear: () => set({
    messages: [],
    conversationId: null,
    conversationTitle: null,
    error: null,
  }),
}))
