import type { EventCategory, GalleryItem } from '@/constants'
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

function deriveMultipleImagesUrls(
  imageUrls: ImageUrlEntry[] | undefined,
): ImageUrlEntry[] | undefined {
  const entry = imageUrls?.find((item) => item.image_for.toLowerCase() === 'event')
  if (!entry?.image_url) return undefined
  const multipleUrl = entry.image_url.replace(/\/event_images\/?$/i, '/multiple_images/')
  if (multipleUrl === entry.image_url) return undefined
  return [{ image_for: 'Event', image_url: multipleUrl }]
}

function flattenEventSubPhotos(
  eventSub: ApiEventSubRow[] | undefined,
  eventName: string,
  eventId: string | number,
  imageUrls: ImageUrlEntry[] | undefined,
): GalleryPhoto[] {
  const photos: GalleryPhoto[] = []
  // Older event sub-gallery uploads live in the sibling `multiple_images/`
  // directory while `getEventGalleryById` only returns `event_images/`.
  const fallbackImageUrls = deriveMultipleImagesUrls(imageUrls)

  for (const entry of eventSub ?? []) {
    const filenames = [
      ...EVENT_SUB_IMAGE_KEYS.map((key) => entry[key] as string | null | undefined),
      entry.image,
      entry.event_image,
    ]

    filenames.forEach((filename, position) => {
      const image = resolveApiImageUrl(imageUrls, 'Event', filename)
      if (!image) return
      const fallbackImage = resolveApiImageUrl(fallbackImageUrls, 'Event', filename)
      photos.push({
        id: `${eventId}-${entry.id ?? 'sub'}-${position + 1}`,
        title: entry.title?.trim() || eventName,
        image,
        fallbackImage: fallbackImage && fallbackImage !== image ? fallbackImage : undefined,
      })
    })
  }

  return photos
}

export async function getGalleryData(category?: EventCategory): Promise<GalleryPageData> {
  // Gallery photos are API-only; prerender/SSR shows an empty collection and
  // the browser fills it from `getEventByType` + `getEventGalleryById`.
  if (typeof window === 'undefined') {
    return { items: [] }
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
              fallbackImage: photo.fallbackImage,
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

  const fulfilled = settled.filter(
    (result): result is PromiseFulfilledResult<GalleryItem[]> => result.status === 'fulfilled',
  )
  if (fulfilled.length === 0) {
    throw new Error('Could not load photo gallery.')
  }

  const liveItems = fulfilled.flatMap((result) => result.value)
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
  const photos = flattenEventSubPhotos(response.eventSub, eventName, id, response.image_url)

  return { eventName, photos }
}
