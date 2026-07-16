import { useState, useRef, useEffect, type FormEvent, type KeyboardEvent } from 'react'
import { Icon } from '@iconify/react'
import { useAnimalStore } from '../../store/animalStore'
import { getTheme, alpha } from '../../theme'

interface Props {
  onSend: (content: string) => void
  disabled: boolean
  suggestedValue?: string
}

export function MessageInput({ onSend, disabled, suggestedValue }: Props) {
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)
  const { selected, mode } = useAnimalStore()
  const theme = getTheme(selected, mode)
  const placeholderColor = theme.textMuted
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
    <>
      <style>{`.msg-input::placeholder { color: ${placeholderColor}; opacity: 1; }`}</style>
      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          gap: '8px',
          alignItems: 'flex-end',
          margin: '0 24px 24px',
          padding: '8px 14px',
          borderRadius: '12px',
          border: focused && !disabled ? `1px solid ${alpha(theme.primary, 0.25)}` : `1px solid ${theme.border}`,
          background: theme.surface,
          transition: 'border-color 150ms',
        }}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="Type a message..."
          className="msg-input"
          rows={1}
        style={{
          flex: 1,
          padding: '6px 2px',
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
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          border: 'none',
          background: canSend ? theme.primary : 'transparent',
          color: canSend ? theme.background : theme.textMuted,
          cursor: canSend ? 'pointer' : 'not-allowed',
          opacity: canSend ? 1 : 0.3,
          transition: 'background-color 150ms, color 150ms, opacity 150ms',
          alignSelf: 'flex-end',
          flexShrink: 0,
        }}
        onMouseEnter={(e) => {
          if (canSend) e.currentTarget.style.background = alpha(theme.primary, 0.88)
        }}
        onMouseLeave={(e) => {
          if (canSend) e.currentTarget.style.background = theme.primary
        }}
      >
        {disabled ? (
          <Icon icon="mdi:loading" width="16" height="16" className="spinning" />
        ) : (
          <Icon icon="mdi:arrow-up" width="16" height="16" />
        )}
      </button>
    </form>
    </>
  )
}
