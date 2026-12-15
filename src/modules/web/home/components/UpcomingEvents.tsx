import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, HandHeart, MapPin } from 'lucide-react'
import { ButtonLink } from '@/components/ui/button'
import { SectionHeading, ViewAllLink } from '@/components/common'
import { ROUTES } from '@/constants'
import { dateParts, formatDate } from '@/lib/utils'
import type { HomeEventSummary } from '../types'

interface UpcomingEventsProps {
  events: HomeEventSummary[]
}

export function UpcomingEvents({ events }: UpcomingEventsProps) {
  const featured = events.find((event) => event.featured) ?? events[0]
  if (!featured) return null
  const others = events.filter((event) => event.id !== featured.id).slice(0, 2)
  const parts = dateParts(featured.date)

  return (
    <section>
      <SectionHeading
        title="Upcoming Events & Gatherings"
        icon={<CalendarDays className="size-4" />}
        action={<ViewAllLink to={ROUTES.eventsSamaj}>View All Events</ViewAllLink>}
      />
      <div className="grid gap-4 lg:grid-cols-12">
        <article className="overflow-hidden rounded-2xl border border-gold-500/20 bg-white shadow-soft lg:col-span-5">
          <div className="flex h-full flex-col sm:flex-row lg:flex-col xl:flex-row">
            <div className="relative min-h-44 shrink-0 sm:w-[42%] lg:w-full xl:w-[42%]">
              {featured.image ? (
                <img src={featured.image} alt={featured.title} loading="lazy" className="h-full min-h-44 w-full object-cover" />
              ) : (
                <div className="flex h-full min-h-44 w-full items-center justify-center bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700">
                  <span className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full border border-gold-400/20" aria-hidden="true" />
                  <span className="pointer-events-none absolute -bottom-10 -left-10 size-32 rounded-full border border-gold-400/15" aria-hidden="true" />
                  <CalendarDays className="relative size-9 text-gold-300/85" />
                </div>
              )}
              <div className="absolute left-4 top-4 rounded-xl bg-brand-800 px-3 py-2 text-center text-cream-50 shadow-soft">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold-200">{featured.category}</p>
                <p className="font-display text-2xl font-bold leading-none">{parts.day}</p>
                <p className="text-[11px] font-semibold uppercase">{parts.month}</p>
              </div>
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center p-5 sm:p-6 lg:p-5">
              <h3 className="break-words font-display text-xl font-bold text-brand-900">{featured.title}</h3>
              <p className="mt-2 flex items-start gap-1.5 text-xs text-muted">
                <CalendarDays className="mt-0.5 size-3.5 shrink-0 text-brand-600" />
                <span className="min-w-0">
                  {formatDate(featured.date)}
                  {featured.time ? ` • ${featured.time}` : ''}
                </span>
              </p>
              {featured.venue ? (
                <p className="mt-1.5 flex items-start gap-1.5 text-xs text-muted">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand-600" />
                  <span className="min-w-0 break-words">{featured.venue}</span>
                </p>
              ) : null}
              <div className="mt-4">
                <ButtonLink to={featured.to} variant="outline" size="sm">
                  View Details <ArrowRight className="size-3.5" />
                </ButtonLink>
              </div>
            </div>
          </div>
        </article>

        <div className="flex flex-col gap-4 lg:col-span-4">
          {others.map((event) => {
            const eventParts = dateParts(event.date)
            return (
              <article
                key={event.id}
                className="flex flex-1 items-center gap-4 rounded-2xl border border-gold-500/20 bg-white p-4 shadow-soft transition hover:border-gold-400/60"
              >
                <div className="grid w-14 shrink-0 place-items-center rounded-xl border border-gold-400/50 bg-gold-50 px-2 py-2 text-center">
                  <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-gold-700">{eventParts.month}</span>
                  <span className="font-display text-xl font-bold leading-none text-brand-900">{eventParts.day}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <Link to={event.to} className="font-display text-sm font-bold text-brand-900 hover:text-brand-700">
                    {event.title}
                  </Link>
                  <p className="mt-1 text-[11px] text-muted">
                    {formatDate(event.date)} • {event.category}
                  </p>
                  {event.venue ? (
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
                      <MapPin className="size-3 shrink-0 text-brand-600" />
                      <span className="truncate">{event.venue}</span>
                    </p>
                  ) : null}
                </div>
                <Link
                  to={event.to}
                  aria-label={`View details for ${event.title}`}
                  className="grid size-8 shrink-0 place-items-center rounded-full border border-brand-900/10 text-brand-700 transition hover:bg-brand-700 hover:text-cream-50"
                >
                  <ArrowRight className="size-3.5" />
                </Link>
              </article>
            )
          })}
        </div>

        <aside className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-brand-800 via-brand-900 to-brand-950 p-5 text-center text-cream-50 shadow-card sm:p-6 lg:col-span-3">
          <div className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full border border-gold-400/20" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-12 -left-12 size-40 rounded-full bg-gold-500/10 blur-2xl" aria-hidden="true" />
          <span className="relative grid size-12 place-items-center rounded-full bg-gold-500 text-brand-950">
            <HandHeart className="size-5" />
          </span>
          <h3 className="relative mt-4 font-display text-xl font-bold leading-tight sm:text-2xl">Join Our Community</h3>
          <p className="relative mt-2 text-xs leading-relaxed text-cream-100/80">
            Be a part of our growing family and contribute for a better tomorrow.
          </p>
          <ButtonLink to={ROUTES.membership} variant="gold" size="sm" className="relative mt-5">
            Become a Member <ArrowRight className="size-3.5" />
          </ButtonLink>
        </aside>
      </div>
    </section>
  )
}
