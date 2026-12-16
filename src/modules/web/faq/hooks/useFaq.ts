import { useLoader } from '@/lib/use-loader'
import { fetchFaqsBySlug } from '../api/faq.api'
import type { FaqItem } from '../types'

export function useFaq(slug: string | number) {
  return useLoader<FaqItem[]>(() => fetchFaqsBySlug(slug), String(slug))
}
