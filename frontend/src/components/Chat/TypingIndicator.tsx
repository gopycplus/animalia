import { Icon } from '@iconify/react'
import type { Animal } from '../../types'
import { useAnimalStore } from '../../store/animalStore'
import { getTheme, alpha } from '../../theme'

const ANIMAL_ICONS: Record<string, string> = {
  cat: 'solar:cat-bold',
  dog: 'boxicons:dog-filled',
  owl: 'material-symbols:owl',
}

interface Props {
  animal: Animal | null
}

export function TypingIndicator({ animal }: Props) {
  const mode = useAnimalStore((s) => s.mode)
  const theme = getTheme(animal, mode)
  const animalIcon = animal ? (ANIMAL_ICONS[animal.slug] ?? 'solar:cat-bold') : 'solar:cat-bold'
  const name = animal?.name ?? 'Animal'

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'row',
      gap: '10px',
      marginBottom: '20px',
      animation: 'fadeIn 0.2s ease-out',
    }}>
      <div style={{
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        background: theme.bubbleAssistant,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        marginTop: '8px',
        boxShadow: `inset 0 0 0 1px ${alpha(theme.primary, 0.07)}`,
      }}>
        <Icon icon={animalIcon} width="16" height="16" style={{ color: theme.textMuted }} />
      </div>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 16px',
        borderRadius: '16px',
        background: theme.bubbleAssistant,
        borderBottomLeftRadius: '4px',
        fontSize: '13px',
        color: theme.textMuted,
        width: 'fit-content',
      }}>
        <span>{name} is thinking</span>
        <span className="typing-ellipsis">
          <span>.</span>
          <span>.</span>
          <span>.</span>
        </span>
      </div>
    </div>
  )
}
