import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, HandHeart, MapPin, Sparkles } from 'lucide-react'
import { ButtonLink } from '@/components/ui/button'
import { ViewAllLink } from '@/components/common'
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
      <div className="mb-6 flex items-center justify-between gap-2 sm:gap-3">
        <div className="inline-flex min-w-0 items-center gap-2.5 rounded-full bg-brand-800 py-2 pl-3 pr-3 text-cream-50 shadow-soft sm:pr-5">
          <span className="hidden size-6 shrink-0 place-items-center rounded-full bg-gold-400/20 text-gold-300 sm:grid">
            <Sparkles className="size-3.5" />
          </span>
          <h2 className="font-display text-[clamp(13.5px,4.1vw,17px)] font-bold leading-none max-sm:whitespace-nowrap sm:text-xl">
            Upcoming Events &amp; Gatherings
          </h2>
        </div>
        <ViewAllLink to={ROUTES.eventsSamaj} compact>View All Events</ViewAllLink>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <article className="overflow-hidden rounded-2xl border border-gold-500/20 bg-white p-3.5 shadow-soft lg:col-span-5">
          <div className="flex h-full flex-col gap-4 sm:flex-row lg:flex-col xl:flex-row">
            <div className="relative aspect-[16/10] shrink-0 overflow-hidden rounded-xl bg-cream-100 sm:aspect-auto sm:min-h-48 sm:w-[44%] lg:w-full xl:w-[46%]">
              {featured.image ? (
                <img
                  src={featured.image}
                  alt={featured.imageAlt ?? featured.title}
                  title={featured.title}
                  width={1152}
                  height={864}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover object-center"
                />
              ) : (
                <div className="flex size-full min-h-48 items-center justify-center bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700">
                  <CalendarDays className="size-9 text-gold-300/85" />
                </div>
              )}
              <div className="absolute left-3 top-3 rounded-xl bg-brand-800/95 px-2.5 py-2 text-center text-cream-50 shadow-soft backdrop-blur-xs">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-gold-200">{featured.category}</p>
                <p className="mt-0.5 font-display text-2xl font-bold leading-none">{parts.day}</p>
                <p className="text-[11px] font-semibold uppercase">{parts.month}</p>
              </div>
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center py-1 pr-1">
              <h3 className="break-words font-display text-xl font-bold text-ink">{featured.title}</h3>
              <p className="mt-2.5 flex items-start gap-1.5 text-xs text-muted">
                <CalendarDays className="mt-0.5 size-3.5 shrink-0 text-brand-700" />
                <span className="min-w-0">
                  {formatDate(featured.date)}
                  {featured.time ? ` • ${featured.time}` : ''}
                </span>
              </p>
              {featured.venue ? (
                <p className="mt-1.5 flex items-start gap-1.5 text-xs text-muted">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand-700" />
                  <span className="min-w-0 break-words">{featured.venue}</span>
                </p>
              ) : null}
              <div className="mt-4">
                <ButtonLink to={featured.to} variant="outline" size="sm" className="border-brand-800/25 text-brand-800">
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
                className="flex flex-1 items-center gap-3 rounded-2xl border border-gold-500/20 bg-white p-3.5 shadow-soft transition hover:border-gold-400/60 sm:gap-3.5 sm:p-4"
              >
                <div className="grid w-14 shrink-0 place-items-center rounded-xl border border-gold-400/40 bg-cream-50 px-1.5 py-2 text-center sm:w-16 sm:px-2">
                  <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-brand-700">
                    {event.category.split(' ')[0]}
                  </span>
                  <span className="mt-0.5 font-display text-xl font-bold leading-none text-ink">{eventParts.day}</span>
                  <span className="text-[10px] font-semibold uppercase text-muted">{eventParts.month}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    to={event.to}
                    className="line-clamp-2 font-display text-sm font-bold leading-snug text-ink hover:text-brand-700"
                  >
                    {event.title}
                  </Link>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-muted">
                    <CalendarDays className="size-3 shrink-0 text-brand-700" />
                    <span className="truncate">
                      {formatDate(event.date)}
                      {event.time ? ` • ${event.time}` : ''}
                    </span>
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
                    <MapPin className="size-3 shrink-0 text-brand-700" />
                    <span className="truncate">{event.venue ?? event.category}</span>
                  </p>
                </div>
                <Link
                  to={event.to}
                  aria-label={`View details for ${event.title}`}
                  className="grid size-9 shrink-0 place-items-center rounded-full border border-brand-800/20 bg-white/70 text-brand-800 transition hover:border-brand-800/40 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 sm:hidden"
                >
                  <ArrowRight className="size-4" />
                </Link>
                <ButtonLink
                  to={event.to}
                  variant="outline"
                  size="sm"
                  aria-label={`View details for ${event.title}`}
                  className="max-sm:hidden shrink-0 border-brand-800/20 text-[11px] text-brand-800"
                >
                  View Details <ArrowRight className="size-3" />
                </ButtonLink>
              </article>
            )
          })}
        </div>

        <aside className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 p-6 text-center text-cream-50 shadow-card lg:col-span-3">
          <div className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full border border-gold-400/20" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-12 -left-12 size-40 rounded-full bg-gold-500/15 blur-2xl" aria-hidden="true" />
          <span className="relative grid size-12 place-items-center rounded-full bg-gold-400/20 text-gold-300 ring-1 ring-gold-300/40">
            <HandHeart className="size-6" />
          </span>
          <h3 className="relative mt-4 font-display text-2xl font-bold leading-tight">Join Our Community</h3>
          <p className="relative mt-2 max-w-[210px] text-xs leading-relaxed text-cream-100/85">
            Be a part of our growing family and contribute for a better tomorrow.
          </p>
          <ButtonLink to={ROUTES.membership} variant="gold" size="sm" className="relative mt-5 font-bold">
            Become a Member <ArrowRight className="size-3.5" />
          </ButtonLink>
        </aside>
      </div>
    </section>
  )
}
