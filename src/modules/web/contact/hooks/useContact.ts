import { useCallback, useState } from 'react'
import { submitEnquiry } from '../api/contact.api'
import type { EnquiryFormValues } from '../types'

export function useEnquiryForm() {
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const sendEnquiry = useCallback(async (values: EnquiryFormValues) => {
    setSubmitting(true)
    setErrorMessage(null)
    setSubmitted(false)
    try {
      await submitEnquiry(values)
      setSubmitted(true)
      return true
    } catch {
      setErrorMessage('Could not submit your enquiry right now. Please try again later.')
      return false
    } finally {
      setSubmitting(false)
    }
  }, [])

  return { submitting, submitted, errorMessage, sendEnquiry }
}
