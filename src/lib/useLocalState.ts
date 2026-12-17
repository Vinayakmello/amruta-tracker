import { useCallback, useEffect, useState } from 'react'

/** useState persisted to localStorage (this device only). */
export function useLocalState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage full / private mode */ }
  }, [key, value])
  const update = useCallback((fn: (v: T) => T) => setValue(fn), [])
  return [value, update] as const
}
