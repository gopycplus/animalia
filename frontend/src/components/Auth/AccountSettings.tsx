import { useState } from 'react'
import { Icon } from '@iconify/react'
import { useAuthStore } from '../../store/authStore'
import { useAnimalStore } from '../../store/animalStore'
import { getTheme, alpha } from '../../theme'
import * as authApi from '../../api/auth'

interface Props {
  onNavigate: (view: 'chat' | 'about' | 'login' | 'signup' | 'account') => void
}

export function AccountSettings({ onNavigate }: Props) {
  const { user, signOut } = useAuthStore()
  const { selected, mode } = useAnimalStore()
  const theme = getTheme(selected, mode)
  const [confirmingSignOut, setConfirmingSignOut] = useState(false)
  const [verificationSent, setVerificationSent] = useState(false)
  const [verificationLoading, setVerificationLoading] = useState(false)
  const [signOutHovered, setSignOutHovered] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    onNavigate('chat')
  }

  if (!user) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: theme.background,
      }}>
        <div style={{ textAlign: 'center', color: theme.textMuted, fontSize: '14px' }}>
          Not signed in.
        </div>
      </div>
    )
  }

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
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
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = theme.sidebarHover; e.currentTarget.style.color = theme.text }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = theme.textMuted }}
        >
          <Icon icon="mdi:arrow-left" width="18" height="18" />
          Back
        </button>
        <span style={{ fontSize: '16px', fontWeight: 600, color: theme.text }}>
          Account
        </span>
      </div>

      <div style={{
        flex: 1,
        overflow: 'auto',
        padding: '32px 24px',
      }}>
        <div style={{
          maxWidth: '480px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: alpha(theme.primary, 0.125),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}>
              {user.image ? (
                <img src={user.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <Icon icon="mdi:account" width="28" height="28" style={{ color: theme.primary }} />
              )}
            </div>
            <div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: theme.text }}>
                {user.name || 'Unnamed'}
              </div>
              <div style={{ fontSize: '12px', color: theme.textMuted }}>
                {user.email}
              </div>
            </div>
          </div>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1px',
            borderRadius: '12px',
            overflow: 'hidden',
            background: theme.surface,
          }}>
            <div style={{
              padding: '16px',
              background: theme.background,
            }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: theme.text, marginBottom: '4px' }}>
                Email verification
              </div>
              <div style={{ fontSize: '12px', color: theme.textMuted }}>
                {user.emailVerified
                  ? 'Verified'
                  : 'Not verified'}
              </div>
              {!user.emailVerified && (
                <div style={{ marginTop: '10px' }}>
                  {verificationSent ? (
                    <span style={{ fontSize: '12px', color: theme.primary }}>Verification email sent!</span>
                  ) : (
                    <button
                      onClick={async () => {
                        setVerificationLoading(true)
                        try {
                          await authApi.sendVerificationEmail()
                          setVerificationSent(true)
                        } catch {
                          // ignore
                        } finally {
                          setVerificationLoading(false)
                        }
                      }}
                      disabled={verificationLoading}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: theme.primary,
                        cursor: verificationLoading ? 'not-allowed' : 'pointer',
                        fontSize: '12px',
                        fontWeight: 500,
                        padding: '4px 0',
                        opacity: verificationLoading ? 0.6 : 1,
                      }}
                    >
                      {verificationLoading ? 'Sending...' : 'Resend verification email'}
                    </button>
                  )}
                </div>
              )}
            </div>

            <div style={{
              padding: '16px',
              background: theme.background,
            }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: theme.text, marginBottom: '4px' }}>
                Connected accounts
              </div>
              <div style={{ fontSize: '12px', color: theme.textMuted }}>
                Managed through your OAuth providers
              </div>
            </div>

            <div style={{
              padding: '16px',
              background: theme.background,
            }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: theme.text, marginBottom: '4px' }}>
                Cloud sync
              </div>
              <div style={{ fontSize: '12px', color: theme.textMuted }}>
                Coming soon — your conversations will sync across devices
              </div>
            </div>
          </div>

          <div>
            {confirmingSignOut ? (
              <div style={{
                display: 'flex',
                gap: '8px',
                alignItems: 'center',
                padding: '12px 16px',
                borderRadius: '8px',
                border: `1px solid ${alpha(theme.error, 0.18)}`,
                background: alpha(theme.error, 0.05),
              }}>
                <span style={{ fontSize: '13px', color: theme.error }}>
                  Sign out of this device?
                </span>
                <button
                  onClick={handleSignOut}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '6px',
                    border: 'none',
                    background: theme.error,
                    color: theme.background,
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Sign out
                </button>
                <button
                  onClick={() => setConfirmingSignOut(false)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '6px',
                    border: 'none',
                    background: theme.surface,
                    color: theme.textMuted,
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmingSignOut(true)}
                onMouseEnter={() => setSignOutHovered(true)}
                onMouseLeave={() => setSignOutHovered(false)}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '8px',
                  border: `1px solid ${alpha(theme.error, 0.18)}`,
                  background: signOutHovered ? alpha(theme.error, 0.08) : 'transparent',
                  color: theme.error,
                  fontSize: '14px',
                  cursor: 'pointer',
                  transition: 'background-color 150ms',
                }}
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
