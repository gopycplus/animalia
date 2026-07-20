import { api } from './client'
import type { ChatRequest, ChatResponse } from '../types'

const BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

export async function sendMessage(req: ChatRequest): Promise<ChatResponse> {
  return api.post<ChatResponse>('/chat', req)
}

export interface StreamCallbacks {
  onToken: (token: string) => void
  onDone: (conversationId: string, messageId: string) => void
  onError: (error: Error) => void
}

export async function sendMessageStream(req: ChatRequest, callbacks: StreamCallbacks): Promise<void> {
  const res = await fetch(`${BASE_URL}/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(req),
  })

  if (!res.ok) {
    const body = await res.text()
    callbacks.onError(new Error(`API error ${res.status}: ${body}`))
    return
  }

  const reader = res.body?.getReader()
  if (!reader) {
    callbacks.onError(new Error('No response body'))
    return
  }

  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        const data = line.slice(6)
        try {
          const parsed = JSON.parse(data)
          if (parsed.done) {
            callbacks.onDone(parsed.conversation_id, parsed.message_id)
          } else if (parsed.token) {
            callbacks.onToken(parsed.token)
          }
        } catch {
          // skip malformed JSON
        }
      }
    }
  } catch (e) {
    callbacks.onError(e as Error)
  }
}
