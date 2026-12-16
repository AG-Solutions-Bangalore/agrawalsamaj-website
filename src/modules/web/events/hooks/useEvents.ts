import type { EventCategory } from '@/constants'
import { useLoader } from '@/lib/use-loader'
import { getEventsData, getEventsSnapshot } from '../api/events.api'

export function useEvents(category: EventCategory) {
  return useLoader(
    () => getEventsData(category),
    category,
    () => getEventsSnapshot(category),
  )
}
