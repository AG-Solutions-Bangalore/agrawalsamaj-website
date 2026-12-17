import { CalendarDays, MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import type { CommunityEvent } from '@/constants'
import { formatDate } from '@/lib/utils'

interface EventCardProps {
  event: CommunityEvent
}

export function EventCard({ event }: EventCardProps) {
  return (
    <Card className="flex h-full flex-col overflow-hidden border-gold-500/20 transition duration-300 hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-card">
      {event.image ? (
        <div className="aspect-[16/10] w-full overflow-hidden bg-cream-100">
          <img src={event.image} alt={event.title} loading="lazy" className="size-full object-cover" />
        </div>
      ) : (
        <div className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-gold-300">
          <CalendarDays className="size-10 opacity-85" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <Badge tone={event.highlight ? 'brand' : 'gold'}>
            {event.highlight ? 'Upcoming' : event.category === 'mahila' ? 'Mahila Mandal' : 'Samaj Event'}
          </Badge>
          <span className="text-xs font-medium text-muted">{formatDate(event.date)}</span>
        </div>
        <h3 className="mt-3 font-display text-lg font-bold leading-snug text-ink">{event.title}</h3>
        <p className="mt-2 flex-1 text-xs leading-relaxed text-muted">{event.description}</p>
        {event.venue ? (
          <p className="mt-3 flex items-start gap-1.5 border-t border-gold-500/15 pt-3 text-xs text-ink-soft">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand-700" />
            <span>{event.venue}</span>
          </p>
        ) : null}
      </div>
    </Card>
  )
}
