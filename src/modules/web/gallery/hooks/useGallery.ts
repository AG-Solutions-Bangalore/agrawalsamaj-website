import type { EventCategory } from '@/constants'
import { useLoader } from '@/lib/use-loader'
import { getEventGalleryByIdData, getGalleryData } from '../api/gallery.api'

export function useGallery(category?: EventCategory) {
  return useLoader(() => getGalleryData(category), category ?? 'all')
}

export function useEventGallery(eventId: string | number | null) {
  return useLoader(
    () =>
      eventId !== null
        ? getEventGalleryByIdData(eventId)
        : Promise.resolve({ eventName: 'Event Gallery', photos: [] }),
    eventId ?? 'none',
  )
}
