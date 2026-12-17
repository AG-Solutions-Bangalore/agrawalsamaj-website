import { apiGet, type ApiListResponse } from '@/lib/http-client'
import type { FaqItem } from '../types'

const FAQ_ENDPOINTS = {
  bySlug: (id: string | number) => `getFAQBySlug/${encodeURIComponent(String(id))}`,
} as const

/** Actual CRM fields returned by `getFAQBySlug/{slug}`. */
interface ApiFaqRecord {
  faq_sort?: string | number | null
  faq_heading?: string | null
  faq_que?: string | null
  faq_ans?: string | null
}

/** Compares dotted sort keys like "1.2" < "1.10" < "2.1" numerically. */
function compareFaqSort(a: string | number | null | undefined, b: string | number | null | undefined): number {
  const partsA = String(a ?? '').split('.').map((part) => Number.parseInt(part, 10) || 0)
  const partsB = String(b ?? '').split('.').map((part) => Number.parseInt(part, 10) || 0)
  const length = Math.max(partsA.length, partsB.length)
  for (let i = 0; i < length; i += 1) {
    const diff = (partsA[i] ?? 0) - (partsB[i] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}

export async function fetchFaqsBySlug(slug: string | number): Promise<FaqItem[]> {
  if (typeof window === 'undefined') return []

  const response = await apiGet<ApiListResponse<ApiFaqRecord>>(FAQ_ENDPOINTS.bySlug(slug))

  return (response.data ?? [])
    .slice()
    .sort((a, b) => compareFaqSort(a.faq_sort, b.faq_sort))
    .map((item, index): FaqItem | null => {
      const question = (item.faq_que ?? '').trim()
      const answer = (item.faq_ans ?? '').trim()
      if (!question || !answer) return null
      const heading = (item.faq_heading ?? '').trim()
      const sort = item.faq_sort != null ? String(item.faq_sort).trim() : undefined
      return {
        id: `faq-${sort || index + 1}-${index + 1}`,
        sort: sort || undefined,
        heading: heading || undefined,
        question,
        answer,
      }
    })
    .filter((entry): entry is FaqItem => Boolean(entry))
}
