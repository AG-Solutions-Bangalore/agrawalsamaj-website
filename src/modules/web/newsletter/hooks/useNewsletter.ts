import { useCallback, useState } from 'react'
import { normalizeEmail, validateEmail } from '@/lib/validation'
import { createNewsletterSubscription } from '../api/newsletter.api'

export function useNewsletter() {
  const [submitting, setSubmitting] = useState(false)
  const [subscribed, setSubscribed] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const subscribe = useCallback(async (newsletter_email: string) => {
    const emailError = validateEmail(newsletter_email)
    if (emailError) {
      setErrorMessage(emailError)
      setSubscribed(false)
      return false
    }

    setSubmitting(true)
    setErrorMessage(null)
    setSubscribed(false)
    try {
      await createNewsletterSubscription({ newsletter_email: normalizeEmail(newsletter_email) })
      setSubscribed(true)
      return true
    } catch {
      setErrorMessage('Could not subscribe right now. Please try again later.')
      return false
    } finally {
      setSubmitting(false)
    }
  }, [])

  return { submitting, subscribed, errorMessage, subscribe }
}
