import { CalendarDays, MapPin, RefreshCw } from 'lucide-react'
import { PageError } from '@/components/common'
import { Button } from '@/components/ui'
import { formatDate, formatTime } from '@/lib/utils'
import { useLoader } from '@/lib/use-loader'
import { crmEventImageUrl, fetchCrmEvents } from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import { CrmCardsSkeleton } from '../components/skeletons'
import type { CrmEvent } from '../types'

interface EventsPageProps {
  category: 'mahila' | 'samaj'
}

const EVENT_META: Record<'mahila' | 'samaj', { title: string; description: string }> = {
  mahila: {
    title: 'Mahila Events',
    description: 'Specialized community focus events for women.',
  },
  samaj: {
    title: 'Samaj Events',
    description: 'Community-wide celebrations and spiritual gatherings.',
  },
}

export function EventsPage({ category }: EventsPageProps) {
  const meta = EVENT_META[category]
  const { data, error, reload } = useLoader<CrmEvent[]>(
    () => fetchCrmEvents(category),
    category,
  )

  const events = data ?? []

  return (
    <div>
      <CrmPageHeader
        title={meta.title}
        description={meta.description}
        actions={
          <Button variant="outline" size="sm" onClick={reload}>
            <RefreshCw className="size-3.5" /> Refresh
          </Button>
        }
      />

      {error ? (
        <PageError
          message={`Could not load ${meta.title.toLowerCase()}. Please try again.`}
          onRetry={reload}
        />
      ) : data === null ? (
        <CrmCardsSkeleton
          variant="events"
          count={6}
          label={`Loading ${meta.title.toLowerCase()}...`}
        />
      ) : events.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-black/10 bg-white px-4 py-14 text-center shadow-soft">
          <p className="text-sm font-semibold text-stone-600">No events found.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {events.map((event, index) => {
            const image = crmEventImageUrl(event.event_image)
            return (
              <article
                key={index}
                className="overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-soft transition hover:shadow-card"
              >
                {image ? (
                  <img
                    src={image}
                    alt={event.event_name ?? 'Event'}
                    loading="lazy"
                    className="h-44 w-full object-cover"
                  />
                ) : (
                  <div className="grid h-44 w-full place-items-center bg-stone-100 text-xs font-semibold text-stone-500">
                    No image
                  </div>
                )}
                <div className="p-4 sm:p-5">
                  <h2 className="font-display text-lg font-bold leading-snug text-brand-900">
                    {event.event_name || 'Untitled event'}
                  </h2>
                  {event.event_des ? (
                    <p className="mt-1 line-clamp-2 text-sm text-stone-600">{event.event_des}</p>
                  ) : null}
                  <dl className="mt-4 space-y-2 text-xs text-stone-600">
                    {event.event_date || event.event_time ? (
                      <div className="flex items-center gap-1.5">
                        <CalendarDays className="size-3.5 shrink-0 text-brand-600" />
                        <span>
                          {[
                            event.event_date ? formatDate(String(event.event_date)) : '',
                            event.event_time ? formatTime(event.event_time) : '',
                          ]
                            .filter(Boolean)
                            .join(' ')}
                        </span>
                      </div>
                    ) : null}
                    {event.event_address ? (
                      <div className="flex items-start gap-1.5">
                        <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand-600" />
                        <span>{event.event_address}</span>
                      </div>
                    ) : null}
                  </dl>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
