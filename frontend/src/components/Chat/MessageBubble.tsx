import { useState, useCallback } from 'react'
import { Icon } from '@iconify/react'
import type { Message, Animal } from '../../types'
import { getTheme } from '../../theme'

interface Props {
  message: Message
  animal: Animal | null
}

export function MessageBubble({ message, animal }: Props) {
  const theme = getTheme(animal)
  const isUser = message.role === 'user'
  const isStreaming = message.id === 'streaming'
  const [hovered, setHovered] = useState(false)
  const [feedback, setFeedback] = useState<'good' | 'bad' | null>(null)

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(message.content)
  }, [message.content])

  const handleFeedback = useCallback((type: 'good' | 'bad') => {
    setFeedback((prev) => prev === type ? null : type)
  }, [])

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        marginBottom: '24px',
        animation: 'slideUp 0.25s ease-out',
        position: 'relative',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        style={{
          maxWidth: '80%',
          padding: '14px 20px',
          borderRadius: '20px',
          background: isUser ? theme.bubbleUser : theme.bubbleAssistant,
          color: theme.text,
          fontSize: '15px',
          lineHeight: 1.65,
          overflowWrap: 'break-word',
          wordBreak: 'break-word',
          borderBottomRightRadius: isUser ? '4px' : '20px',
          borderBottomLeftRadius: isUser ? '20px' : '4px',
          boxShadow: isUser
            ? `0 1px 4px rgba(0,0,0,0.15)`
            : '0 1px 2px rgba(0,0,0,0.1)',
        }}
      >
        {message.content}
        {isStreaming && <span className="streaming-cursor" />}
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: '-22px',
          left: isUser ? 'auto' : '4px',
          right: isUser ? '4px' : 'auto',
          display: 'flex',
          flexDirection: 'row',
          gap: '1px',
          padding: '2px',
          opacity: hovered && !isStreaming ? 1 : 0,
          transition: 'opacity 0.15s ease',
          pointerEvents: hovered && !isStreaming ? 'auto' : 'none',
        }}
      >
        <ActionButton icon="mdi:content-copy" label="Copy" onClick={handleCopy} theme={theme} />
        {!isUser && (
          <>
            <ActionButton
              icon={feedback === 'good' ? 'mdi:thumb-up' : 'mdi:thumb-up-outline'}
              label="Good response"
              onClick={() => handleFeedback('good')}
              theme={theme}
              active={feedback === 'good'}
            />
            <ActionButton
              icon={feedback === 'bad' ? 'mdi:thumb-down' : 'mdi:thumb-down-outline'}
              label="Bad response"
              onClick={() => handleFeedback('bad')}
              theme={theme}
              active={feedback === 'bad'}
            />
          </>
        )}
      </div>
    </div>
  )
}

function ActionButton({
  icon,
  label,
  onClick,
  theme,
  active,
}: {
  icon: string
  label: string
  onClick: () => void
  theme: ReturnType<typeof getTheme>
  active?: boolean
}) {
  return (
    <button
      onClick={onClick}
      title={label}
      style={{
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        color: active ? theme.primary : theme.textMuted,
        padding: '4px',
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.15s ease',
      }}
      onMouseEnter={(e) => {
        if (!active) {
          e.currentTarget.style.background = theme.sidebarHover
          e.currentTarget.style.color = theme.text
        }
      }}
      onMouseLeave={(e) => {
        if (!active) {
          e.currentTarget.style.background = 'transparent'
          e.currentTarget.style.color = theme.textMuted
        }
      }}
    >
      <Icon icon={icon} width="15" height="15" />
    </button>
  )
}
