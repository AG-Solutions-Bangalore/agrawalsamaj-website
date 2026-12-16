import { getGalleryItems, type EventCategory, type GalleryItem } from '@/constants'
import { apiGet, resolveApiImageUrl, type ApiListResponse, type ImageUrlEntry } from '@/lib/http-client'
import { clone } from '@/lib/local-store'
import type { EventGalleryDetail, GalleryPageData, GalleryPhoto } from '../types'

const GALLERY_ENDPOINTS = {
  eventByType: (type: string) => `getEventByType/${encodeURIComponent(type)}`,
  eventGalleryById: (id: string | number) => `getEventGalleryById/${encodeURIComponent(String(id))}`,
} as const

interface ApiEventGalleryItem {
  id: number
  event_name: string
  event_image?: string | null
  event_date: string
  events_show?: string | null
}

/**
 * `getEventGalleryById/{id}` returns `eventSub` rows that carry up to
 * twelve image columns (`events_images1` … `events_images12`) instead of a
 * single image per row, so every populated column is one gallery photo.
 */
interface ApiEventSubRow {
  id?: number
  image?: string | null
  event_image?: string | null
  title?: string
  events_images1?: string | null
  events_images2?: string | null
  events_images3?: string | null
  events_images4?: string | null
  events_images5?: string | null
  events_images6?: string | null
  events_images7?: string | null
  events_images8?: string | null
  events_images9?: string | null
  events_images10?: string | null
  events_images11?: string | null
  events_images12?: string | null
}

interface ApiEventSubResponse {
  data: { event_name?: string } | null
  eventSub: ApiEventSubRow[]
  image_url?: ImageUrlEntry[]
}

const EVENT_SUB_IMAGE_KEYS: Array<keyof ApiEventSubRow> = [
  'events_images1',
  'events_images2',
  'events_images3',
  'events_images4',
  'events_images5',
  'events_images6',
  'events_images7',
  'events_images8',
  'events_images9',
  'events_images10',
  'events_images11',
  'events_images12',
]

function flattenEventSubPhotos(
  eventSub: ApiEventSubRow[] | undefined,
  imageUrls: ImageUrlEntry[] | undefined,
  eventName: string,
  eventId: string | number,
): GalleryPhoto[] {
  const photos: GalleryPhoto[] = []

  for (const entry of eventSub ?? []) {
    const filenames = [
      ...EVENT_SUB_IMAGE_KEYS.map((key) => entry[key] as string | null | undefined),
      entry.image,
      entry.event_image,
    ]

    filenames.forEach((filename, position) => {
      const image = resolveApiImageUrl(imageUrls, 'Event', filename)
      if (!image) return
      photos.push({
        id: `${eventId}-${entry.id ?? 'sub'}-${position + 1}`,
        title: entry.title?.trim() || eventName,
        image,
      })
    })
  }

  return photos
}

export function getGallerySnapshot(category?: EventCategory): GalleryPageData {
  return clone({
    items: getGalleryItems(category),
  })
}

export async function getGalleryData(category?: EventCategory): Promise<GalleryPageData> {
  const snapshot = getGallerySnapshot(category)
  if (typeof window === 'undefined') {
    return snapshot
  }

  const targetCategories: EventCategory[] = category ? [category] : ['samaj', 'mahila']
  const settled = await Promise.allSettled(
    targetCategories.map(async (cat) => {
      const response = await apiGet<ApiListResponse<ApiEventGalleryItem>>(
        GALLERY_ENDPOINTS.eventByType(cat),
      )
      const events = (response.data ?? []).filter((item) => item.events_show !== 'n')

      // Real per-event photos from `getEventGalleryById/{id}`.
      const galleryResults = await Promise.allSettled(
        events.map((item) => getEventGalleryByIdData(item.id)),
      )

      const items: GalleryItem[] = []
      events.forEach((item, index) => {
        const detailResult = galleryResults[index]
        const photos =
          detailResult?.status === 'fulfilled' ? detailResult.value.photos : []

        if (photos.length > 0) {
          photos.forEach((photo) => {
            items.push({
              id: `crm-gallery-${photo.id}`,
              title: item.event_name,
              category: cat,
              image: photo.image,
              date: item.event_date,
            })
          })
        } else if (item.event_image) {
          // Fall back to the event cover image when the event has no
          // dedicated gallery photos in the CRM.
          const image = resolveApiImageUrl(response.image_url, 'Event', item.event_image)
          if (image) {
            items.push({
              id: `crm-${item.id}`,
              title: item.event_name,
              category: cat,
              image,
              date: item.event_date,
            })
          }
        }
      })

      return items
    }),
  )

  const liveItems = settled.flatMap((res) => (res.status === 'fulfilled' ? res.value : []))
  if (liveItems.length === 0) return snapshot

  // API data exists -> show API gallery photos only (no mock/static images).
  const seenImages = new Set<string>()
  const deduped = liveItems
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((item) => {
      if (!item.image || seenImages.has(item.image)) return false
      seenImages.add(item.image)
      return true
    })
  return clone({ items: deduped })
}

export async function getEventGalleryByIdData(
  id: string | number,
): Promise<EventGalleryDetail> {
  const response = await apiGet<ApiEventSubResponse>(GALLERY_ENDPOINTS.eventGalleryById(id))
  const eventName = response.data?.event_name?.trim() || 'Event Gallery'
  const photos = flattenEventSubPhotos(response.eventSub, response.image_url, eventName, id)

  return { eventName, photos }
}
