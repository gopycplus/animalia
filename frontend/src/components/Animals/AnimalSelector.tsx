import { useAnimalStore } from '../../store/animalStore'
import { getTheme } from '../../theme'

export function AnimalSelector() {
  const { animals, selected, select, languageMode, toggleLanguageMode } = useAnimalStore()
  const theme = getTheme(selected)

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      margin: '12px 16px',
      padding: '12px 16px',
      borderRadius: '8px',
      background: theme.surface,
    }}>
      <select
        value={selected?.slug ?? ''}
        onChange={(e) => select(e.target.value)}
        style={{
          padding: '8px 28px 8px 12px',
          borderRadius: '8px',
          border: `1px solid ${theme.border}`,
          background: theme.background,
          color: theme.text,
          fontSize: '14px',
          outline: 'none',
          flex: 1,
          cursor: 'pointer',
        }}
      >
        {animals.map((a) => (
          <option key={a.slug} value={a.slug}>
            {a.name}
          </option>
        ))}
      </select>

      <button
        onClick={toggleLanguageMode}
        style={{
          padding: '8px 12px',
          borderRadius: '8px',
          border: `1px solid ${theme.border}`,
          background: 'transparent',
          color: languageMode === 'transformed' ? theme.primary : theme.textMuted,
          fontSize: '12px',
          cursor: 'pointer',
          whiteSpace: 'nowrap',
        }}
        title="Toggle language mode"
      >
        {languageMode === 'transformed' ? 'Transformed' : 'Original'}
      </button>
    </div>
  )
}
