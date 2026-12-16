import { PageHero } from '@/components/common'
import { TestimonialsSection } from '../components/TestimonialsSection'

export function TestimonialsPage() {
  return (
    <>
      <PageHero eyebrow="Community Stories" title="Testimonials" />
      <TestimonialsSection page="home" />
    </>
  )
}
