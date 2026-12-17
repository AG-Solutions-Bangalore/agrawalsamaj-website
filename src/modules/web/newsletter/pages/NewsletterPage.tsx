import { PageHero } from '@/components/common'
import { NewsletterForm } from '../components/NewsletterForm'

export function NewsletterPage() {
  return (
    <>
      <PageHero
        eyebrow="Stay Connected"
        title="Community Newsletter"
        description="Receive event updates, Agra Seva announcements, and community circulars directly in your inbox."
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl bg-brand-900 p-6 text-cream-50 shadow-card sm:p-8">
          <NewsletterForm />
        </div>
      </div>
    </>
  )
}
