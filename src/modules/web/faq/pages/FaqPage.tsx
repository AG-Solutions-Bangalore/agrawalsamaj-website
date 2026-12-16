import { PageHero } from '@/components/common'
import { FaqSection } from '../components/FaqSection'

export function FaqPage() {
  return (
    <>
      <PageHero eyebrow="Help & Information" title="Frequently Asked Questions" />
      <FaqSection slug="home" />
    </>
  )
}
