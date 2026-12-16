import { apiGet, type ApiListResponse } from '@/lib/http-client'
import type { FaqItem } from '../types'

const FAQ_ENDPOINTS = {
  bySlug: (id: string | number) => `getFAQBySlug/${encodeURIComponent(String(id))}`,
} as const

interface ApiFaqRecord {
  id?: number
  question?: string
  faq_question?: string
  title?: string
  answer?: string
  faq_answer?: string
  description?: string
}

export async function fetchFaqsBySlug(slug: string | number): Promise<FaqItem[]> {
  if (typeof window === 'undefined') return []

  const response = await apiGet<ApiListResponse<ApiFaqRecord>>(FAQ_ENDPOINTS.bySlug(slug))

  return (response.data ?? [])
    .map((item, index): FaqItem | null => {
      const question = (item.question ?? item.faq_question ?? item.title ?? '').trim()
      const answer = (item.answer ?? item.faq_answer ?? item.description ?? '').trim()
      if (!question || !answer) return null
      return {
        id: String(item.id ?? index + 1),
        question,
        answer,
      }
    })
    .filter((entry): entry is FaqItem => Boolean(entry))
}
