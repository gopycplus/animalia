import type { ReactNode } from 'react'
import { useAnimalStore } from '../../store/animalStore'
import { getTheme } from '../../theme'

interface Props {
  children: ReactNode
}

export function ThemeProvider({ children }: Props) {
  const { selected } = useAnimalStore()
  const theme = getTheme(selected)

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: theme.background,
      color: theme.text,
      fontFamily: theme.fontFamily ?? "'Inter', -apple-system, sans-serif",
    }}>
      {children}
    </div>
  )
}
