const AUTH_BASE = import.meta.env.VITE_AUTH_URL || '/api/auth'

export interface AuthUser {
  id: string
  email: string
  emailVerified: boolean
  name: string | null
  image: string | null
}

export interface AuthSession {
  user: AuthUser
  session: {
    id: string
    expiresAt: string
    token: string
  } | null
}

function parseError(body: string): string {
  try {
    const json = JSON.parse(body)
    return json.message || json.error || body
  } catch {
    return body
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${AUTH_BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const body = await res.text()
    throw new Error(parseError(body))
  }
  return res.json()
}

export async function signUp(email: string, password: string, name: string): Promise<AuthSession> {
  return request('/sign-up/email', {
    method: 'POST',
    body: JSON.stringify({ email, password, name }),
  })
}

export async function signIn(email: string, password: string): Promise<AuthSession> {
  return request('/sign-in/email', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export async function signOut(): Promise<void> {
  const res = await fetch(`${AUTH_BASE}/sign-out`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  })
  if (!res.ok) {
    console.warn('Sign-out request failed, clearing client state anyway')
  }
}

export async function getSession(): Promise<AuthSession | null> {
  try {
    const data = await request<AuthSession>('/get-session')
    return data.user ? data : null
  } catch {
    return null
  }
}

export async function sendPasswordReset(email: string): Promise<void> {
  await request('/forget-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

export async function resetPassword(token: string, password: string): Promise<void> {
  await request('/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, password }),
  })
}

export async function sendVerificationEmail(): Promise<void> {
  const session = await getSession()
  if (!session?.user) throw new Error('Not authenticated')
  await request('/send-verification-email', {
    method: 'POST',
    body: JSON.stringify({ email: session.user.email }),
  })
}
