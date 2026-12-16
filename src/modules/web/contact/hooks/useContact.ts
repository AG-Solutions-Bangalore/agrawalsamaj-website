import { useCallback, useState } from 'react'
import { submitEnquiry, validateEnquiryValues } from '../api/contact.api'
import type { EnquiryFieldErrors, EnquiryFormValues } from '../types'

export function useEnquiryForm() {
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<EnquiryFieldErrors>({})

  const clearFieldError = useCallback((field: keyof EnquiryFormValues) => {
    setFieldErrors((previous) =>
      previous[field] ? { ...previous, [field]: undefined } : previous,
    )
  }, [])

  const sendEnquiry = useCallback(async (values: EnquiryFormValues) => {
    const errors = validateEnquiryValues(values)
    setFieldErrors(errors)
    if (Object.values(errors).some(Boolean)) {
      setErrorMessage(null)
      setSubmitted(false)
      return false
    }

    setSubmitting(true)
    setErrorMessage(null)
    setSubmitted(false)
    try {
      await submitEnquiry(values)
      setFieldErrors({})
      setSubmitted(true)
      return true
    } catch {
      setErrorMessage('Could not submit your enquiry right now. Please try again later.')
      return false
    } finally {
      setSubmitting(false)
    }
  }, [])

  return {
    submitting,
    submitted,
    errorMessage,
    fieldErrors,
    setFieldErrors,
    clearFieldError,
    sendEnquiry,
  }
}
