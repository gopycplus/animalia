import type { ReactNode } from 'react'
import { useAnimalStore } from '../../store/animalStore'
import { getTheme } from '../../theme'

interface Props {
  children: ReactNode
}

export function ThemeProvider({ children }: Props) {
  const { selected, mode } = useAnimalStore()
  const theme = getTheme(selected, mode)

  return (
    <div style={{
      width: '100%',
      height: '100vh',
      background: theme.background,
      color: theme.text,
      fontFamily: theme.fontFamily,
    }}>
      {children}
    </div>
  )
}
