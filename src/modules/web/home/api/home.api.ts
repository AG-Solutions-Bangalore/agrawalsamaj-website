import { clone, wait } from '@/lib/local-store'
import {
  CORE_SERVICES,
  EVENTS,
  GALLERY_ITEMS,
  HERO_SLIDES,
  HERO_STATS,
  HOME_GALLERY_IDS,
  HOME_LEADERS,
  HOME_NEWS,
  HOME_SECONDARY_EVENT_IDS,
  QUICK_ACTIONS,
  ROUTES,
  getHighlightedEvent,
  type CommunityEvent,
} from '@/constants'
import type { HomeContent, HomeEventSummary } from '../types'

function toEventSummary(event: CommunityEvent, featured = false): HomeEventSummary {
  return {
    id: event.id,
    title: event.title,
    category: event.highlight ? 'Upcoming' : event.category === 'mahila' ? 'Mahila Mandal' : 'Samaj Events',
    date: event.date,
    time: event.time,
    venue: event.venue,
    image: event.image,
    to: event.category === 'mahila' ? ROUTES.eventsMahila : ROUTES.eventsSamaj,
    featured,
  }
}

export function getHomeContentSnapshot(): HomeContent {
  const featuredEvent = getHighlightedEvent()
  const secondaryEvents = HOME_SECONDARY_EVENT_IDS.map((id) => EVENTS.find((event) => event.id === id)).filter(
    (event): event is CommunityEvent => Boolean(event),
  )

  const gallery = HOME_GALLERY_IDS.map((id) => GALLERY_ITEMS.find((item) => item.id === id))
    .filter((item): item is (typeof GALLERY_ITEMS)[number] => Boolean(item))
    .map((item) => ({
      id: item.id,
      title: item.title,
      image: item.image,
      to: ROUTES.gallery,
    }))

  return clone({
    heroSlides: HERO_SLIDES,
    heroStats: HERO_STATS,
    quickActions: QUICK_ACTIONS,
    events: [toEventSummary(featuredEvent, true), ...secondaryEvents.map((event) => toEventSummary(event))],
    gallery,
    services: CORE_SERVICES,
    leaders: HOME_LEADERS,
    news: HOME_NEWS,
  })
}

export async function getHomeContent(): Promise<HomeContent> {
  await wait(120)
  return getHomeContentSnapshot()
}
