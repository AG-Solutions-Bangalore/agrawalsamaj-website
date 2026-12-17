import { useLoader } from '@/lib/use-loader'
import { fetchFaqsBySlug } from '../api/faq.api'
import type { FaqItem } from '../types'

export function useFaq(slug: string | number) {
  return useLoader<FaqItem[]>(async () => {
    const items = await fetchFaqsBySlug(slug)
    // FAQ is a common section: fall back to the main (`home`) FAQ when the
    // current page has no page-specific questions yet.
    if (items.length > 0 || String(slug) === 'home') return items
    return fetchFaqsBySlug('home')
  }, String(slug))
}
