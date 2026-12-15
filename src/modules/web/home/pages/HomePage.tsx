import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CoreServicesSection } from '../components/CoreServicesSection'
import { HeroSection } from '../components/HeroSection'
import { ImpactStrip } from '../components/ImpactStrip'
import { LeadershipSection } from '../components/LeadershipSection'
import { PhotoGallery } from '../components/PhotoGallery'
import { QuickActions } from '../components/QuickActions'
import { UpcomingEvents } from '../components/UpcomingEvents'
import { getHomeContent } from '../api/home.api'
import type { HomeContent } from '../types'

function HomeSkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-12 sm:px-6">
      <div className="h-8 w-48 rounded-full bg-cream-200" />
      <div className="mt-5 h-16 max-w-2xl rounded-2xl bg-cream-200" />
      <div className="mt-4 h-4 max-w-xl rounded-full bg-cream-200" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-36 rounded-2xl bg-cream-200" />
        ))}
      </div>
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-64 rounded-2xl bg-cream-200" />
        ))}
      </div>
    </div>
  )
}

export function HomePage() {
  const [content, setContent] = useState<HomeContent | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    setFailed(false)
    getHomeContent()
      .then((data) => {
        if (active) setContent(data)
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
    }
  }, [attempt])

  if (failed) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-brand-900">Unable to load the home page</h1>
        <p className="mt-2 text-sm text-muted">Please try again in a moment.</p>
        <Button className="mt-5" onClick={() => setAttempt((value) => value + 1)}>
          Try again
        </Button>
      </div>
    )
  }

  if (!content) return <HomeSkeleton />

  return (
    <>
      <HeroSection slides={content.heroSlides} stats={content.heroStats} />
      <section className="border-y border-gold-500/15 bg-cream-100/70 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <QuickActions actions={content.quickActions} />
        </div>
      </section>
      <section className="ask-page-bg py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <UpcomingEvents events={content.events} />
        </div>
      </section>
      <section className="border-y border-gold-500/15 bg-cream-100/50 py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <PhotoGallery items={content.gallery} />
        </div>
      </section>
      <section className="py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <CoreServicesSection services={content.services} />
        </div>
      </section>
      <section className="border-t border-gold-500/15 bg-cream-100/50 py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <LeadershipSection leaders={content.leaders} />
        </div>
      </section>
      <ImpactStrip />
    </>
  )
}
