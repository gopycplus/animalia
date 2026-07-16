import { useState, useEffect, useCallback, useRef } from 'react'
import { Icon } from '@iconify/react'
import { useAnimalStore } from '../../store/animalStore'
import { useChatStore } from '../../store/chatStore'
import { useAuthStore } from '../../store/authStore'
import { getTheme, alpha } from '../../theme'

interface NavItemProps {
  icon: string
  label: string
  active?: boolean
  onClick?: () => void
}

function NavItem({ icon, label, active, onClick }: NavItemProps) {
  const { selected, mode } = useAnimalStore()
  const theme = getTheme(selected, mode)

  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        width: '100%',
        padding: '10px 12px',
        border: 'none',
        borderRadius: '8px',
        background: active ? alpha(theme.primary, 0.03) : 'transparent',
        color: active ? theme.text : theme.textMuted,
        fontSize: '14px',
        cursor: 'pointer',
        transition: 'background-color 150ms, color 150ms',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = theme.sidebarHover }}
      onMouseLeave={(e) => { e.currentTarget.style.background = active ? theme.sidebarHover : 'transparent' }}
    >
      <Icon icon={icon} width="18" height="18" style={{ flexShrink: 0, color: active ? theme.primary : undefined }} />
      <span>{label}</span>
    </button>
  )
}

function getGroupLabel(updatedAt: string): string {
  const now = new Date()
  const date = new Date(updatedAt)

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate())

  const diffDays = Math.round((today.getTime() - target.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays <= 7) return 'Last 7 Days'
  return 'Older'
}

interface ConversationItemProps {
  conversation: {
    id: string
    title: string | null
    updated_at: string
    animal_slug: string
  }
  isActive: boolean
  onSelect: (id: string) => void
  onRename: (id: string, title: string) => void
  onDelete: (id: string) => void
}

function ConversationItem({ conversation, isActive, onSelect, onRename, onDelete }: ConversationItemProps) {
  const { selected, mode } = useAnimalStore()
  const theme = getTheme(selected, mode)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(conversation.title ?? '')
  const [showConfirm, setShowConfirm] = useState(false)
  const [hovered, setHovered] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [editing])

  const handleSave = useCallback(() => {
    const trimmed = draft.trim()
    if (trimmed && trimmed !== conversation.title) {
      onRename(conversation.id, trimmed)
    }
    setEditing(false)
  }, [draft, conversation.id, conversation.title, onRename])

  const handleDelete = useCallback(() => {
    setShowConfirm(false)
    onDelete(conversation.id)
  }, [conversation.id, onDelete])

  const iconKey = conversation.animal_slug === 'cat'
    ? 'solar:cat-bold'
    : conversation.animal_slug === 'dog'
      ? 'boxicons:dog-filled'
      : 'material-symbols:owl'

  const bgColor = isActive
    ? alpha(theme.primary, 0.12)
    : hovered
      ? theme.sidebarHover
      : 'transparent'

  return (
    <div
      className="sidebar-conversation-item"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 12px',
        borderRadius: '8px',
        cursor: 'pointer',
        background: bgColor,
        transition: 'background-color 150ms',
        position: 'relative',
        marginBottom: '2px',
        minHeight: '36px',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => { if (!editing) onSelect(conversation.id) }}
    >
      <Icon
        icon={iconKey}
        width="14"
        height="14"
        style={{ color: isActive ? theme.primary : theme.textMuted, flexShrink: 0 }}
      />

      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave()
            if (e.key === 'Escape') { setDraft(conversation.title ?? ''); setEditing(false) }
          }}
          onBlur={handleSave}
          onClick={(e) => e.stopPropagation()}
          style={{
            flex: 1,
            border: `1px solid ${theme.primary}`,
            borderRadius: '4px',
            padding: '2px 6px',
            fontSize: '12px',
            background: theme.sidebar,
            color: theme.text,
            outline: 'none',
            minWidth: 0,
          }}
        />
      ) : (
          <span
            style={{
              flex: 1,
              fontSize: '12px',
              color: isActive ? theme.text : theme.textMuted,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {conversation.title || 'New Chat'}
          </span>
      )}

      {!editing && (
        <div
          style={{
            display: 'flex',
            gap: '2px',
            opacity: isActive ? 1 : 0,
            transition: 'opacity 0.15s ease',
            flexShrink: 0,
          }}
          className="sidebar-conversation-actions"
          onMouseEnter={() => { }}
        >
          {showConfirm ? (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); handleDelete() }}
                style={{
                  border: 'none', background: 'transparent', cursor: 'pointer',
                  color: theme.error, fontSize: '11px', padding: '2px 4px',
                }}
              >
                Confirm
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setShowConfirm(false) }}
                style={{
                  border: 'none', background: 'transparent', cursor: 'pointer',
                  color: theme.textMuted, fontSize: '11px', padding: '2px 4px',
                }}
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); setDraft(conversation.title ?? ''); setEditing(true) }}
                style={{
                  border: 'none', background: 'transparent', cursor: 'pointer',
                  color: theme.textMuted, padding: '2px', display: 'flex',
                }}
                title="Rename"
              >
                <Icon icon="mdi:pencil" width="14" height="14" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setShowConfirm(true) }}
                style={{
                  border: 'none', background: 'transparent', cursor: 'pointer',
                  color: theme.textMuted, padding: '2px', display: 'flex',
                }}
                title="Delete"
              >
                <Icon icon="mdi:trash-can-outline" width="14" height="14" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}

