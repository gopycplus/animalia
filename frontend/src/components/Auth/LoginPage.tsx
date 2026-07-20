import { useState, type FormEvent } from 'react'
import { Icon } from '@iconify/react'
import { useAuthStore } from '../../store/authStore'
import { neutralDark, neutralLight, alpha } from '../../theme'

interface Props {
  onNavigate: (view: 'chat' | 'about' | 'login' | 'signup' | 'account') => void
}

export function LoginPage({ onNavigate }: Props) {
  const { signIn } = useAuthStore()
  const mode = typeof window !== 'undefined' ? (localStorage.getItem('animalia:mode') as 'dark' | 'light' || 'dark') : 'dark'
  const theme = mode === 'light' ? neutralLight : neutralDark

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [submitHovered, setSubmitHovered] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
      onNavigate('chat')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: theme.background,
      padding: '24px',
      boxSizing: 'border-box',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '400px',
        display: 'flex',
        flexDirection: 'column',
        gap: '32px',
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
        }}>
          <img src="/Logo.png" alt="Animalia" width="64" height="64" style={{ borderRadius: '14px' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'center' }}>
            <div style={{
              fontSize: '24px',
              fontWeight: 650,
              color: theme.text,
              letterSpacing: '-0.03em',
              lineHeight: 1.2,
            }}>
              Sign in
            </div>
            <div style={{
              fontSize: '14px',
              color: theme.textMuted,
              lineHeight: 1.5,
            }}>
              Welcome back to Animalia
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {error && (
            <div style={{
              padding: '12px 14px',
              borderRadius: '10px',
              background: alpha(theme.error, 0.08),
              color: theme.error,
              fontSize: '13px',
              lineHeight: 1.5,
              border: `1px solid ${alpha(theme.error, 0.15)}`,
            }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 500, color: theme.text, letterSpacing: '0.01em' }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                placeholder="you@example.com"
                required
                autoComplete="email"
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: '10px',
                  border: `1px solid ${focusedField === 'email' ? theme.primary : alpha(theme.textMuted, 0.19)}`,
                  background: theme.surface,
                  color: theme.text,
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border-color 150ms',
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '13px', fontWeight: 500, color: theme.text, letterSpacing: '0.01em' }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                style={{
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: '10px',
                  border: `1px solid ${focusedField === 'password' ? theme.primary : alpha(theme.textMuted, 0.19)}`,
                  background: theme.surface,
                  color: theme.text,
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border-color 150ms',
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            onMouseEnter={() => setSubmitHovered(true)}
            onMouseLeave={() => setSubmitHovered(false)}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '10px',
              border: 'none',
              background: loading ? theme.textMuted : (submitHovered ? alpha(theme.primary, 0.88) : theme.primary),
              color: theme.background,
              fontSize: '14px',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background-color 150ms',
            }}
          >
            {loading ? 'Signing in\u2026' : 'Sign in'}
          </button>
        </form>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <div style={{ flex: 1, height: '1px', background: theme.border }} />
          <span style={{ fontSize: '12px', color: theme.textMuted, flexShrink: 0 }}>or</span>
          <div style={{ flex: 1, height: '1px', background: theme.border }} />
        </div>

        <button
          onClick={() => {
            const authUrl = import.meta.env.VITE_AUTH_URL || '/api/auth'
            window.location.href = `${authUrl}/oauth2/authorize?provider=google`
          }}
          style={{
            width: '100%',
            padding: '11px',
            borderRadius: '10px',
            border: `1px solid ${theme.border}`,
            background: 'transparent',
            color: theme.text,
            fontSize: '14px',
            fontWeight: 500,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            transition: 'background-color 150ms',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = theme.surface }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
        >
          <Icon icon="mdi:google" width="18" height="18" />
          Continue with Google
        </button>

        <div style={{
          textAlign: 'center',
          fontSize: '13px',
          color: theme.textMuted,
          lineHeight: 1.5,
        }}>
          Don't have an account?{' '}
          <button
            onClick={() => onNavigate('signup')}
            style={{
              border: 'none',
              background: 'transparent',
              color: theme.primary,
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 600,
              padding: 0,
              letterSpacing: '0.01em',
            }}
          >
            Sign up
          </button>
        </div>
      </div>
    </div>
  )
}
