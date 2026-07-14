import { useState, useRef, useEffect, type FormEvent, type KeyboardEvent } from 'react'
import { Icon } from '@iconify/react'
import { useAnimalStore } from '../../store/animalStore'
import { getTheme } from '../../theme'

interface Props {
  onSend: (content: string) => void
  disabled: boolean
  suggestedValue?: string
}

export function MessageInput({ onSend, disabled, suggestedValue }: Props) {
  const [value, setValue] = useState('')
  const { selected } = useAnimalStore()
  const theme = getTheme(selected)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const prevSuggestedRef = useRef('')

  const adjustHeight = () => {
    const el = textareaRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = `${Math.min(el.scrollHeight, 200)}px`
    }
  }

  useEffect(() => {
    adjustHeight()
  }, [value])

  useEffect(() => {
    if (suggestedValue && suggestedValue !== prevSuggestedRef.current) {
      prevSuggestedRef.current = suggestedValue
      setValue(suggestedValue)
      adjustHeight()
      textareaRef.current?.focus()
    }
  }, [suggestedValue])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
    prevSuggestedRef.current = ''
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const canSend = value.trim().length > 0 && !disabled

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: 'flex',
        gap: '8px',
        margin: '0 24px 24px',
        padding: '12px 16px',
        borderRadius: '16px',
        border: `1px solid ${theme.border}`,
        background: theme.surface,
        boxShadow: `0 2px 16px rgba(0,0,0,0.15)`,
        transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.borderColor = theme.primary + '40'
          e.currentTarget.style.boxShadow = `0 2px 20px rgba(0,0,0,0.2)`
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = theme.border
        e.currentTarget.style.boxShadow = `0 2px 16px rgba(0,0,0,0.15)`
      }}
    >
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder="Type a message..."
        rows={1}
        style={{
          flex: 1,
          padding: '8px 4px',
          border: 'none',
          background: 'transparent',
          color: theme.text,
          fontSize: '15px',
          outline: 'none',
          resize: 'none',
          fontFamily: 'inherit',
          lineHeight: 1.5,
          maxHeight: '200px',
          overflowY: 'auto',
        }}
      />
      <button
        type="submit"
        disabled={!canSend}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '36px',
          height: '36px',
          borderRadius: '10px',
          border: 'none',
          background: canSend ? theme.primary : 'transparent',
          color: canSend ? theme.background : theme.textMuted,
          cursor: canSend ? 'pointer' : 'not-allowed',
          opacity: canSend ? 1 : 0.3,
          transition: 'all 0.2s ease',
          alignSelf: 'flex-end',
          flexShrink: 0,
        }}
        onMouseEnter={(e) => {
          if (canSend) e.currentTarget.style.filter = 'brightness(1.1)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.filter = 'none'
        }}
      >
        {disabled ? (
          <Icon icon="mdi:loading" width="18" height="18" className="spinning" />
        ) : (
          <Icon icon="mdi:send" width="18" height="18" />
        )}
      </button>
    </form>
  )
}
