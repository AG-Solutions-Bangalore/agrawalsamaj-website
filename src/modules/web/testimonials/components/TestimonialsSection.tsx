import { Quote } from 'lucide-react'
import { SectionHeading } from '@/components/common'
import { useTestimonials } from '../hooks/useTestimonials'
import { TestimonialMarquee } from './TestimonialMarquee'

interface TestimonialsSectionProps {
  page: string
}

export function TestimonialsSection({ page }: TestimonialsSectionProps) {
  const { data: items } = useTestimonials(page)

  if (!items || items.length === 0) return null

  return (
    <section className="overflow-hidden border-t border-gold-500/15 bg-cream-100/60 py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          title="Community Voices"
          eyebrow="Testimonials"
          icon={<Quote className="size-4" />}
        />
      </div>
      <TestimonialMarquee items={items} />
    </section>
  )
}
