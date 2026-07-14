import { api } from './client'
import type { Conversation, ConversationListItem } from '../types'

export async function createConversation(animalSlug: string): Promise<Conversation> {
  return api.post<Conversation>('/conversations', { animal_slug: animalSlug })
}

export async function listConversations(): Promise<ConversationListItem[]> {
  return api.get<ConversationListItem[]>('/conversations')
}

export async function getConversation(id: string): Promise<Conversation> {
  return api.get<Conversation>(`/conversations/${id}`)
}

export async function renameConversation(id: string, title: string): Promise<Conversation> {
  return api.put<Conversation>(`/conversations/${id}`, { title })
}

export async function deleteConversation(id: string): Promise<void> {
  await api.delete(`/conversations/${id}`)
}
