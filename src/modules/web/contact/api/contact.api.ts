import { apiPost, type ApiMutationResponse } from '@/lib/http-client'
import type { EnquiryFormValues } from '../types'

const CONTACT_ENDPOINTS = {
  createEnquiry: 'createEnquiry',
} as const

function readUtmFromLocation(): Pick<
  EnquiryFormValues,
  'utm_medium' | 'utm_source' | 'utm_campaign'
> {
  if (typeof window === 'undefined') return {}
  const params = new URLSearchParams(window.location.search)
  return {
    utm_medium: params.get('utm_medium') ?? '',
    utm_source: params.get('utm_source') ?? '',
    utm_campaign: params.get('utm_campaign') ?? '',
  }
}

export function submitEnquiry(values: EnquiryFormValues) {
  const utm = readUtmFromLocation()
  const payload: EnquiryFormValues = {
    enquiryFullName: values.enquiryFullName,
    enquiryMobile: values.enquiryMobile,
    enquiryEmail: values.enquiryEmail,
    enquiryMessage: values.enquiryMessage,
    // URL UTM params win when present; otherwise keep form values, else ''.
    utm_medium: utm.utm_medium || values.utm_medium || '',
    utm_source: utm.utm_source || values.utm_source || '',
    utm_campaign: utm.utm_campaign || values.utm_campaign || '',
  }
  return apiPost<ApiMutationResponse, EnquiryFormValues>(
    CONTACT_ENDPOINTS.createEnquiry,
    payload,
  )
}
