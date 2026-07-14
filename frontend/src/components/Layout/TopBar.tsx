import { Icon } from '@iconify/react'
import { useAnimalStore } from '../../store/animalStore'
import { useChatStore } from '../../store/chatStore'
import { getTheme } from '../../theme'

export function TopBar() {
  const { animals, selected, select, languageMode, toggleLanguageMode } = useAnimalStore()
  const conversationId = useChatStore((s) => s.conversationId)
  const theme = getTheme(selected)

  const animalIcon = selected?.slug === 'cat' ? 'solar:cat-bold' : selected?.slug === 'dog' ? 'boxicons:dog-filled' : selected?.slug === 'owl' ? 'material-symbols:owl' : 'solar:cat-bold'

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '10px 24px',
      borderBottom: `1px solid ${theme.border}`,
      background: theme.background,
      minHeight: '48px',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
      }}>
        <Icon icon={animalIcon} width="20" height="20" style={{ color: theme.primary, flexShrink: 0 }} />
        <select
          value={selected?.slug ?? ''}
          onChange={(e) => select(e.target.value)}
          disabled={conversationId !== null}
          style={{
            padding: '5px 28px 5px 10px',
            borderRadius: '8px',
            border: `1px solid ${theme.border}`,
            background: conversationId !== null ? theme.sidebar : theme.surface,
            color: conversationId !== null ? theme.textMuted : theme.text,
            fontSize: '14px',
            fontWeight: 500,
            outline: 'none',
            cursor: conversationId !== null ? 'not-allowed' : 'pointer',
            appearance: 'auto',
            opacity: conversationId !== null ? 0.6 : 1,
          }}
        >
          {animals.map((a) => (
            <option key={a.slug} value={a.slug}>{a.name}</option>
          ))}
        </select>
        {selected && (
          <span style={{
            fontSize: '13px',
            color: theme.textMuted,
            maxWidth: '260px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {selected.description}
          </span>
        )}
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}>
        <button
          onClick={toggleLanguageMode}
          style={{
            padding: '5px 14px',
            borderRadius: '8px',
            border: `1px solid ${theme.border}`,
            background: languageMode === 'transformed' ? theme.primary : 'transparent',
            color: languageMode === 'transformed' ? theme.background : theme.textMuted,
            fontSize: '12px',
            fontWeight: languageMode === 'transformed' ? 600 : 400,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          {languageMode === 'transformed'
            ? (selected ? `${selected.name} Tongue` : 'Animal Tongue')
            : 'English'}
        </button>

        <select
          value="en"
          style={{
            padding: '5px 28px 5px 10px',
            borderRadius: '8px',
            border: `1px solid ${theme.border}`,
            background: theme.surface,
            color: theme.text,
            fontSize: '12px',
            outline: 'none',
            cursor: 'pointer',
          }}
        >
          <option value="en">{'\u{1F310}'} EN</option>
        </select>
      </div>
    </div>
  )
}
