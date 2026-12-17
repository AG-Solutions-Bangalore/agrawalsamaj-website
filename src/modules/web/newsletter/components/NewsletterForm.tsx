import { useState, type FormEvent } from 'react'
import { Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useNewsletter } from '../hooks/useNewsletter'

export function NewsletterForm() {
  const [email, setEmail] = useState('')
  const { submitting, subscribed, errorMessage, subscribe } = useNewsletter()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email.trim()) return
    const ok = await subscribe(email)
    if (ok) setEmail('')
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 max-w-sm">
      <label htmlFor="footer-newsletter-email" className="block text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
        Subscribe to Newsletter
      </label>
      <div className="mt-2 flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Mail className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-gold-300/80" />
          <input
            id="footer-newsletter-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="h-9 w-full rounded-full border border-gold-400/30 bg-brand-950/60 pl-9 pr-3 text-xs text-cream-50 placeholder:text-cream-200/50 focus:border-gold-300 focus:outline-none"
          />
        </div>
        <Button type="submit" variant="gold" size="sm" disabled={submitting} className="shrink-0">
          {submitting ? 'Joining…' : 'Join'}
        </Button>
      </div>
      {subscribed ? (
        <p className="mt-1.5 text-[11px] font-medium text-gold-200">Subscribed! Thank you for joining.</p>
      ) : null}
      {errorMessage ? (
        <p className="mt-1.5 text-[11px] text-red-200">{errorMessage}</p>
      ) : null}
    </form>
  )
}
