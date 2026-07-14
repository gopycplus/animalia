import { localStorageProvider } from './localStorage'
import type { StorageProvider } from './types'

export type { StorageProvider }
export { localStorageProvider }

export const storage: StorageProvider = localStorageProvider
