import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useAnimalStore } from '../../store/animalStore'
import { getTheme } from '../../theme'

interface Props {
  onNavigate: (view: 'chat' | 'about' | 'login' | 'signup' | 'account') => void
}

export function SignupPage({ onNavigate }: Props) {
  const { signUp } = useAuthStore()
  const { selected } = useAnimalStore()
  const theme = getTheme(selected)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [focusedField, setFocusedField] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    setLoading(true)
    try {
      await signUp(email, password, name)
      onNavigate('chat')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create account.')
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
        gap: '24px',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: '24px',
            fontWeight: 700,
            color: theme.text,
            marginBottom: '8px',
          }}>
            Create an account
          </div>
          <div style={{ fontSize: '14px', color: theme.textMuted }}>
            Start chatting with your favorite animals
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {error && (
            <div style={{
              padding: '10px 14px',
              borderRadius: '8px',
              background: '#ef4444' + '15',
              color: '#ef4444',
              fontSize: '13px',
              border: '1px solid #ef4444' + '30',
            }}>
              {error}
            </div>
          )}

          <div>
            <label style={{ fontSize: '13px', color: theme.textMuted, marginBottom: '6px', display: 'block' }}>
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField(null)}
              placeholder="Your name"
              required
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                border: 'none',
                background: theme.surface,
                color: theme.text,
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box',
                boxShadow: focusedField === 'name' ? `0 0 0 2px ${theme.primary}40` : 'none',
                transition: 'box-shadow 0.15s ease',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '13px', color: theme.textMuted, marginBottom: '6px', display: 'block' }}>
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
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                border: 'none',
                background: theme.surface,
                color: theme.text,
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box',
                boxShadow: focusedField === 'email' ? `0 0 0 2px ${theme.primary}40` : 'none',
                transition: 'box-shadow 0.15s ease',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '13px', color: theme.textMuted, marginBottom: '6px', display: 'block' }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
              placeholder="At least 8 characters"
              required
              minLength={8}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                border: 'none',
                background: theme.surface,
                color: theme.text,
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box',
                boxShadow: focusedField === 'password' ? `0 0 0 2px ${theme.primary}40` : 'none',
                transition: 'box-shadow 0.15s ease',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '8px',
              border: 'none',
              background: loading ? theme.textMuted : theme.primary,
              color: '#fff',
              fontSize: '14px',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => { if (!loading) e.currentTarget.style.filter = 'brightness(1.1)' }}
            onMouseLeave={(e) => { e.currentTarget.style.filter = 'none' }}
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '13px', color: theme.textMuted }}>
          Already have an account?{' '}
          <button
            onClick={() => onNavigate('login')}
            style={{
              border: 'none',
              background: 'transparent',
              color: theme.primary,
              cursor: 'pointer',
              fontSize: '13px',
              fontWeight: 500,
              padding: 0,
            }}
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  )
}
