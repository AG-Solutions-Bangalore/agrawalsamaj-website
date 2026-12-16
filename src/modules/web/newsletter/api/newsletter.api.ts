import { apiPost, type ApiMutationResponse } from '@/lib/http-client'
import type { CreateNewsletterPayload } from '../types'

const NEWSLETTER_ENDPOINTS = {
  createNewsletter: 'createNewsletter',
} as const

export function createNewsletterSubscription(payload: CreateNewsletterPayload) {
  return apiPost<ApiMutationResponse, CreateNewsletterPayload>(
    NEWSLETTER_ENDPOINTS.createNewsletter,
    payload,
  )
}
