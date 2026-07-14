import type { Animal } from '../types'

export interface AnimalTheme {
  primary: string
  secondary: string
  accent: string
  error: string
  background: string
  surface: string
  sidebar: string
  sidebarHover: string
  bubbleUser: string
  bubbleAssistant: string
  text: string
  textMuted: string
  border: string
  fontFamily?: string
}

const mist: AnimalTheme = {
  primary: '#8ba4b4',
  secondary: '#a8bcc8',
  accent: '#c9a9a6',
  error: '#ef4444',
  background: '#171a21',
  surface: '#26303d',
  sidebar: '#0d1015',
  sidebarHover: '#1e2530',
  bubbleUser: '#5c7a8a',
  bubbleAssistant: '#262c38',
  text: '#e2e6ea',
  textMuted: '#8a929f',
  border: 'rgba(139, 164, 180, 0.08)',
}

const husky: AnimalTheme = {
  primary: '#a0c4e8',
  secondary: '#b8d4ee',
  accent: '#c4956a',
  error: '#ef4444',
  background: '#1a1e24',
  surface: '#2a3648',
  sidebar: '#0d1015',
  sidebarHover: '#212936',
  bubbleUser: '#3d5a80',
  bubbleAssistant: '#2a3040',
  text: '#e8edf2',
  textMuted: '#8899aa',
  border: 'rgba(160, 196, 232, 0.08)',
}

const silver: AnimalTheme = {
  primary: '#a8b8c8',
  secondary: '#c0ccd8',
  accent: '#b088c8',
  error: '#ef4444',
  background: '#12141a',
  surface: '#222a38',
  sidebar: '#080a0e',
  sidebarHover: '#181e28',
  bubbleUser: '#3a4466',
  bubbleAssistant: '#242830',
  text: '#d8dce4',
  textMuted: '#788898',
  border: 'rgba(168, 184, 200, 0.08)',
}

export const themes: Record<string, AnimalTheme> = {
  cat: mist,
  dog: husky,
  owl: silver,
}

export function getTheme(animal: Animal | null): AnimalTheme {
  if (animal && themes[animal.slug]) {
    return themes[animal.slug]
  }
  return mist
}
