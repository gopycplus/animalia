import { Icon } from '@iconify/react'
import { useAnimalStore } from '../../store/animalStore'
import { getTheme, alpha } from '../../theme'
import {
  TAGLINE,
  WHY_THIS_EXISTS,
  HOW_IT_WORKS,
  ANIMAL_PERSONALITIES,
  CURRENT_STATUS,
  CREDITS,
} from '../../content/about'

type View = 'chat' | 'about' | 'login' | 'signup' | 'account'

interface Props {
  onNavigate: (view: View) => void
}

export function AboutPage({ onNavigate }: Props) {
  const { selected, mode } = useAnimalStore()
  const theme = getTheme(selected, mode)

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: theme.background,
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '10px 24px',
        borderBottom: `1px solid ${theme.border}`,
        minHeight: '48px',
      }}>
        <button
          onClick={() => onNavigate('chat')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            border: 'none',
            background: 'transparent',
            color: theme.textMuted,
            fontSize: '14px',
            cursor: 'pointer',
            padding: '4px 8px',
            borderRadius: '6px',
            transition: 'background-color 150ms, color 150ms',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = theme.sidebarHover; e.currentTarget.style.color = theme.text }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = theme.textMuted }}
        >
          <Icon icon="mdi:arrow-left" width="18" height="18" />
          Back
        </button>
        <span style={{ fontSize: '16px', fontWeight: 600, color: theme.text }}>
          About
        </span>
      </div>

      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '40px 24px',
      }}>
        <div style={{
          maxWidth: '640px',
          margin: '0 auto',
        }}>
          <p style={{
            fontSize: '24px',
            fontWeight: 600,
            color: theme.text,
            lineHeight: 1.4,
            marginBottom: '48px',
          }}>
            {TAGLINE}
          </p>

          <Section title={WHY_THIS_EXISTS.title} theme={theme} marginBottom="32px">
            <p style={bodyStyle(theme)}>{WHY_THIS_EXISTS.body}</p>
          </Section>

          <Section title={HOW_IT_WORKS.title} theme={theme} marginBottom="36px">
            <p style={bodyStyle(theme)}>{HOW_IT_WORKS.body}</p>
          </Section>

          <Section title={ANIMAL_PERSONALITIES.title} theme={theme} marginBottom="40px">
            <p style={{ ...bodyStyle(theme), marginBottom: '20px' }}>{ANIMAL_PERSONALITIES.description}</p>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}>
              {ANIMAL_PERSONALITIES.animals.map((animal) => {
                const isLive = animal.status === 'live'
                return (
                  <div key={animal.slug} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '14px',
                    padding: '14px 18px',
                    borderRadius: '12px',
                    border: 'none',
                    background: isLive ? alpha(theme.primary, 0.03) : theme.surface,
                  }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: isLive ? alpha(theme.primary, 0.125) : theme.surface,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <Icon
                        icon={animal.icon}
                        width="18"
                        height="18"
                        style={{ color: isLive ? theme.primary : theme.textMuted }}
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '4px',
                      }}>
                        <span style={{
                          fontSize: '14px',
                          fontWeight: 600,
                          color: isLive ? theme.text : theme.textMuted,
                        }}>
                          {animal.name}
                        </span>
                        <span style={{
                          fontSize: '11px',
                          fontWeight: 500,
                          padding: '2px 8px',
                          borderRadius: '10px',
                            background: isLive ? alpha(theme.primary, 0.125) : theme.surface,
                          color: isLive ? theme.primary : theme.textMuted,
                        }}>
                          {isLive ? 'Live' : 'Coming Soon'}
                        </span>
                      </div>
                      <p style={{
                        margin: 0,
                        fontSize: '13px',
                        lineHeight: 1.5,
                        color: theme.textMuted,
                      }}>
                        {animal.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </Section>

          <Section title={CURRENT_STATUS.title} theme={theme} marginBottom="0">
            <p style={bodyStyle(theme)}>{CURRENT_STATUS.body}</p>
          </Section>

          <div style={{
            marginTop: '48px',
          }}>
            <p style={{
              margin: 0,
              fontSize: '12px',
              color: theme.textMuted,
              lineHeight: 1.6,
            }}>
              {CREDITS.body}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Section({
  title,
  children,
  theme,
  marginBottom,
}: {
  title: string
  children: React.ReactNode
  theme: ReturnType<typeof getTheme>
  marginBottom?: string
}) {
  return (
    <div style={{ marginBottom: marginBottom ?? '36px' }}>
        <h2 style={{
          margin: 0,
          marginBottom: '12px',
          fontSize: '13px',
          fontWeight: 600,
          color: theme.text,
          letterSpacing: '0.3px',
        }}>
        {title}
      </h2>
      {children}
    </div>
  )
}

function bodyStyle(theme: ReturnType<typeof getTheme>): React.CSSProperties {
  return {
    margin: 0,
    fontSize: '13px',
    lineHeight: 1.75,
    color: theme.textMuted,
  }
}
