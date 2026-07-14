import { create } from 'zustand'
import type { Animal } from '../types'
import { getAnimals } from '../api/animals'
import { storage } from '../storage'

interface AnimalState {
  animals: Animal[]
  selected: Animal | null
  languageMode: 'transformed' | 'original'
  load: () => Promise<void>
  select: (slug: string) => void
  toggleLanguageMode: () => void
}

export const useAnimalStore = create<AnimalState>((set, get) => ({
  animals: [],
  selected: null,
  languageMode: 'transformed',

  load: async () => {
    try {
      const animals = await getAnimals()
      const savedSlug = storage.getSelectedAnimal()
      const savedMode = storage.getLanguageMode()

      const selected = savedSlug
        ? animals.find((a) => a.slug === savedSlug) ?? animals[0]
        : animals[0] ?? null

      set({
        animals,
        selected,
        languageMode: savedMode ?? 'transformed',
      })
    } catch {
      const savedMode = storage.getLanguageMode()
      set({
        languageMode: savedMode ?? 'transformed',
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
}))
