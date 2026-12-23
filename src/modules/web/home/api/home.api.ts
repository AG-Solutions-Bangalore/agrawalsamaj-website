import {
  apiGet,
  resolveApiImageUrl,
  type ApiListResponse,
  type ImageUrlEntry,
} from '@/lib/http-client'
import { clone } from '@/lib/local-store'
import {
  CORE_SERVICES,
  HERO_SLIDES,
  HERO_STATS,
  HOME_LEADERS,
  QUICK_ACTIONS,
  ROUTES,
  getWing,
  type HomeLeader,
  type HomeNewsItem,
  type WingId,
} from '@/constants'
import type { GalleryPreview, HomeBlogItem, HomeContent, HomeEventSummary } from '../types'

const HOME_ENDPOINTS = {
  eventByType: (type: string) => `getEventByType/${encodeURIComponent(type)}`,
  committeeByType: (type: string) => `getCommitteByType/${encodeURIComponent(type)}`,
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
  blog_banner_image?: string | null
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

interface ApiHomeCommitteeMember {
  id?: number
  name?: string
  member_name?: string
  committee_member_name?: string
  committe_member_name?: string
  committe_name?: string
  designation?: string
  committee_designation?: string
  committe_designation?: string
  member_designation?: string
  role?: string
  position?: string
  image?: string | null
  committee_image?: string | null
  committe_image?: string | null
  member_image?: string | null
  member_images?: string | null
}

interface ApiHomeCommitteeResponse {
  committes1?: ApiHomeCommitteeMember[]
  committes2?: ApiHomeCommitteeMember[]
  committes3?: ApiHomeCommitteeMember[]
  committes4?: ApiHomeCommitteeMember[]
  committes5?: ApiHomeCommitteeMember[]
  committes6?: ApiHomeCommitteeMember[]
  committes7?: ApiHomeCommitteeMember[]
  image_url?: ImageUrlEntry[]
}

interface MappedCommitteeMember {
  id: string
  name: string
  role: string
  wing: WingId
  image?: string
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

function mapApiCommitteeMembers(
  wingId: WingId,
  response: ApiHomeCommitteeResponse,
): MappedCommitteeMember[] {
  const buckets: Array<ApiHomeCommitteeMember[] | undefined> = [
    response.committes1,
    response.committes2,
    response.committes3,
    response.committes4,
    response.committes5,
    response.committes6,
    response.committes7,
  ]

  return buckets
    .flatMap((group) => group ?? [])
    .map((item, index): MappedCommitteeMember | null => {
      const name = (
        item.name ??
        item.member_name ??
        item.committee_member_name ??
        item.committe_member_name ??
        item.committe_name ??
        ''
      ).trim()
      if (!name) return null
      const role =
        (
          item.designation ??
          item.committee_designation ??
          item.committe_designation ??
          item.member_designation ??
          item.position ??
          item.role ??
          'Member'
        ).trim() || 'Member'
      const image = resolveApiImageUrl(
        response.image_url,
        'Committee',
        item.image ??
          item.committee_image ??
          item.committe_image ??
          item.member_image ??
          item.member_images,
      )
      return {
        id: `${wingId}-crm-${item.id ?? index + 1}`,
        wing: wingId,
        name,
        role,
        image,
      }
    })
    .filter((member): member is MappedCommitteeMember => Boolean(member))
}

const HOME_LEADER_ROLES: Record<WingId, string[]> = {
  main: ['president', 'secretary'],
  mahila: ['president'],
  yuva: ['president'],
}

function pickWingLeaders(wingId: WingId, members: MappedCommitteeMember[]): HomeLeader[] {
  const selected: MappedCommitteeMember[] = []
  for (const keyword of HOME_LEADER_ROLES[wingId]) {
    const exact = members.find(
      (member) =>
        member.role.trim().toLowerCase() === keyword && !selected.some((item) => item.id === member.id),
    )
    const partial =
      exact ??
      members.find(
        (member) =>
          member.role.toLowerCase().includes(keyword) &&
          !selected.some((item) => item.id === member.id),
      )
    if (partial) selected.push(partial)
  }

  // If the CRM hasn't assigned those designations yet, prefer the first
  // office bearer so the leadership strip still reflects live committee data.
  if (selected.length === 0) {
    const officeBearer = members.find((member) => {
      const role = member.role.trim().toLowerCase().replace(/\s+/g, ' ')
      return !['member', 'members', 'committee member', 'committee members'].includes(role)
    })
    if (officeBearer) selected.push(officeBearer)
  }

  const wing = getWing(wingId)
  return selected.map((member) => ({
    id: member.id,
    name: member.name,
    role: member.role,
    wingName: wing.shortName,
    image: member.image,
    imageAlt: `Portrait of ${member.name}, ${member.role} of the ${wing.shortName}`,
  }))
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
    image: resolveApiImageUrl(imageUrls, 'Blog', blog.blog_banner_image ?? blog.image ?? blog.blog_image),
    featured,
    to: slug ? `${ROUTES.blogs}/${slug}` : ROUTES.blogs,
  }
}

function mapApiBlogToNews(
  blog: ApiHomeBlog,
  imageUrls: ImageUrlEntry[] | undefined,
  isFeatured = false,
): HomeNewsItem {
  const featuredFlag = homeBlogIsFeatured(blog, isFeatured)
  const slug = (blog.slug ?? blog.blog_slug ?? String(blog.id)).trim()

  return {
    id: `crm-blog-${blog.id}`,
    badge: featuredFlag ? 'Featured' : (blog.category ?? blog.blog_category ?? 'Newsletter'),
    tone: featuredFlag ? 'critical' : 'newsletter',
    title: (blog.title ?? blog.blog_title ?? 'Community Update').trim(),
    summary: homeBlogShortText(blog),
    date: homeBlogDate(blog),
    image: resolveApiImageUrl(imageUrls, 'Blog', blog.blog_banner_image ?? blog.image ?? blog.blog_image),
    to: slug ? `${ROUTES.blogs}/${slug}` : ROUTES.blogs,
  }
}

export function getHomeContentSnapshot(): HomeContent {
  return clone({
    heroSlides: HERO_SLIDES,
    // The committee member count is added from the live committee API.
    heroStats: HERO_STATS.filter((stat) => stat.id !== 'members'),
    quickActions: QUICK_ACTIONS,
    // Events, gallery, blogs and news are API-only — empty until the CRM
    // responds, never replaced with mock/static seed data. The leadership
    // strip keeps its curated home fallback when the committee API is empty.
    events: [],
    gallery: [],
    services: CORE_SERVICES,
    leaders: HOME_LEADERS,
    featuredBlogs: [],
    frontBlogs: [],
    news: [],
  })
}

export async function getHomeContent(): Promise<HomeContent> {
  const snapshot = getHomeContentSnapshot()
  if (typeof window === 'undefined') {
    return snapshot
  }

  const [
    samajRes,
    mahilaRes,
    frontBlogsRes,
    featuredBlogsRes,
    blogsRes,
    mainCommitteeRes,
    yuvaCommitteeRes,
    mahilaCommitteeRes,
  ] = await Promise.allSettled([
    apiGet<ApiListResponse<ApiHomeEvent>>(HOME_ENDPOINTS.eventByType('samaj')),
    apiGet<ApiListResponse<ApiHomeEvent>>(HOME_ENDPOINTS.eventByType('mahila')),
    apiGet<ApiListResponse<ApiHomeBlog>>(HOME_ENDPOINTS.frontBlogs),
    apiGet<ApiListResponse<ApiHomeBlog>>(HOME_ENDPOINTS.featuredBlogs),
    apiGet<ApiListResponse<ApiHomeBlog>>(HOME_ENDPOINTS.blogs),
    apiGet<ApiHomeCommitteeResponse>(HOME_ENDPOINTS.committeeByType('main')),
    apiGet<ApiHomeCommitteeResponse>(HOME_ENDPOINTS.committeeByType('yuva')),
    apiGet<ApiHomeCommitteeResponse>(HOME_ENDPOINTS.committeeByType('mahila')),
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

  const committeeResults: Array<{
    wingId: WingId
    result: PromiseSettledResult<ApiHomeCommitteeResponse>
  }> = [
    { wingId: 'main', result: mainCommitteeRes },
    { wingId: 'mahila', result: mahilaCommitteeRes },
    { wingId: 'yuva', result: yuvaCommitteeRes },
  ]
  let committeeCount = 0
  let committeeLoaded = false
  const leaders: HomeLeader[] = []
  for (const { wingId, result } of committeeResults) {
    if (result.status !== 'fulfilled') continue
    committeeLoaded = true
    const members = mapApiCommitteeMembers(wingId, result.value)
    committeeCount += members.length
    leaders.push(...pickWingLeaders(wingId, members))
  }
  const heroStats = HERO_STATS.map((stat) =>
    stat.id === 'members' ? { ...stat, value: String(committeeCount) } : stat,
  ).filter((stat) => stat.id !== 'members' || (committeeLoaded && committeeCount > 0))

  const featuredData = featuredBlogsRes.status === 'fulfilled' ? featuredBlogsRes.value : null
  const frontData = frontBlogsRes.status === 'fulfilled' ? frontBlogsRes.value : null

  const allBlogsData = blogsRes.status === 'fulfilled' ? blogsRes.value : null
  const featuredList = featuredData?.data ?? []
  const frontList = frontData?.data ?? []
  const allBlogsList = allBlogsData?.data ?? []

  const featuredBlogs: HomeBlogItem[] = featuredList.map((blog) =>
    mapApiBlogToHomeItem(blog, featuredData?.image_url, true),
  )
  const frontBlogs: HomeBlogItem[] = frontList.map((blog) =>
    mapApiBlogToHomeItem(blog, frontData?.image_url, false),
  )

  const liveBlogs = [
    ...featuredList.map((blog) => mapApiBlogToNews(blog, featuredData?.image_url, true)),
    ...frontList.map((blog) => mapApiBlogToNews(blog, frontData?.image_url, false)),
    ...allBlogsList.map((blog) => mapApiBlogToNews(blog, allBlogsData?.image_url, false)),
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
    events: liveEvents,
    gallery: liveGallery,
    leaders: leaders.length > 0 ? leaders : HOME_LEADERS,
    heroStats,
    featuredBlogs,
    frontBlogs,
    news: uniqueLiveNews,
  })
}
