import type { CoreService, HeroSlide, HeroStat, HomeLeader, HomeNewsItem, QuickAction } from '@/constants'

export interface HomeEventSummary {
  id: string
  title: string
  category: string
  date: string
  time?: string
  venue?: string
  image?: string
  imageAlt?: string
  to: string
  featured?: boolean
}

export interface GalleryPreview {
  id: string
  title: string
  image?: string
  imageAlt?: string
  to: string
}

export interface HomeBlogItem {
  id: string
  slug: string
  title: string
  summary: string
  category: string
  date: string
  image?: string
  featured: boolean
  to: string
}

export interface HomeContent {
  heroSlides: HeroSlide[]
  heroStats: HeroStat[]
  quickActions: QuickAction[]
  events: HomeEventSummary[]
  gallery: GalleryPreview[]
  services: CoreService[]
  leaders: HomeLeader[]
  featuredBlogs: HomeBlogItem[]
  frontBlogs: HomeBlogItem[]
  news: HomeNewsItem[]
}
