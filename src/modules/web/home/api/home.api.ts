import {
  apiGet,
  resolveApiImageUrl,
  type ApiListResponse,
  type ImageUrlEntry,
} from '@/lib/http-client'
import { clone } from '@/lib/local-store'
import {
  CORE_SERVICES,
  EVENTS,
  GALLERY_ITEMS,
  HERO_SLIDES,
  HERO_STATS,
  HOME_GALLERY_IDS,
  HOME_LEADERS,
  HOME_SECONDARY_EVENT_IDS,
  QUICK_ACTIONS,
  ROUTES,
  getHighlightedEvent,
  type CommunityEvent,
  type HomeNewsItem,
} from '@/constants'
import type { GalleryPreview, HomeBlogItem, HomeContent, HomeEventSummary } from '../types'

const HOME_ENDPOINTS = {
  eventByType: (type: string) => `getEventByType/${encodeURIComponent(type)}`,
  blogs: 'getBlogs',
  frontBlogs: 'getFrontBlogs',
  featuredBlogs: 'getFeaturedBlogs',
} as const

interface ApiHomeEvent {
  id: number
  event_name: string
  event_image?: string | null
  event_time?: string | null
  event_date: string
  event_address?: string | null
  event_type: string
  events_show?: string | null
}

interface ApiHomeBlog {
  id: number
  title?: string
  blog_title?: string
  slug?: string
  blog_slug?: string
  short_description?: string
  blog_short_description?: string
  short_des?: string
  blog_short_des?: string
  description?: string
  blog_description?: string
  des?: string
  blog_des?: string
  image?: string | null
  blog_image?: string | null
  category?: string
  blog_category?: string
  is_featured?: boolean | number | string
  featured?: boolean | number | string
  created_at?: string | null
  date?: string | null
  blog_date?: string | null
  publish_date?: string | null
  published_at?: string | null
}

function homeBlogShortText(blog: ApiHomeBlog): string {
  return (
    blog.short_description ??
    blog.blog_short_description ??
    blog.short_des ??
    blog.blog_short_des ??
    blog.description ??
    blog.blog_description ??
    blog.des ??
    blog.blog_des ??
    ''
  ).trim()
}

function homeBlogIsFeatured(blog: ApiHomeBlog, forceFeatured = false): boolean {
  return (
    forceFeatured ||
    blog.is_featured === true ||
    blog.featured === true ||
    blog.is_featured === 1 ||
    blog.featured === 1 ||
    blog.is_featured === '1' ||
    blog.featured === '1' ||
    blog.is_featured === 'y' ||
    blog.featured === 'y'
  )
}

function homeBlogDate(blog: ApiHomeBlog): string {
  // No invented date fallbacks for live posts — empty stays empty.
  return (blog.date ?? blog.blog_date ?? blog.publish_date ?? blog.published_at ?? blog.created_at ?? '')
    .slice(0, 10)
    .trim()
}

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

function mapApiEventToSummary(
  event: ApiHomeEvent,
  imageUrls: ImageUrlEntry[] | undefined,
  featured = false,
): HomeEventSummary {
  const isMahila = event.event_type.toLowerCase() === 'mahila'
  return {
    id: `crm-event-${event.id}`,
    title: event.event_name,
    category: featured ? 'Latest' : isMahila ? 'Mahila Mandal' : 'Samaj Events',
    date: event.event_date,
    time: event.event_time ?? undefined,
    venue: event.event_address ?? undefined,
    image: resolveApiImageUrl(imageUrls, 'Event', event.event_image),
    to: isMahila ? ROUTES.eventsMahila : ROUTES.eventsSamaj,
    featured,
  }
}

function mapApiBlogToHomeItem(
  blog: ApiHomeBlog,
  imageUrls: ImageUrlEntry[] | undefined,
  forceFeatured = false,
): HomeBlogItem {
  const featured = homeBlogIsFeatured(blog, forceFeatured)
  const slug = (blog.slug ?? blog.blog_slug ?? String(blog.id)).trim()

  return {
    id: `home-blog-${blog.id}`,
    slug,
    title: (blog.title ?? blog.blog_title ?? 'Community Update').trim(),
    summary: homeBlogShortText(blog),
    category: (blog.category ?? blog.blog_category ?? (featured ? 'Featured' : 'Blog')).trim(),
    date: homeBlogDate(blog),
    image: resolveApiImageUrl(imageUrls, 'Blog', blog.image ?? blog.blog_image),
    featured,
    to: slug ? `${ROUTES.blogs}/${slug}` : ROUTES.blogs,
  }
}

