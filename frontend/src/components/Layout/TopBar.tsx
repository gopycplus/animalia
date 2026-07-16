import { Icon } from '@iconify/react'
import { useAnimalStore } from '../../store/animalStore'
import { useChatStore } from '../../store/chatStore'
import { getTheme } from '../../theme'

export function TopBar() {
  const { animals, selected, select, languageMode, toggleLanguageMode, mode, toggleMode } = useAnimalStore()
  const conversationId = useChatStore((s) => s.conversationId)
  const theme = getTheme(selected, mode)

  const animalIcon = selected?.slug === 'cat' ? 'solar:cat-bold' : selected?.slug === 'dog' ? 'boxicons:dog-filled' : selected?.slug === 'owl' ? 'material-symbols:owl' : 'solar:cat-bold'

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px 28px',
      borderBottom: `1px solid ${theme.border}`,
      background: theme.background,
      minHeight: '68px',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        minWidth: 0,
      }}>
        <Icon icon={animalIcon} width="24" height="24" style={{ color: theme.primary, flexShrink: 0 }} />
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '2px',
          minWidth: 0,
        }}>
          <select
            value={selected?.slug ?? ''}
            onChange={(e) => select(e.target.value)}
            disabled={conversationId !== null}
            style={{
              padding: '0',
              border: 'none',
              background: 'transparent',
              color: conversationId !== null ? theme.textMuted : theme.text,
              fontSize: '16px',
              fontWeight: 600,
              outline: 'none',
              cursor: conversationId !== null ? 'not-allowed' : 'pointer',
              opacity: conversationId !== null ? 0.5 : 1,
              maxWidth: '200px',
            }}
          >
            {animals.map((a) => (
              <option key={a.slug} value={a.slug}>{a.name}</option>
            ))}
          </select>
          {selected && (
            <span style={{
              fontSize: '12px',
              color: theme.textMuted,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: '280px',
              lineHeight: 1.3,
            }}>
              {selected.description}
            </span>
          )}
        </div>
      </div>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        flexShrink: 0,
      }}>
        <button
          onClick={toggleMode}
          title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            border: 'none',
            background: theme.surface,
            color: theme.textMuted,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background-color 150ms, color 150ms',
          }}
        >
          <Icon icon={mode === 'dark' ? 'mdi:weather-sunny' : 'mdi:weather-night'} width="18" height="18" />
        </button>

        <button
          onClick={toggleLanguageMode}
          style={{
            padding: '6px 12px',
            borderRadius: '8px',
            border: 'none',
            background: languageMode === 'transformed' ? theme.primary : theme.surface,
            color: languageMode === 'transformed' ? theme.background : theme.textMuted,
            fontSize: '12px',
            fontWeight: languageMode === 'transformed' ? 600 : 500,
            cursor: 'pointer',
            transition: 'background-color 150ms, color 150ms',
            lineHeight: 1.4,
          }}
        >
          {languageMode === 'transformed'
            ? (selected ? `${selected.name} Tongue` : 'Animal Tongue')
            : 'English'}
        </button>

        <select
          defaultValue="en"
          style={{
            padding: '6px 10px',
            borderRadius: '8px',
            border: 'none',
            background: theme.surface,
            color: theme.textMuted,
            fontSize: '12px',
            fontWeight: 500,
            outline: 'none',
            cursor: 'pointer',
            lineHeight: 1.4,
          }}
        >
          <option value="en">EN</option>
        </select>
      </div>
    </div>
  )
}
