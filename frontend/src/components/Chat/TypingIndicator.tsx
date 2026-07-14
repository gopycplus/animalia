import type { Animal } from '../../types'
import { getTheme } from '../../theme'

interface Props {
  animal: Animal | null
}

const EMOJI: Record<string, string> = {
  cat: '\u{1F431}',
  dog: '\u{1F436}',
  owl: '\u{1F989}',
}

export function TypingIndicator({ animal }: Props) {
  const theme = getTheme(animal)
  const emoji = animal ? (EMOJI[animal.slug] ?? '\u{1F431}') : '\u{1F431}'
  const name = animal?.name ?? 'Animal'

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'flex-start',
      marginBottom: '16px',
      animation: 'fadeIn 0.2s ease-out',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 16px',
        borderRadius: '18px',
        background: theme.bubbleAssistant,
        borderBottomLeftRadius: '4px',
        fontSize: '13px',
        color: theme.textMuted,
      }}>
        <span>{emoji} {name} is thinking</span>
        <span className="typing-ellipsis">
          <span>.</span>
          <span>.</span>
          <span>.</span>
        </span>
      </div>
    </div>
  )
}
