import { useDeferredValue, useMemo, useState } from 'react'
import { CalendarDays, Clock, MapPin, RefreshCw, Search, X } from 'lucide-react'
import { PageError } from '@/components/common'
import { Button, Input } from '@/components/ui'
import { formatDate } from '@/lib/utils'
import { useLoader } from '@/lib/use-loader'
import { crmEventImageUrl, fetchCrmEvents } from '../api/crm.api'
import { CrmPageHeader } from '../components/CrmPageHeader'
import { CrmTableSkeleton } from '../components/skeletons'
import type { CrmEvent } from '../types'

interface EventsPageProps {
  category: 'mahila' | 'samaj'
}

/** Titles/descriptions copied from reference `SamajList.jsx` / `MahilaList.jsx`. */
const EVENT_META: Record<'mahila' | 'samaj', { title: string; description: string }> = {
  mahila: {
    title: 'Mahila Events',
    description: 'Manage and view specialized community focus events for women.',
  },
  samaj: {
    title: 'Samaj Events',
    description: 'Coordinate and view community-wide celebrations and spiritual gatherings.',
  },
}

function EventPreview({ event }: { event: CrmEvent }) {
  const image = crmEventImageUrl(event.event_image)
  const [failed, setFailed] = useState(false)
  if (!image || failed) {
    return (
      <div className="grid size-12 place-items-center rounded-lg border border-black/[0.06] bg-stone-100 text-[9px] font-semibold text-stone-500">
        No image
      </div>
    )
  }
  return (
    <div className="size-12 overflow-hidden rounded-lg border border-black/[0.06] bg-stone-100">
      <img
        src={image}
        alt={event.event_name ?? 'Event'}
        loading="lazy"
        className="size-full object-cover"
        onError={() => setFailed(true)}
      />
    </div>
  )
}

export function EventsPage({ category }: EventsPageProps) {
  const meta = EVENT_META[category]
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const { data, error, reload } = useLoader<CrmEvent[]>(
    () => fetchCrmEvents(category),
    category,
  )

  const events = data ?? []
  const rows = useMemo(() => {
    const term = deferredQuery.trim().toLowerCase()
    if (!term) return events
    return events.filter((event) =>
      [event.event_name, event.event_des, event.event_time, event.event_address]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    )
  }, [events, deferredQuery])

  const locationLabel = category === 'samaj' ? 'Location' : 'Venue'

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
        <CrmTableSkeleton
          rows={6}
          columns={5}
          label={`Loading ${meta.title.toLowerCase()}...`}
        />
      ) : events.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-black/10 bg-white px-4 py-14 text-center shadow-soft">
          <p className="text-sm font-semibold text-stone-600">No events found.</p>
        </div>
      ) : (
        <div className="rounded-3xl border border-black/[0.06] bg-white p-4 shadow-soft sm:p-5">
          <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-black/[0.05] bg-[#faf9f7] p-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="relative block w-full sm:max-w-md">
              <span className="sr-only">Search {meta.title}</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-500" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={
                  category === 'samaj' ? 'Search Samaj events...' : 'Search events...'
                }
                className="bg-white pl-9"
              />
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {query.trim() ? (
                <Button variant="ghost" size="sm" onClick={() => setQuery('')}>
                  <X className="size-3.5" /> Clear
                </Button>
              ) : null}
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-black/[0.06] bg-white px-3 py-1.5 text-xs font-semibold text-stone-600">
                <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                {rows.length} {rows.length === 1 ? 'record' : 'records'}
                {query.trim() ? ' matched' : ''}
              </span>
            </div>
          </div>

          {rows.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-black/10 bg-white px-4 py-14 text-center">
              <p className="text-sm font-semibold text-stone-600">
                No events match your search.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-black/[0.06] bg-[#faf9f7] text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                    <th className="rounded-l-xl px-4 py-3">SL No</th>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Date &amp; Time</th>
                    <th className="px-4 py-3">{locationLabel}</th>
                    <th className="rounded-r-xl px-4 py-3">Preview</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((event, index) => (
                    <tr
                      key={index}
                      className="border-b border-black/[0.04] transition last:border-0 hover:bg-[#faf9f7]"
                    >
                      <td className="px-4 py-3 text-xs font-semibold text-stone-500">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex max-w-md flex-col gap-1">
                          <span className="font-bold tracking-tight text-stone-900">
                            {event.event_name || 'Untitled event'}
                          </span>
                          {event.event_des ? (
                            <span className="line-clamp-1 text-xs text-stone-500">
                              {event.event_des}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1 text-xs font-medium text-stone-600">
                          <div className="flex items-center gap-1">
                            <CalendarDays className="size-3 shrink-0 text-blue-600" />
                            {event.event_date ? formatDate(event.event_date, {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            }) : '—'}
                          </div>
                          <div className="flex items-center gap-1 opacity-70">
                            <Clock className="size-3 shrink-0" />
                            {event.event_time || ''}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex max-w-[200px] items-start gap-1 text-xs font-medium text-stone-500">
                          <MapPin className="mt-0.5 size-3 shrink-0 text-red-500" />
                          <span className="break-words">{event.event_address || '—'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <EventPreview event={event} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
