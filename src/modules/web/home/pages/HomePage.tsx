import { Button } from '@/components/ui/button'
import { HeroSection } from '../components/HeroSection'
import { HomeBlogsSection } from '../components/HomeBlogsSection'
import { LeadershipSection } from '../components/LeadershipSection'
import { NewsAnnouncementsSection } from '../components/NewsAnnouncementsSection'
import { PhotoGallery } from '../components/PhotoGallery'
import { QuickActions } from '../components/QuickActions'
// import { UpcomingEvents } from '../components/UpcomingEvents'
import { EventBanner } from '../components/EventBanner'
import { useHomeContent } from '../hooks/useHomeContent'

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
  const { data: content, error, reload } = useHomeContent()

  if (error && !content) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-brand-900">Unable to load the home page</h1>
        <p className="mt-2 text-sm text-muted">Please try again in a moment.</p>
        <Button className="mt-5" onClick={reload}>
          Try again
        </Button>
      </div>
    )
  }

  if (!content) return <HomeSkeleton />

  return (
    <>
      <HeroSection slides={content.heroSlides} stats={content.heroStats} />
      <section className="bg-cream-100/75 py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <QuickActions actions={content.quickActions} />
        </div>
      </section>
      {/* Temporarily replaced by the static Agrawal Trade Fair 2.0 banner.
          Commented out (not removed) so the dynamic section can be restored later.
      {content.events.length > 0 && (
        <section className="ask-page-bg py-10 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <UpcomingEvents events={content.events} />
          </div>
        </section>
      )}
      */}
      <section className="ask-page-bg py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <EventBanner />
        </div>
      </section>
      {content.gallery.length > 0 && (
        <section className="border-y border-gold-500/15 bg-cream-100/50 py-10 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <PhotoGallery items={content.gallery} />
          </div>
        </section>
      )}
      {content.leaders.length > 0 && (
        <section className="bg-cream-100/80 py-10 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <LeadershipSection leaders={content.leaders} />
          </div>
        </section>
      )}
      {(content.featuredBlogs.length > 0 || content.frontBlogs.length > 0) && (
        <section className="border-t border-gold-500/15 bg-cream-50 py-10 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <HomeBlogsSection featuredBlogs={content.featuredBlogs} frontBlogs={content.frontBlogs} />
          </div>
        </section>
      )}
      {content.news.length > 0 && (
        <section className="border-t border-gold-500/15 bg-cream-100/60 py-10 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <NewsAnnouncementsSection items={content.news} />
          </div>
        </section>
      )}
    </>
  )
}
