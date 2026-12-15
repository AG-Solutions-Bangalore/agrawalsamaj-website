import { useCallback, useEffect, useState } from 'react'

interface LoaderState<T> {
  data: T | null
  error: boolean
  reload: () => void
}

/**
 * Generic async loader for module API calls.
 * `key` identifies parameter-driven loaders (for example a category or wing id).
 */
export function useLoader<T>(loader: () => Promise<T>, key: string | number = ''): LoaderState<T> {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setError(false)
    loader()
      .then((result) => {
        if (active) setData(result)
      })
      .catch(() => {
        if (active) setError(true)
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, key])

  const reload = useCallback(() => setAttempt((value) => value + 1), [])

  return { data, error, reload }
}
