import type { Conversation, ConversationListItem } from '../types'

export interface StorageProvider {
  getConversations(): ConversationListItem[] | null
  setConversations(items: ConversationListItem[]): void
  getConversation(id: string): Conversation | null
  setConversation(conv: Conversation): void
  removeConversation(id: string): void
  getLastActiveId(): string | null
  setLastActiveId(id: string | null): void
  getSelectedAnimal(): string | null
  setSelectedAnimal(slug: string): void
  getLanguageMode(): 'transformed' | 'original' | null
  setLanguageMode(mode: 'transformed' | 'original'): void
  getMode(): 'dark' | 'light' | null
  setMode(mode: 'dark' | 'light'): void
  clear(): void
}
