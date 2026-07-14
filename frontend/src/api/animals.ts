import { api } from './client'
import type { Animal } from '../types'

export async function getAnimals(): Promise<Animal[]> {
  return api.get<Animal[]>('/animals')
}
