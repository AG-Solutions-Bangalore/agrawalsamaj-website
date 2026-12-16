import { Quote } from 'lucide-react'
import { SectionHeading } from '@/components/common'
import { Card } from '@/components/ui/card'
import { getInitials } from '@/lib/utils'
import { useTestimonials } from '../hooks/useTestimonials'

interface TestimonialsSectionProps {
  page: string
}

export function TestimonialsSection({ page }: TestimonialsSectionProps) {
  const { data: items } = useTestimonials(page)

  if (!items || items.length === 0) return null

  return (
    <section className="border-t border-gold-500/15 bg-cream-100/60 py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          title="Community Voices"
          eyebrow="Testimonials"
          icon={<Quote className="size-4" />}
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="flex flex-col border-gold-500/20 p-5 shadow-soft">
              <p className="flex-1 text-sm leading-relaxed text-ink-soft">“{item.message}”</p>
              <div className="mt-4 flex items-center gap-3 border-t border-gold-500/15 pt-3">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="size-10 shrink-0 rounded-full border border-gold-300 object-cover"
                  />
                ) : (
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-800 text-xs font-bold text-cream-50">
                    {getInitials(item.name)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-ink">{item.name}</p>
                  {item.role ? <p className="truncate text-xs text-muted">{item.role}</p> : null}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
