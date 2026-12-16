import { apiGet, resolveApiImageUrl, type ApiListResponse, type ImageUrlEntry } from '@/lib/http-client'
import type { TestimonialItem } from '../types'

const TESTIMONIAL_ENDPOINTS = {
  byPage: (page: string) => `getTestimonial/${encodeURIComponent(page)}`,
} as const

interface ApiTestimonialRecord {
  id?: number
  testimonial_for?: string
  testimonial_client_name?: string
  testimonial_description?: string
  testimonial_created_date?: string
  testimonial_rating?: number | string | null
  name?: string
  client_name?: string
  designation?: string
  role?: string
  message?: string
  description?: string
  testimonial?: string
  image?: string | null
  testimonial_image?: string | null
  image_url?: ImageUrlEntry[]
}

function parseRating(value: number | string | null | undefined): number | undefined {
  const rating = typeof value === 'string' ? Number.parseInt(value, 10) : value
  if (typeof rating !== 'number' || Number.isNaN(rating)) return undefined
  const clamped = Math.max(0, Math.min(5, Math.round(rating)))
  return clamped > 0 ? clamped : undefined
}

export async function fetchTestimonialsByPage(page: string): Promise<TestimonialItem[]> {
  if (typeof window === 'undefined') return []

  const response = await apiGet<ApiListResponse<ApiTestimonialRecord>>(
    TESTIMONIAL_ENDPOINTS.byPage(page),
  )

  return (response.data ?? [])
    .map((item, index): TestimonialItem | null => {
      const name = (item.testimonial_client_name ?? item.name ?? item.client_name ?? '').trim()
      const message = (
        item.testimonial_description ??
        item.message ??
        item.testimonial ??
        item.description ??
        ''
      ).trim()
      if (!name || !message) return null
      return {
        id: String(item.id ?? index + 1),
        name,
        role: (item.designation ?? item.role ?? '').trim(),
        message,
        rating: parseRating(item.testimonial_rating),
        image: resolveApiImageUrl(
          response.image_url ?? item.image_url,
          'Testimonial',
          item.image ?? item.testimonial_image,
        ),
      }
    })
    .filter((entry): entry is TestimonialItem => Boolean(entry))
}
