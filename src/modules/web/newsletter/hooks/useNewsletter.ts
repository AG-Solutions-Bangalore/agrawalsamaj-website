import { useCallback, useState } from 'react'
import { createNewsletterSubscription } from '../api/newsletter.api'

export function useNewsletter() {
  const [submitting, setSubmitting] = useState(false)
  const [subscribed, setSubscribed] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const subscribe = useCallback(async (newsletter_email: string) => {
    setSubmitting(true)
    setErrorMessage(null)
    setSubscribed(false)
    try {
      await createNewsletterSubscription({ newsletter_email: newsletter_email.trim() })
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
