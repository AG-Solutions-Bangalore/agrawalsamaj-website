import { apiPost, type ApiMutationResponse } from '@/lib/http-client'
import {
  normalizeEmail,
  normalizeMobile,
  normalizeName,
  sanitizeUtmParam,
  validateEmail,
  validateFullName,
  validateMobile,
  validateText,
  validateUtmParam,
} from '@/lib/validation'
import type { EnquiryFieldErrors, EnquiryFormValues } from '../types'

const CONTACT_ENDPOINTS = {
  createEnquiry: 'createEnquiry',
} as const

/**
 * Validates every `createEnquiry` field (including optional UTM params)
 * using the shared validators in `@/lib/validation`.
 */
export function validateEnquiryValues(values: EnquiryFormValues): EnquiryFieldErrors {
  const errors: EnquiryFieldErrors = {}

  const fullNameError = validateFullName(values.enquiryFullName)
  if (fullNameError) errors.enquiryFullName = fullNameError

  const mobileError = validateMobile(values.enquiryMobile)
  if (mobileError) errors.enquiryMobile = mobileError

  const emailError = validateEmail(values.enquiryEmail)
  if (emailError) errors.enquiryEmail = emailError

  const messageError = validateText(values.enquiryMessage, {
    label: 'message',
    minLength: 10,
    maxLength: 1000,
  })
  if (messageError) errors.enquiryMessage = messageError

  const utmMediumError = validateUtmParam(values.utm_medium, 'utm_medium')
  if (utmMediumError) errors.utm_medium = utmMediumError

  const utmSourceError = validateUtmParam(values.utm_source, 'utm_source')
  if (utmSourceError) errors.utm_source = utmSourceError

  const utmCampaignError = validateUtmParam(values.utm_campaign, 'utm_campaign')
  if (utmCampaignError) errors.utm_campaign = utmCampaignError

  return errors
}

function readUtmFromLocation(): Pick<
  EnquiryFormValues,
  'utm_medium' | 'utm_source' | 'utm_campaign'
> {
  if (typeof window === 'undefined') return {}
  const params = new URLSearchParams(window.location.search)
  return {
    utm_medium: sanitizeUtmParam(params.get('utm_medium')),
    utm_source: sanitizeUtmParam(params.get('utm_source')),
    utm_campaign: sanitizeUtmParam(params.get('utm_campaign')),
  }
}

export function submitEnquiry(values: EnquiryFormValues) {
  const utm = readUtmFromLocation()
  const payload: EnquiryFormValues = {
    enquiryFullName: normalizeName(values.enquiryFullName),
    enquiryMobile: normalizeMobile(values.enquiryMobile),
    enquiryEmail: normalizeEmail(values.enquiryEmail),
    enquiryMessage: values.enquiryMessage.trim(),
    // URL UTM params win when present; otherwise keep form values, else ''.
    // Invalid UTM values are dropped rather than sent to the API.
    utm_medium: utm.utm_medium || sanitizeUtmParam(values.utm_medium),
    utm_source: utm.utm_source || sanitizeUtmParam(values.utm_source),
    utm_campaign: utm.utm_campaign || sanitizeUtmParam(values.utm_campaign),
  }
  return apiPost<ApiMutationResponse, EnquiryFormValues>(
    CONTACT_ENDPOINTS.createEnquiry,
    payload,
  )
}
