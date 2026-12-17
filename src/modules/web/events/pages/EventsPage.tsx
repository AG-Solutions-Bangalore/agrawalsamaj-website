import { NavLink } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import { PageError, PageHero, PageLoading, SectionHeading } from '@/components/common'
import { EVENT_CATEGORIES, type EventCategory } from '@/constants'
import { cn } from '@/lib/utils'
import { EventCard } from '../components/EventCard'
import { useEvents } from '../hooks/useEvents'

interface EventsPageProps {
  category: EventCategory
}

export function EventsPage({ category }: EventsPageProps) {
  const { data, error, reload } = useEvents(category)

  if (error && !data) return <PageError message="Could not load events." onRetry={reload} />
  if (!data) return <PageLoading label="Loading events…" />

  return (
    <>
      <PageHero eyebrow="Samaj Gatherings & Seva" title={data.title} description={data.description} />

      <div className="ask-page-bg py-10 sm:py-12">
        <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
          <nav className="flex flex-wrap gap-2" aria-label="Event categories">
            {EVENT_CATEGORIES.map((item) => (
              <NavLink
                key={item.id}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    'rounded-full border px-4 py-2 text-xs font-semibold transition',
                    isActive
                      ? 'border-brand-800 bg-brand-800 text-cream-50 shadow-soft'
                      : 'border-gold-500/30 bg-white text-ink-soft hover:bg-cream-100',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <section>
            <SectionHeading
              title={`${data.title} (${data.events.length})`}
              icon={<CalendarDays className="size-4" />}
            />
            {data.events.length === 0 ? (
              <div className="rounded-2xl border border-gold-500/20 bg-white px-6 py-14 text-center shadow-soft">
                <span className="mx-auto grid size-12 place-items-center rounded-full bg-cream-100 text-brand-700">
                  <CalendarDays className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-4 font-display text-xl font-bold text-brand-900">No events available</p>
                <p className="mt-1.5 text-sm text-muted">
                  Upcoming and past events will appear here once added to the CRM.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {data.events.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  )
}
