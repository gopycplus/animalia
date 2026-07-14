export interface Animal {
  slug: string
  name: string
  personality: string
  description: string
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface ChatRequest {
  conversation_id?: string
  animal_slug: string
  message: string
  language_mode: 'transformed' | 'original'
}

export interface ChatResponse {
  conversation_id: string
  message_id: string
  role: string
  content: string
  raw_content: string | null
}

export interface Conversation {
  id: string
  animal_id: string
  title: string | null
  created_at: string
  updated_at: string
  messages: Message[]
}

export interface ConversationListItem {
  id: string
  animal_slug: string
  title: string | null
  created_at: string
  updated_at: string
  message_count: number
  last_message_preview: string | null
}
