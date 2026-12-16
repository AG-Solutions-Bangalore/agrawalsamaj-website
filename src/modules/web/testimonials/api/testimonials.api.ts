import { apiGet, resolveApiImageUrl, type ApiListResponse, type ImageUrlEntry } from '@/lib/http-client'
import type { TestimonialItem } from '../types'

const TESTIMONIAL_ENDPOINTS = {
  byPage: (page: string) => `getTestimonial/${encodeURIComponent(page)}`,
} as const

interface ApiTestimonialRecord {
  id?: number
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

export async function fetchTestimonialsByPage(page: string): Promise<TestimonialItem[]> {
  if (typeof window === 'undefined') return []

  const response = await apiGet<ApiListResponse<ApiTestimonialRecord>>(
    TESTIMONIAL_ENDPOINTS.byPage(page),
  )

  return (response.data ?? [])
    .map((item, index): TestimonialItem | null => {
      const name = (item.name ?? item.client_name ?? '').trim()
      const message = (item.message ?? item.testimonial ?? item.description ?? '').trim()
      if (!name || !message) return null
      return {
        id: String(item.id ?? index + 1),
        name,
        role: (item.designation ?? item.role ?? '').trim(),
        message,
        image: resolveApiImageUrl(
          response.image_url ?? item.image_url,
          'Testimonial',
          item.image ?? item.testimonial_image,
        ),
      }
    })
    .filter((entry): entry is TestimonialItem => Boolean(entry))
}
