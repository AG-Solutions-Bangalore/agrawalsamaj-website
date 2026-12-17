export interface JsonStore<T> {
  read: () => T
  write: (value: T) => void
  reset: () => void
}

/**
 * Small browser-persistence helper used by each module's own API layer.
 * Every module passes its own unique key, so module data stays isolated.
 */
export function createJsonStore<T>(key: string, seed: T): JsonStore<T> {
  const storageKey = `ask:${key}`

  return {
    read() {
      if (typeof window === 'undefined') return structuredClone(seed)
      try {
        const raw = window.localStorage.getItem(storageKey)
        if (!raw) return structuredClone(seed)
        return JSON.parse(raw) as T
      } catch {
        return structuredClone(seed)
      }
    },
    write(value) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(value))
      } catch {
        // Storage can be unavailable (private mode / quota); the UI still works in memory.
      }
    },
    reset() {
      try {
        window.localStorage.removeItem(storageKey)
      } catch {
        // Ignore storage errors.
      }
    },
  }
}

export function clone<T>(value: T): T {
  return structuredClone(value)
}

export function wait(ms = 160): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}
