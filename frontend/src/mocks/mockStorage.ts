export interface MockStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export function createMemoryStorage(): MockStorage {
  const values = new Map<string, string>()

  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value)
    },
    removeItem: (key) => {
      values.delete(key)
    },
  }
}

export function resolveDefaultMockStorage(): MockStorage {
  if (typeof window !== 'undefined') {
    try {
      return window.localStorage
    } catch {
      return createMemoryStorage()
    }
  }

  return createMemoryStorage()
}
