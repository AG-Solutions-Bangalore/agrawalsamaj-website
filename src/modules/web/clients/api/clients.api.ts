import { apiGet, resolveApiImageUrl, type ApiListResponse } from '@/lib/http-client'
import type { ClientItem } from '../types'

const CLIENTS_ENDPOINTS = {
  getClient: 'getClient',
} as const

interface ApiClientRecord {
  id?: number
  name?: string
  client_name?: string
  title?: string
  image?: string | null
  client_image?: string | null
  url?: string | null
  link?: string | null
}

export async function fetchClients(): Promise<ClientItem[]> {
  if (typeof window === 'undefined') return []

  const response = await apiGet<ApiListResponse<ApiClientRecord>>(CLIENTS_ENDPOINTS.getClient)

  return (response.data ?? [])
    .map((item, index): ClientItem | null => {
      const name = (item.name ?? item.client_name ?? item.title ?? '').trim()
      const image = resolveApiImageUrl(
        response.image_url,
        'Client',
        item.image ?? item.client_image,
      )
      if (!name && !image) return null
      return {
        id: String(item.id ?? index + 1),
        name: name || `Partner ${index + 1}`,
        image,
        url: item.url ?? item.link ?? undefined,
      }
    })
    .filter((entry): entry is ClientItem => Boolean(entry))
}
