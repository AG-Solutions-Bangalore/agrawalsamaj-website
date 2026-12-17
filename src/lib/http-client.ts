import { API_CONFIG } from '@/constants'

export interface ImageUrlEntry {
  image_for: string
  image_url: string
}

export interface ApiListResponse<T> {
  data: T[]
  image_url?: ImageUrlEntry[]
}

export interface ApiItemResponse<T> {
  data: T | null
  image_url?: ImageUrlEntry[]
}

export interface ApiMutationResponse {
  status?: boolean | number | string
  success?: boolean
  message?: string
  data?: unknown
}

export class ApiError extends Error {
  status: number
  endpoint: string

  constructor(message: string, status: number, endpoint: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.endpoint = endpoint
  }
}

function getApiBaseUrl(): string {
  const envBase = import.meta.env.VITE_API_BASE_URL as string | undefined
  return (envBase || API_CONFIG.baseUrl).replace(/\/+$/, '')
}

function buildUrl(endpoint: string): string {
  return `${getApiBaseUrl()}/${endpoint.replace(/^\/+/, '')}`
}

const NON_IMAGE_FILE_PATTERN = /\.(zip|rar|7z|tar|gz|pdf|docx?|xlsx?|pptx?|mp4|mov|avi|mkv)$/i

export function resolveApiImageUrl(
  imageUrls: ImageUrlEntry[] | undefined,
  imageFor: string,
  filename?: string | null,
): string | undefined {
  const trimmed = filename?.trim()
  if (!trimmed) return undefined
  // The CRM occasionally stores archival files (for example a `.zip`) in
  // image columns; never render those as broken `<img>` sources.
  if (NON_IMAGE_FILE_PATTERN.test(trimmed.split(/[?#]/)[0])) return undefined
  if (/^https?:\/\//i.test(trimmed)) return encodeURI(trimmed)

  const entry = imageUrls?.find(
    (item) => item.image_for.toLowerCase() === imageFor.toLowerCase(),
  )
  if (!entry?.image_url) return undefined

  const base = entry.image_url.endsWith('/') ? entry.image_url : `${entry.image_url}/`
  return `${base}${encodeURIComponent(trimmed)}`
}

async function send(
  endpoint: string,
  init: RequestInit = {},
  timeoutMs: number = API_CONFIG.timeoutMs,
): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(buildUrl(endpoint), {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...init.headers,
      },
    })

    if (!response.ok) {
      let message = `API request failed with HTTP ${response.status}`
      // Surface short validation messages (4xx) from the API; never leak
      // 5xx server/trace messages into the UI.
      if (response.status < 500) {
        try {
          const body = (await response.clone().json()) as { message?: unknown; msg?: unknown }
          const text =
            typeof body.message === 'string'
              ? body.message
              : typeof body.msg === 'string'
                ? body.msg
                : ''
          if (text.trim() && text.length <= 200) {
            message = text.trim()
          }
        } catch {
          // Non-JSON error body — keep the generic message.
        }
      }
      throw new ApiError(message, response.status, endpoint)
    }

    return response
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Low-level request used by module API layers that need custom headers
 * (for example the CRM bearer token) or HTTP verbs beyond GET/POST.
 */
export async function apiRequest<T>(
  endpoint: string,
  init: RequestInit = {},
  timeoutMs: number = API_CONFIG.timeoutMs,
): Promise<T> {
  const response = await send(endpoint, init, timeoutMs)
  return (await response.json()) as T
}

/** Fetches a binary response (CSV reports, downloads). */
export async function apiBlob(
  endpoint: string,
  init: RequestInit = {},
  timeoutMs: number = API_CONFIG.timeoutMs,
): Promise<Blob> {
  const response = await send(
    endpoint,
    { ...init, headers: { ...init.headers, Accept: '*/*' } },
    timeoutMs,
  )
  return response.blob()
}

function request<T>(
  endpoint: string,
  init: RequestInit = {},
  timeoutMs: number = API_CONFIG.timeoutMs,
): Promise<T> {
  return apiRequest<T>(endpoint, init, timeoutMs)
}

interface GetCacheEntry {
  at: number
  promise: Promise<unknown>
}

const getCache = new Map<string, GetCacheEntry>()

export function apiGet<T>(endpoint: string): Promise<T> {
  const now = Date.now()
  const cached = getCache.get(endpoint)
  if (cached && now - cached.at < API_CONFIG.cacheTtlMs) {
    return cached.promise as Promise<T>
  }

  const promise = request<T>(endpoint, { method: 'GET' }).catch((error: unknown) => {
    // Failures (5xx/429/network) are never cached — next call retries live.
    getCache.delete(endpoint)
    throw error
  })
  getCache.set(endpoint, { at: now, promise })
  return promise
}

export function apiPost<T, P extends object>(endpoint: string, payload: P): Promise<T> {
  return request<T>(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
}

/** Posts `multipart/form-data` (file uploads). The browser sets the boundary header. */
export function apiPostMultipart<T>(endpoint: string, formData: FormData): Promise<T> {
  return request<T>(endpoint, {
    method: 'POST',
    body: formData,
  })
}
