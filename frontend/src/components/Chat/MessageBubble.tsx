import { useState, useCallback } from 'react'
import { Icon } from '@iconify/react'
import type { Message, Animal } from '../../types'
import { useAnimalStore } from '../../store/animalStore'
import { getTheme, alpha } from '../../theme'

const ANIMAL_ICONS: Record<string, string> = {
  cat: 'solar:cat-bold',
  dog: 'boxicons:dog-filled',
  owl: 'material-symbols:owl',
}

interface Props {
  message: Message
  animal: Animal | null
}

export function MessageBubble({ message, animal }: Props) {
  const mode = useAnimalStore((s) => s.mode)
  const theme = getTheme(animal, mode)
  const isUser = message.role === 'user'
  const isStreaming = message.id === 'streaming'
  const [hovered, setHovered] = useState(false)
  const [feedback, setFeedback] = useState<'good' | 'bad' | null>(null)

  const animalIcon = animal ? (ANIMAL_ICONS[animal.slug] ?? 'solar:cat-bold') : 'solar:cat-bold'
  const avatarIcon = isUser ? 'mdi:account' : animalIcon
  const avatarBg = isUser ? alpha(theme.primary, 0.125) : theme.bubbleAssistant
  const avatarColor = isUser ? theme.primary : theme.textMuted

  const timeStr = (() => {
    try {
      return new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return ''
    }
  })()

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(message.content)
  }, [message.content])

  const handleFeedback = useCallback((type: 'good' | 'bad') => {
    setFeedback((prev) => prev === type ? null : type)
  }, [])

  const showMetadata = hovered && !isStreaming

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isUser ? 'row-reverse' : 'row',
        gap: '10px',
        marginBottom: '20px',
        animation: 'slideUp 0.25s ease-out',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {!isStreaming && (
        <div style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          background: avatarBg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginTop: '8px',
          boxShadow: `inset 0 0 0 1px ${alpha(theme.primary, 0.07)}`,
        }}>
          <Icon icon={avatarIcon} width="16" height="16" style={{ color: avatarColor }} />
        </div>
      )}

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        maxWidth: '75%',
      }}>
        <div style={{
          padding: '10px 16px',
          borderRadius: '16px',
          background: isUser ? theme.primary : theme.bubbleAssistant,
          color: isUser ? theme.background : theme.text,
          fontSize: '15px',
          lineHeight: 1.5,
          overflowWrap: 'break-word',
          wordBreak: 'break-word',
          width: 'fit-content',
          borderBottomRightRadius: isUser ? '4px' : '16px',
          borderBottomLeftRadius: isUser ? '16px' : '4px',
          boxShadow: isUser
            ? `0 1px 3px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)`
            : '0 1px 2px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.03)',
        }}>
          {message.content}
          {isStreaming && <span className="streaming-cursor" />}
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1px',
          marginTop: '4px',
          opacity: showMetadata ? 1 : 0.4,
          transition: 'opacity 150ms',
          pointerEvents: showMetadata ? 'auto' : 'auto',
        }}>
          <span style={{
            fontSize: '11px',
            color: theme.textMuted,
            padding: '0 4px',
            fontVariantNumeric: 'tabular-nums',
          }}>
            {timeStr}
          </span>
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
        transition: 'color 150ms, background-color 150ms',
      }}
      onMouseEnter={(e) => {
        if (!active) {
          e.currentTarget.style.background = alpha(theme.primary, 0.06)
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
      <Icon icon={icon} width="14" height="14" />
    </button>
  )
}