type View = 'chat' | 'about' | 'login' | 'signup' | 'account'

interface SidebarProps {
  currentView: View
  onNavigate: (view: View) => void
}

export function Sidebar({ currentView, onNavigate }: SidebarProps) {
  const { selected, select, mode } = useAnimalStore()
  const { user, isAuthenticated } = useAuthStore()
  const {
    conversations,
    conversationId,
    newChat,
    switchConversation,
    renameConversation,
    deleteConversation,
  } = useChatStore()
  const theme = getTheme(selected, mode)

  const handleSwitch = (id: string) => {
    onNavigate('chat')
    const conv = conversations.find(c => c.id === id)
    if (conv) select(conv.animal_slug)
    switchConversation(id)
  }

  const grouped: Record<string, typeof conversations> = {}
  for (const conv of conversations) {
    const label = getGroupLabel(conv.updated_at)
    if (!grouped[label]) grouped[label] = []
    grouped[label].push(conv)
  }

  const groupOrder = ['Today', 'Yesterday', 'Last 7 Days', 'Older']

  return (
    <div style={{
      width: '260px',
      minWidth: '260px',
      height: '100vh',
      background: theme.sidebar,
      display: 'flex',
      flexDirection: 'column',
      borderRight: `1px solid ${theme.border}`,
    }}>
      <div style={{
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        borderBottom: `1px solid ${theme.border}`,
      }}>
        <Icon
          icon={selected?.slug === 'cat' ? 'solar:cat-bold' : selected?.slug === 'dog' ? 'boxicons:dog-filled' : selected?.slug === 'owl' ? 'material-symbols:owl' : 'solar:cat-bold'}
          width="22"
          height="22"
          style={{ color: theme.primary, flexShrink: 0 }}
        />
        <span style={{
          fontSize: '18px',
          fontWeight: 700,
          color: theme.text,
          letterSpacing: '0.5px',
        }}>
          Animalia
        </span>
      </div>

      <div style={{ padding: '0 12px', marginTop: '8px', marginBottom: '8px' }}>
        <button
          onClick={() => { newChat(selected?.slug ?? 'cat'); onNavigate('chat') }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            width: '100%',
            padding: '10px 12px',
            border: 'none',
            borderRadius: '8px',
            background: theme.surface,
            color: theme.text,
            fontSize: '14px',
            cursor: 'pointer',
            transition: 'background-color 150ms',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = theme.sidebarHover }}
          onMouseLeave={(e) => { e.currentTarget.style.background = theme.surface }}
        >
          <Icon icon="mdi:plus" width="20" height="20" style={{ flexShrink: 0, color: theme.primary }} />
          <span>New Chat</span>
        </button>
      </div>

      <div style={{
        padding: '0 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
        marginBottom: '8px',
      }}>
        <NavItem icon="mdi:information-outline" label="About Us" active={currentView === 'about'} onClick={() => onNavigate('about')} />
      </div>

      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '8px 8px 0',
        borderTop: `1px solid ${theme.border}`,
      }}>
        {groupOrder.map((group) => {
          const items = grouped[group]
          if (!items || items.length === 0) return null
          return (
            <div key={group} style={{ marginBottom: '8px' }}>
              <div style={{
                padding: '4px 12px 6px',
                fontSize: '10px',
                fontWeight: 700,
                color: theme.textMuted,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}>
                {group}
              </div>
              {items.map((conv) => (
                <ConversationItem
                  key={conv.id}
                  conversation={conv}
                  isActive={conv.id === conversationId}
                  onSelect={handleSwitch}
                  onRename={renameConversation}
                  onDelete={deleteConversation}
                />
              ))}
            </div>
          )
        })}
      </div>

      <div style={{
        padding: '16px 12px 12px',
        borderTop: `1px solid ${theme.border}`,
      }}>
        {isAuthenticated && user ? (
          <button
            onClick={() => onNavigate('account')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              width: '100%',
              padding: '8px 10px',
              border: 'none',
              borderRadius: '8px',
              background: currentView === 'account' ? theme.sidebarHover : 'transparent',
              color: theme.textMuted,
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'background-color 150ms',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = theme.sidebarHover }}
            onMouseLeave={(e) => { if (currentView !== 'account') e.currentTarget.style.background = 'transparent' }}
          >
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: alpha(theme.primary, 0.125),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              flexShrink: 0,
            }}>
              {user.image ? (
                <img src={user.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <Icon icon="mdi:account" width="18" height="18" style={{ color: theme.primary }} />
              )}
            </div>
            <div style={{ textAlign: 'left', minWidth: 0 }}>
              <div style={{ color: theme.text, fontSize: '13px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.name || 'User'}
              </div>
              <div style={{ fontSize: '10px', color: theme.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.email}
              </div>
            </div>
          </button>
        ) : (
          <button
            onClick={() => onNavigate('login')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              width: '100%',
              padding: '8px 10px',
              border: 'none',
              borderRadius: '8px',
              background: 'transparent',
              color: theme.textMuted,
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'background-color 150ms',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = theme.sidebarHover }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent' }}
          >
            <Icon icon="mdi:account-circle" width="32" height="32" style={{ color: theme.primary, flexShrink: 0 }} />
            <div style={{ textAlign: 'left' }}>
              <div style={{ color: theme.text, fontSize: '13px', fontWeight: 500 }}>Sign in</div>
              <div style={{ fontSize: '10px', color: theme.textMuted }}>Account</div>
            </div>
          </button>
        )}
      </div>
    </div>
  )
}