function mapApiBlogToNews(blog: ApiHomeBlog, isFeatured = false): HomeNewsItem {
  const featuredFlag = homeBlogIsFeatured(blog, isFeatured)
  const slug = (blog.slug ?? blog.blog_slug ?? String(blog.id)).trim()

  return {
    id: `crm-blog-${blog.id}`,
    badge: featuredFlag ? 'Featured' : (blog.category ?? blog.blog_category ?? 'Newsletter'),
    tone: featuredFlag ? 'critical' : 'newsletter',
    title: (blog.title ?? blog.blog_title ?? 'Community Update').trim(),
    summary: homeBlogShortText(blog),
    date: homeBlogDate(blog),
    to: slug ? `${ROUTES.blogs}/${slug}` : ROUTES.blogs,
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
    featuredBlogs: [],
    frontBlogs: [],
    // News is API-only (blogs endpoints): empty until blogs are published
    // in the CRM — no mock/static news on the home page.
    news: [],
  })
}

export async function getHomeContent(): Promise<HomeContent> {
  const snapshot = getHomeContentSnapshot()
  if (typeof window === 'undefined') {
    return snapshot
  }

  const [samajRes, mahilaRes, frontBlogsRes, featuredBlogsRes, blogsRes] =
    await Promise.allSettled([
      apiGet<ApiListResponse<ApiHomeEvent>>(HOME_ENDPOINTS.eventByType('samaj')),
      apiGet<ApiListResponse<ApiHomeEvent>>(HOME_ENDPOINTS.eventByType('mahila')),
      apiGet<ApiListResponse<ApiHomeBlog>>(HOME_ENDPOINTS.frontBlogs),
      apiGet<ApiListResponse<ApiHomeBlog>>(HOME_ENDPOINTS.featuredBlogs),
      apiGet<ApiListResponse<ApiHomeBlog>>(HOME_ENDPOINTS.blogs),
    ])

  // API events exist -> home shows API data (latest first), not mock events.
  const liveEventItems: Array<{ item: ApiHomeEvent; imageUrls: ImageUrlEntry[] | undefined }> = []
  for (const result of [samajRes, mahilaRes]) {
    if (result.status !== 'fulfilled') continue
    const { data, image_url } = result.value
    for (const item of data ?? []) {
      if (item.events_show === 'n') continue
      liveEventItems.push({ item, imageUrls: image_url })
    }
  }
  liveEventItems.sort((a, b) => b.item.event_date.localeCompare(a.item.event_date))

  const liveEvents: HomeEventSummary[] = liveEventItems
    .slice(0, 3)
    .map(({ item, imageUrls }, index) => mapApiEventToSummary(item, imageUrls, index === 0))

  const liveGallery: GalleryPreview[] = []
  for (const { item, imageUrls } of liveEventItems) {
    const image = resolveApiImageUrl(imageUrls, 'Event', item.event_image)
    if (!image) continue
    liveGallery.push({
      id: `home-gallery-${item.id}`,
      title: item.event_name,
      image,
      to: ROUTES.gallery,
    })
    if (liveGallery.length >= 4) break
  }

  const featuredData = featuredBlogsRes.status === 'fulfilled' ? featuredBlogsRes.value : null
  const frontData = frontBlogsRes.status === 'fulfilled' ? frontBlogsRes.value : null

  const featuredList = featuredData?.data ?? []
  const frontList = frontData?.data ?? []
  const allBlogsList =
    blogsRes.status === 'fulfilled' ? (blogsRes.value.data ?? []) : []

  const featuredBlogs: HomeBlogItem[] = featuredList.map((blog) =>
    mapApiBlogToHomeItem(blog, featuredData?.image_url, true),
  )
  const frontBlogs: HomeBlogItem[] = frontList.map((blog) =>
    mapApiBlogToHomeItem(blog, frontData?.image_url, false),
  )

  const liveBlogs = [
    ...featuredList.map((blog) => mapApiBlogToNews(blog, true)),
    ...frontList.map((blog) => mapApiBlogToNews(blog, false)),
    ...allBlogsList.map((blog) => mapApiBlogToNews(blog, false)),
  ]

  const uniqueLiveNews: HomeNewsItem[] = []
  const seenTitles = new Set<string>()
  for (const item of liveBlogs) {
    const key = item.title.trim().toLowerCase()
    if (!key || seenTitles.has(key)) continue
    seenTitles.add(key)
    uniqueLiveNews.push(item)
    if (uniqueLiveNews.length >= 3) break
  }

  return clone({
    ...snapshot,
    ...(liveEvents.length > 0 ? { events: liveEvents } : {}),
    ...(liveGallery.length > 0 ? { gallery: liveGallery } : {}),
    featuredBlogs,
    frontBlogs,
    news: uniqueLiveNews,
  })
}
