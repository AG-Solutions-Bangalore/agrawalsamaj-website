import { useLoader } from '@/lib/use-loader'
import { fetchTestimonialsByPage } from '../api/testimonials.api'
import type { TestimonialItem } from '../types'

export function useTestimonials(page: string) {
  return useLoader<TestimonialItem[]>(async () => {
    const items = await fetchTestimonialsByPage(page)
    // Testimonials are a common section: fall back to the main (`home`)
    // testimonials when the current page has none yet.
    if (items.length > 0 || page === 'home') return items
    return fetchTestimonialsByPage('home')
  }, page)
}
