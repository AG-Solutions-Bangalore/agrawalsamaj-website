import type { EventCategory, GalleryItem } from '@/constants'

export interface GalleryPhoto {
  id: string
  title: string
  image: string
}

export interface GalleryPageData {
  items: GalleryItem[]
}

export interface EventGalleryDetail {
  eventName: string
  photos: GalleryPhoto[]
}

export type GalleryFilter = 'all' | EventCategory
