import { useState, useEffect } from 'react'
import { ThemeProvider } from './components/Layout/ThemeProvider'
import { Sidebar } from './components/Layout/Sidebar'
import { TopBar } from './components/Layout/TopBar'
import { ChatWindow } from './components/Chat/ChatWindow'
import { AboutPage } from './components/About/AboutPage'
import { LoginPage } from './components/Auth/LoginPage'
import { SignupPage } from './components/Auth/SignupPage'
import { AccountSettings } from './components/Auth/AccountSettings'
import { useAnimalStore } from './store/animalStore'
import { useChatStore } from './store/chatStore'
import { useAuthStore } from './store/authStore'

type View = 'chat' | 'about' | 'login' | 'signup' | 'account'

function AuthGate({ children, view, onNavigate }: {
  children: React.ReactNode
  view: View
  onNavigate: (v: View) => void
}) {
  const { isAuthenticated, isLoading } = useAuthStore()

  if (isLoading) {
    return null
  }

  if (!isAuthenticated && view !== 'login' && view !== 'signup') {
    return <LoginPage onNavigate={onNavigate} />
  }

  return <>{children}</>
}

export default function App() {
  const [view, setView] = useState<View>('chat')
  const { load } = useAnimalStore()
  const { restore } = useChatStore()
  const { loadSession } = useAuthStore()

  useEffect(() => {
    loadSession()
    load()
    restore()
  }, [load, restore, loadSession])

  return (
    <ThemeProvider>
      {view === 'login' || view === 'signup' ? (
        <>
          {view === 'login' && <LoginPage onNavigate={setView} />}
          {view === 'signup' && <SignupPage onNavigate={setView} />}
        </>
      ) : (
        <AuthGate view={view} onNavigate={setView}>
          <div style={{
            display: 'flex',
            height: '100vh',
            width: '100vw',
          }}>
            <Sidebar currentView={view} onNavigate={setView} />
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0,
              minHeight: 0,
            }}>
              {view === 'chat' && (
                <>
                  <TopBar />
                  <div key="chat-content" style={{ flex: 1, overflow: 'hidden', minHeight: 0 }}>
                    <ChatWindow />
                  </div>
                </>
              )}
              {view === 'about' && (
                <div key="about-content" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                  <AboutPage onNavigate={setView} />
                </div>
              )}
              {view === 'account' && (
                <AccountSettings onNavigate={setView} />
              )}
            </div>
          </div>
        </AuthGate>
      )}
    </ThemeProvider>
  )
}
