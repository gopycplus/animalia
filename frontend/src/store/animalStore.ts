import { create } from 'zustand'
import type { Animal } from '../types'
import { getAnimals } from '../api/animals'
import { storage } from '../storage'

interface AnimalState {
  animals: Animal[]
  selected: Animal | null
  languageMode: 'transformed' | 'original'
  mode: 'dark' | 'light'
  load: () => Promise<void>
  select: (slug: string) => void
  toggleLanguageMode: () => void
  toggleMode: () => void
}

export const useAnimalStore = create<AnimalState>((set, get) => ({
  animals: [],
  selected: null,
  languageMode: 'transformed',
  mode: 'dark',

  load: async () => {
    try {
      const animals = await getAnimals()
      const savedSlug = storage.getSelectedAnimal()
      const savedMode = storage.getLanguageMode()
      const savedThemeMode = storage.getMode()

      const selected = savedSlug
        ? animals.find((a) => a.slug === savedSlug) ?? animals[0]
        : animals[0] ?? null

      set({
        animals,
        selected,
        languageMode: savedMode ?? 'transformed',
        mode: savedThemeMode ?? 'dark',
      })
    } catch {
      const savedMode = storage.getLanguageMode()
      const savedThemeMode = storage.getMode()
      set({
        languageMode: savedMode ?? 'transformed',
        mode: savedThemeMode ?? 'dark',
      })
    }
  },

  select: (slug) => {
    const animal = get().animals.find((a) => a.slug === slug) ?? null
    set({ selected: animal })
    if (animal) storage.setSelectedAnimal(animal.slug)
  },

  toggleLanguageMode: () =>
    set((s) => {
      const next = s.languageMode === 'transformed' ? 'original' : 'transformed'
      storage.setLanguageMode(next)
      return { languageMode: next }
    }),

  toggleMode: () =>
    set((s) => {
      const next = s.mode === 'dark' ? 'light' : 'dark'
      storage.setMode(next)
      return { mode: next }
    }),
}))
