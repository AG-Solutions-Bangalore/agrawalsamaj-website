import { apiGet, type ApiListResponse } from '@/lib/http-client'
import type { FaqItem } from '../types'

const FAQ_ENDPOINTS = {
  bySlug: (id: string | number) => `getFAQBySlug/${encodeURIComponent(String(id))}`,
} as const

interface ApiFaqRecord {
  id?: number
  faq_sort?: string | number | null
  faq_heading?: string | null
  faq_que?: string | null
  faq_ans?: string | null
  question?: string
  faq_question?: string
  title?: string
  answer?: string
  faq_answer?: string
  description?: string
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
      const question = (item.faq_que ?? item.question ?? item.faq_question ?? item.title ?? '').trim()
      const answer = (item.faq_ans ?? item.answer ?? item.faq_answer ?? item.description ?? '').trim()
      if (!question || !answer) return null
      const heading = (item.faq_heading ?? '').trim()
      return {
        id: String(item.id ?? `${item.faq_sort ?? 'faq'}-${index + 1}`),
        sort: item.faq_sort != null ? String(item.faq_sort) : undefined,
        heading: heading || undefined,
        question,
        answer,
      }
    })
    .filter((entry): entry is FaqItem => Boolean(entry))
}
