import type { CommunityEvent, EventCategory } from '@/constants'

export interface EventsPageData {
  category: EventCategory
  title: string
  description: string
  events: CommunityEvent[]
}
