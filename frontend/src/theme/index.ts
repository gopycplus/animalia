import type { Animal } from '../types'

export interface AnimalTheme {
  primary: string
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
  fontFamily: string
}

const FONT_STACK = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"

const mist: AnimalTheme = {
  primary: 'oklch(58% 0.09 285)',
  accent: 'oklch(68% 0.06 30)',
  error: 'oklch(60% 0.22 30)',
  background: 'oklch(18% 0.025 285)',
  surface: 'oklch(28% 0.03 285)',
  sidebar: 'oklch(13% 0.02 285)',
  sidebarHover: 'oklch(23% 0.025 285)',
  bubbleUser: 'oklch(36% 0.05 285)',
  bubbleAssistant: 'oklch(25% 0.025 285)',
  text: 'oklch(92% 0.01 285)',
  textMuted: 'oklch(66% 0.025 285)',
  border: 'oklch(58% 0.09 285 / 0.10)',
  fontFamily: FONT_STACK,
}

const mistLight: AnimalTheme = {
  primary: 'oklch(50% 0.08 285)',
  accent: 'oklch(58% 0.05 30)',
  error: 'oklch(55% 0.2 30)',
  background: 'oklch(94% 0.01 285)',
  surface: 'oklch(87% 0.015 285)',
  sidebar: 'oklch(96% 0.008 285)',
  sidebarHover: 'oklch(91% 0.012 285)',
  bubbleUser: 'oklch(74% 0.04 285)',
  bubbleAssistant: 'oklch(89% 0.015 285)',
  text: 'oklch(18% 0.01 285)',
  textMuted: 'oklch(46% 0.02 285)',
  border: 'oklch(50% 0.08 285 / 0.12)',
  fontFamily: FONT_STACK,
}

const husky: AnimalTheme = {
  primary: 'oklch(70% 0.06 240)',
  accent: 'oklch(65% 0.06 50)',
  error: 'oklch(60% 0.22 30)',
  background: 'oklch(20% 0.02 260)',
  surface: 'oklch(30% 0.025 260)',
  sidebar: 'oklch(14% 0.015 260)',
  sidebarHover: 'oklch(24% 0.02 260)',
  bubbleUser: 'oklch(38% 0.035 250)',
  bubbleAssistant: 'oklch(28% 0.025 260)',
  text: 'oklch(92% 0.01 260)',
  textMuted: 'oklch(66% 0.025 260)',
  border: 'oklch(70% 0.06 240 / 0.10)',
  fontFamily: FONT_STACK,
}

const huskyLight: AnimalTheme = {
  primary: 'oklch(60% 0.05 240)',
  accent: 'oklch(55% 0.05 50)',
  error: 'oklch(55% 0.2 30)',
  background: 'oklch(95% 0.008 260)',
  surface: 'oklch(88% 0.012 260)',
  sidebar: 'oklch(97% 0.005 260)',
  sidebarHover: 'oklch(92% 0.01 260)',
  bubbleUser: 'oklch(78% 0.03 250)',
  bubbleAssistant: 'oklch(90% 0.01 260)',
  text: 'oklch(18% 0.01 260)',
  textMuted: 'oklch(48% 0.02 260)',
  border: 'oklch(60% 0.05 240 / 0.12)',
  fontFamily: FONT_STACK,
}

const silver: AnimalTheme = {
  primary: 'oklch(68% 0.03 250)',
  accent: 'oklch(62% 0.06 310)',
  error: 'oklch(60% 0.22 30)',
  background: 'oklch(17% 0.015 270)',
  surface: 'oklch(27% 0.02 270)',
  sidebar: 'oklch(12% 0.015 270)',
  sidebarHover: 'oklch(22% 0.02 270)',
  bubbleUser: 'oklch(35% 0.035 260)',
  bubbleAssistant: 'oklch(25% 0.025 270)',
  text: 'oklch(91% 0.01 270)',
  textMuted: 'oklch(64% 0.02 270)',
  border: 'oklch(68% 0.03 250 / 0.10)',
  fontFamily: FONT_STACK,
}

const silverLight: AnimalTheme = {
  primary: 'oklch(55% 0.025 250)',
  accent: 'oklch(52% 0.05 310)',
  error: 'oklch(55% 0.2 30)',
  background: 'oklch(93% 0.008 270)',
  surface: 'oklch(86% 0.012 270)',
  sidebar: 'oklch(96% 0.005 270)',
  sidebarHover: 'oklch(90% 0.01 270)',
  bubbleUser: 'oklch(76% 0.03 260)',
  bubbleAssistant: 'oklch(89% 0.01 270)',
  text: 'oklch(18% 0.01 270)',
  textMuted: 'oklch(46% 0.015 270)',
  border: 'oklch(55% 0.025 250 / 0.12)',
  fontFamily: FONT_STACK,
}

export const themes: Record<string, AnimalTheme> = {
  cat: mist,
  dog: husky,
  owl: silver,
}

export const lightThemes: Record<string, AnimalTheme> = {
  cat: mistLight,
  dog: huskyLight,
  owl: silverLight,
}

export const neutralDark: AnimalTheme = {
  primary: 'oklch(55% 0.04 270)',
  accent: 'oklch(55% 0.04 270)',
  error: 'oklch(60% 0.22 30)',
  background: 'oklch(15% 0.01 270)',
  surface: 'oklch(24% 0.015 270)',
  sidebar: 'oklch(15% 0.01 270)',
  sidebarHover: 'oklch(20% 0.015 270)',
  bubbleUser: 'oklch(30% 0.02 270)',
  bubbleAssistant: 'oklch(22% 0.015 270)',
  text: 'oklch(90% 0.01 270)',
  textMuted: 'oklch(60% 0.015 270)',
  border: 'oklch(55% 0.04 270 / 0.10)',
  fontFamily: FONT_STACK,
}

export const neutralLight: AnimalTheme = {
  primary: 'oklch(45% 0.035 270)',
  accent: 'oklch(45% 0.035 270)',
  error: 'oklch(55% 0.2 30)',
  background: 'oklch(96% 0.005 270)',
  surface: 'oklch(90% 0.008 270)',
  sidebar: 'oklch(96% 0.005 270)',
  sidebarHover: 'oklch(93% 0.008 270)',
  bubbleUser: 'oklch(82% 0.015 270)',
  bubbleAssistant: 'oklch(92% 0.008 270)',
  text: 'oklch(18% 0.01 270)',
  textMuted: 'oklch(46% 0.015 270)',
  border: 'oklch(45% 0.035 270 / 0.12)',
  fontFamily: FONT_STACK,
}

export function getTheme(animal: Animal | null, mode: 'dark' | 'light' = 'dark'): AnimalTheme {
  const key = animal?.slug ?? 'cat'
  const source = mode === 'light' ? lightThemes : themes
  if (source[key]) return source[key]
  return mist
}

export function alpha(color: string, opacity: number): string {
  return color.replace(')', ` / ${opacity})`)
}
