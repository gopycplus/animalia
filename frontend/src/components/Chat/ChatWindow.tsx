import { useState, useEffect, useRef, useCallback } from 'react'
import { Icon } from '@iconify/react'
import { useChatStore } from '../../store/chatStore'
import { useAnimalStore } from '../../store/animalStore'
import { MessageBubble } from './MessageBubble'
import { MessageInput } from './MessageInput'
import { TypingIndicator } from './TypingIndicator'
import { getTheme, alpha } from '../../theme'
import { useAutoScroll } from '../../hooks/useAutoScroll'

const SUGGESTIONS: Record<string, string[]> = {
  cat: ['Teach me Cat language', "How do you say 'I love you' in Cat?", 'Tell me about feline behavior', 'Have a conversation as a house cat'],
  dog: ['Teach me Dog language', 'How do dogs greet each other?', 'Tell me about canine behavior', "What's the dog word for 'play'?"],
  owl: ['Teach me Owl language', 'What do owls eat?', 'Tell me about owl behavior', 'How do owls communicate?'],
}

const DEFAULT_SUGGESTIONS = ['Teach me an animal language', 'Start a conversation', 'Translate something for me']

export function ChatWindow() {
  const {
    messages,
    isLoading,
    isSending,
    streamingContent,
    error,
    send,
    retry,
  } = useChatStore()
  const { selected: animal, languageMode, mode } = useAnimalStore()
  const scrollRef = useRef<HTMLDivElement>(null)
  const theme = getTheme(animal, mode)
  const [pendingSuggestion, setPendingSuggestion] = useState('')

  const { checkNearBottom } = useAutoScroll(
    scrollRef,
    [messages, isLoading, streamingContent],
  )

  const animalIcon = animal?.slug === 'cat' ? 'solar:cat-bold' : animal?.slug === 'dog' ? 'boxicons:dog-filled' : animal?.slug === 'owl' ? 'material-symbols:owl' : 'solar:cat-bold'

  const handleScroll = useCallback(() => {
    checkNearBottom()
  }, [checkNearBottom])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        const ta = document.querySelector<HTMLTextAreaElement>('textarea')
        ta?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const hasMessages = messages.length > 0 || streamingContent !== null || isSending
  const suggestions = animal ? (SUGGESTIONS[animal.slug] ?? DEFAULT_SUGGESTIONS) : DEFAULT_SUGGESTIONS

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: `radial-gradient(ellipse 65% 40% at 50% 0%, ${alpha(theme.primary, mode === 'light' ? 0.02 : 0.05)}, transparent 70%), ${theme.background}`,
    }}>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '0',
        }}
      >
        <div style={{
          maxWidth: '768px',
          margin: '0 auto',
          padding: '32px 32px 0',
        }}>
          {!hasMessages && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 'calc(100vh - 280px)',
              gap: '20px',
              paddingTop: '40px',
            }}>
              <div style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 2px 12px ${alpha(theme.primary, 0.13)}, 0 6px 32px ${alpha(theme.primary, 0.09)}`,
              }}>
                <Icon icon={animalIcon} width="34" height="34" style={{ color: theme.background }} />
              </div>
              <h2 style={{
                margin: 0,
                fontSize: '26px',
                fontWeight: 700,
                color: theme.text,
                textAlign: 'center',
              }}>
                {animal ? `Speak to the ${animal.name}` : 'Welcome to Animalia'}
              </h2>
              <p style={{
                margin: 0,
                fontSize: '13px',
                color: theme.textMuted,
                textAlign: 'center',
                lineHeight: 1.6,
                maxWidth: '400px',
              }}>
                {animal
                  ? `Every message is translated into the ${animal.name.toLowerCase()}'s native tongue.`
                  : 'Select an animal companion from the sidebar to begin.'}
              </p>
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '12px',
                maxWidth: '500px',
              }}>
                {suggestions.map((text) => (
                  <button
                    key={text}
                    onClick={() => setPendingSuggestion(text)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '20px',
                      border: 'none',
                      background: theme.surface,
                      color: theme.textMuted,
                      fontSize: '12px',
                      cursor: 'pointer',
                      transition: 'background-color 150ms, color 150ms',
                      lineHeight: 1.4,
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = theme.sidebarHover
                      e.currentTarget.style.color = theme.text
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = theme.surface
                      e.currentTarget.style.color = theme.textMuted
                    }}
                  >
                    {text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} animal={animal} />
          ))}

          {streamingContent !== null && (
            <MessageBubble
              message={{
                id: 'streaming',
                role: 'assistant',
                content: streamingContent,
                created_at: new Date().toISOString(),
              }}
              animal={animal}
            />
          )}

          {isSending && !streamingContent && <TypingIndicator animal={animal} />}

          {error && !isSending && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 18px',
                borderRadius: '12px',
                background: alpha(theme.error, 0.08),
                border: `1px solid ${alpha(theme.error, 0.25)}`,
                marginBottom: '16px',
                animation: 'fadeIn 0.2s ease-out',
              }}
            >
              <Icon icon="mdi:alert-circle-outline" width="18" height="18" style={{ color: theme.error, flexShrink: 0 }} />
              <span style={{ flex: 1, fontSize: '13px', color: theme.text }}>
                {error}
              </span>
              <button
                onClick={() => retry()}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  background: theme.surface,
                  color: theme.text,
                  fontSize: '12px',
                  cursor: 'pointer',
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = theme.sidebarHover }}
                onMouseLeave={(e) => { e.currentTarget.style.background = theme.surface }}
              >
                <Icon icon="mdi:retry" width="14" height="14" />
                Retry
              </button>
            </div>
          )}

          <div ref={(el) => {
            if (el) el.scrollIntoView({ behavior: 'instant' })
          }} />
        </div>
      </div>

      <div style={{
        maxWidth: '768px',
        margin: '0 auto',
        width: '100%',
        position: 'relative',
        zIndex: 1,
      }}>
        <MessageInput
          onSend={(content) => send(content, animal?.slug ?? 'cat', languageMode)}
          disabled={isSending}
          suggestedValue={pendingSuggestion}
        />
      </div>
    </div>
  )
}
