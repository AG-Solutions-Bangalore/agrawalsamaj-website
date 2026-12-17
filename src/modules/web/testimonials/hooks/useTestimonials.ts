import { useLoader } from '@/lib/use-loader'
import { fetchTestimonialsByPage } from '../api/testimonials.api'
import type { TestimonialItem } from '../types'

export function useTestimonials(page: string) {
  return useLoader<TestimonialItem[]>(() => fetchTestimonialsByPage(page), page)
}
