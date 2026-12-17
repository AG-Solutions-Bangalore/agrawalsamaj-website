import { useEffect, useState } from 'react'

/** Creates (and revokes) an object URL for a selected file. */
export function useFilePreview(file: File | null): string | undefined {
  const [url, setUrl] = useState<string | undefined>(undefined)

  useEffect(() => {
    if (!file) {
      setUrl(undefined)
      return
    }
    const objectUrl = URL.createObjectURL(file)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])

  return url
}

/** Builds a preview URL from an API relative filename, or returns undefined. */
export function apiAssetUrl(baseUrl: string, fileName: string | undefined): string | undefined {
  const trimmed = fileName?.trim()
  if (!trimmed) return undefined
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `${baseUrl}${encodeURIComponent(trimmed)}`
}
