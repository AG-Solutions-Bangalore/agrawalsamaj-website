import { apiGet, type ApiListResponse } from '@/lib/http-client'
import type { TestimonialItem } from '../types'

const TESTIMONIAL_ENDPOINTS = {
  byPage: (page: string) => `getTestimonial/${encodeURIComponent(page)}`,
} as const

/** Actual CRM fields returned by `getTestimonial/{page}`. */
interface ApiTestimonialRecord {
  testimonial_for?: string
  testimonial_client_name?: string
  testimonial_description?: string
  testimonial_created_date?: string
  testimonial_rating?: number | string | null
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
      const name = (item.testimonial_client_name ?? '').trim()
      const message = (item.testimonial_description ?? '').trim()
      if (!name || !message) return null
      return {
        id: `testimonial-${index + 1}`,
        name,
        message,
        rating: parseRating(item.testimonial_rating),
      }
    })
    .filter((entry): entry is TestimonialItem => Boolean(entry))
}
