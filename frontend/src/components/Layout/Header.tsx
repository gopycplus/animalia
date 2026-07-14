import { useAnimalStore } from '../../store/animalStore'
import { getTheme } from '../../theme'

const emojis: Record<string, string> = {
  cat: '\u{1F431}',
  dog: '\u{1F436}',
  owl: '\u{1F989}',
}

export function Header() {
  const { selected } = useAnimalStore()
  const theme = getTheme(selected)

  return (
    <header style={{
      padding: '16px 20px',
      borderBottom: `1px solid ${theme.border}`,
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
      }}>
        {selected && (
          <span style={{ fontSize: '22px', lineHeight: 1 }}>
            {emojis[selected.slug] ?? ''}
          </span>
        )}
        <h1 style={{
          margin: 0,
          fontSize: '20px',
          fontWeight: 700,
          color: theme.primary,
          letterSpacing: '0.8px',
        }}>
          {selected ? selected.name : 'Animalia'}
        </h1>
      </div>
      <p style={{
        margin: '6px 0 0',
        fontSize: '12px',
        color: theme.textMuted,
        textAlign: 'center',
        lineHeight: 1.5,
      }}>
        {selected?.description ?? 'Choose an animal to talk to'}
      </p>
    </header>
  )
}
