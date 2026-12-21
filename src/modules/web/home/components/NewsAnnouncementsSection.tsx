import { Link } from 'react-router-dom'
import { Megaphone } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { SectionHeading, ViewAllLink } from '@/components/common'
import { ROUTES, type HomeNewsItem } from '@/constants'
import { formatDate } from '@/lib/utils'

interface NewsAnnouncementsSectionProps {
  items: HomeNewsItem[]
}

export function NewsAnnouncementsSection({ items }: NewsAnnouncementsSectionProps) {
  if (items.length === 0) return null

  return (
    <section>
      <SectionHeading
        title="Latest News & Announcements"
        icon={<Megaphone className="size-4" />}
        action={<ViewAllLink to={ROUTES.blogs} compact>View All News</ViewAllLink>}
      />
      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="flex flex-col rounded-2xl border border-gold-500/20 bg-white/95 p-5 shadow-soft transition duration-300 hover:-translate-y-0.5 hover:border-gold-400/60 hover:shadow-card"
          >
            <div>
              <Badge tone={item.tone === 'critical' ? 'brand' : 'gold'}>{item.badge}</Badge>
            </div>
            <h3 className="mt-3 font-display text-base font-bold leading-snug text-ink">{item.title}</h3>
            <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted">{item.summary}</p>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-gold-500/15 pt-3 text-xs">
              <span className="text-muted">{formatDate(item.date)}</span>
              <Link
                to={item.to}
                className="-my-1.5 inline-block py-1.5 font-bold text-brand-700 underline-offset-2 transition hover:text-brand-900 hover:underline"
              >
                Read More
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
