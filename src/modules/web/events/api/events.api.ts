import { EVENT_CATEGORIES, getEventsByCategory, type CommunityEvent, type EventCategory } from '@/constants'
import { apiGet, resolveApiImageUrl, type ApiListResponse, type ImageUrlEntry } from '@/lib/http-client'
import { clone } from '@/lib/local-store'
import type { EventsPageData } from '../types'

const EVENTS_ENDPOINTS = {
  eventByType: (type: string) => `getEventByType/${encodeURIComponent(type)}`,
  eventGalleryById: (id: string | number) => `getEventGalleryById/${encodeURIComponent(String(id))}`,
} as const

interface ApiEventItem {
  id: number
  event_name: string
  event_image?: string | null
  event_time?: string | null
  event_date: string
  event_des?: string | null
  event_address?: string | null
  event_type: string
  events_show?: string | null
}

function mapApiEvent(item: ApiEventItem, category: EventCategory, imageUrls?: ImageUrlEntry[]): CommunityEvent {
  return {
    id: `crm-${item.id}`,
    title: item.event_name,
    category,
    date: item.event_date,
    time: item.event_time ?? undefined,
    venue: item.event_address ?? undefined,
    description: item.event_des && item.event_des !== 'testing' ? item.event_des : item.event_name,
    image: resolveApiImageUrl(imageUrls, 'Event', item.event_image),
  }
}

export function getEventsSnapshot(category: EventCategory): EventsPageData {
  const meta = EVENT_CATEGORIES.find((item) => item.id === category) ?? EVENT_CATEGORIES[0]
  return clone({
    category,
    title: meta.label,
    description: meta.description,
    events: getEventsByCategory(category),
  })
}

export async function getEventsData(category: EventCategory): Promise<EventsPageData> {
  const snapshot = getEventsSnapshot(category)
  if (typeof window === 'undefined') {
    return snapshot
  }

  try {
    const response = await apiGet<ApiListResponse<ApiEventItem>>(EVENTS_ENDPOINTS.eventByType(category))
    const live = (response.data ?? [])
      .filter((item) => item.events_show !== 'n')
      .map((item) => mapApiEvent(item, category, response.image_url))

    if (live.length === 0) return snapshot

    const seen = new Set(snapshot.events.map((e) => e.title.toLowerCase()))
    const merged = [
      ...snapshot.events,
      ...live.filter((item) => !seen.has(item.title.toLowerCase())),
    ]
    return clone({ ...snapshot, events: merged })
  } catch {
    return snapshot
  }
}

export function getEventGalleryDetails(id: string | number) {
  return apiGet<Record<string, unknown>>(EVENTS_ENDPOINTS.eventGalleryById(id))
}
