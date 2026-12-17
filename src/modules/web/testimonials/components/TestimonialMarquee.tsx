import { Card } from '@/components/ui/card'
import { cn, getInitials } from '@/lib/utils'
import type { TestimonialItem } from '../types'

function TestimonialCard({ item }: { item: TestimonialItem }) {
  return (
    <Card className="flex h-full w-[82vw] max-w-[320px] shrink-0 flex-col border-gold-500/20 p-5 shadow-soft sm:w-[360px] sm:max-w-none">
      {item.rating ? (
        <p
          className="mb-2 text-sm tracking-[0.18em] text-gold-500"
          role="img"
          aria-label={`Rated ${item.rating} out of 5`}
        >
          {'★'.repeat(item.rating)}
          {'☆'.repeat(5 - item.rating)}
        </p>
      ) : null}
      <p className="line-clamp-6 flex-1 text-sm leading-relaxed text-ink-soft">“{item.message}”</p>
      <div className="mt-4 flex items-center gap-3 border-t border-gold-500/15 pt-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-800 text-xs font-bold text-cream-50">
          {getInitials(item.name)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-bold text-ink">{item.name}</p>
        </div>
      </div>
    </Card>
  )
}

interface TestimonialMarqueeProps {
  items: TestimonialItem[]
  className?: string
}

/**
 * Reusable testimonial marquee.
 * All screen sizes: infinite auto-scroll — two identical halves translating
 * -50% on a loop (pause on hover via `.ask-marquee-wrap`). Desktop gets soft
 * left/right fade overlays; on small screens the fades are omitted so they
 * never wash out/cut the card content.
 * Purely presentational: pass items from any data source/page.
 */
export function TestimonialMarquee({ items, className }: TestimonialMarqueeProps) {
  if (items.length === 0) return null

  // Repeat the list inside each half so a single-card list still fills the
  // viewport width and the -50% loop stays seamless.
  const repeatsPerHalf = Math.max(1, Math.ceil(3 / items.length))
  const halfItems = Array.from({ length: repeatsPerHalf }, () => items).flat()

  return (
    <div
      className={cn(
        'ask-marquee-wrap relative overflow-hidden py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        className,
      )}
    >
      <div className="ask-marquee testimonial-marquee flex w-max">
        {[0, 1].map((halfIndex) => (
          <div
            key={halfIndex}
            className="flex gap-4 pr-4"
            aria-hidden={halfIndex === 1 || undefined}
          >
            {halfItems.map((item, index) => (
              <TestimonialCard key={`${item.id}-${index}`} item={item} />
            ))}
          </div>
        ))}
      </div>

      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-20 bg-gradient-to-r from-cream-100 to-transparent md:block lg:w-28"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-20 bg-gradient-to-l from-cream-100 to-transparent md:block lg:w-28"
        aria-hidden="true"
      />
    </div>
  )
}
